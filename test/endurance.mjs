/*
	Uses a page for a long time, and checks that the memory, the elements and the listeners don't grow, and that it isn't slower in the
	end. It needs Chromium. It is called by run.mjs, and can also be run alone: node test/endurance.mjs [--rounds 1000] [--only <text>]
*/
import http from "node:http";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import esbuild from "esbuild";
import playwright from "playwright";

const { createLilactJsxPlugin } = createRequire(import.meta.url)("../scripts/esbuild-preprocessor-plugin.cjs");
const file = fileURLToPath(import.meta.url);

const titleOf = name => `for a long time: ${name}`;

/** Returns the result of each part, as { name, error }. */
export async function endure(browser, { only = "", rounds = 150 } = {})
{
	const { outputFiles: [{ text }] } = await esbuild.build({
		entryPoints: [path.join(path.dirname(file), "endurance.jsx")], bundle: true, format: "esm", target: "es2022", write: false, jsx: "automatic",
		plugins: [createLilactJsxPlugin({ mode: "production" }), {
			name: "lilact",
			setup(build) { build.onResolve({ filter: /^lilact$/ }, () => ({ path: path.join(path.dirname(file), "../dist/lilact.js") })); },
		}],
	});

	const server = http.createServer(({ url }, response) => {
		response.writeHead(200, { "Content-Type": url === "/page.js" ? "text/javascript" : "text/html" });
		response.end(url === "/page.js" ? text : `<!doctype html><meta charset="utf-8"><body><script type="module" src="/page.js"></script>`);
	});
	await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));

	const page = await browser.newPage();
	const session = await page.context().newCDPSession(page);
	await session.send("Performance.enable");

	const measure = async () => {
		for (let i = 0; i < 3; i++) await session.send("HeapProfiler.collectGarbage");
		const { metrics } = await session.send("Performance.getMetrics");
		const { Nodes: nodes, JSEventListeners: listeners, JSHeapUsedSize: memory } = Object.fromEntries(metrics.map(x => [x.name, x.value]));
		return { nodes, listeners, memory };
	};

	const results = [];
	const open = async () => {
		await page.goto(`http://127.0.0.1:${server.address().port}/`);
		await page.waitForFunction(() => window.names);
	};

	await open();
	for (const name of (await page.evaluate(() => window.names)).filter(x => titleOf(x).includes(only))) {
		await open();
		await page.evaluate(name => window.open_part(name), name);

		const problems = [];
		try {
			await page.evaluate(n => window.repeat(n), rounds); // the engine is still collecting what it needs
			const first_time = await page.evaluate(n => window.repeat(n), rounds);
			const first = await measure();
			let last_time;
			for (let i = 0; i < 3; i++) last_time = await page.evaluate(n => window.repeat(n), rounds);
			const last = await measure();

			const grown = (last.memory - first.memory) / (3 * rounds);
			if (grown > 300) problems.push(`${Math.round(grown)} bytes remain after each round`);
			if (last.nodes > first.nodes + 5) problems.push(`${last.nodes - first.nodes} nodes remain`);
			if (last.listeners > first.listeners + 5) problems.push(`${last.listeners - first.listeners} listeners remain`);
			if (last_time > first_time * 1.6 + .3) problems.push(`it takes ${last_time.toFixed(2)} ms instead of ${first_time.toFixed(2)}`);
			if (process.env.VERBOSE) console.log(name, { grown, first, last, first_time, last_time });
		}
		catch (error) { problems.push(error.message); }

		results.push({ name: titleOf(name), error: problems.join(", ") });
	}

	await page.close();
	server.close();
	return results;
}

if (process.argv[1] === file) {
	const { values: { rounds, only } } = parseArgs({ options: { rounds: { type: "string", default: "1000" }, only: { type: "string", default: "" } } });
	const browser = await playwright.chromium.launch();
	const results = await endure(browser, { only, rounds: Number(rounds) });

	for (const { name, error } of results) console.log(error ? `FAIL  ${name}\n      ${error}` : `pass  ${name}`);
	await browser.close();
	process.exitCode = results.some(x => x.error) ? 1 : 0;
}
