/* Compares the speed with React, in Chromium: npm run benchmark [-- --with <another lilact.js>] [--rounds 15] [--check]
   With --check it fails if Lilact is much slower than React, or needs much more memory. */
import http from "node:http";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import esbuild from "esbuild";
import playwright from "playwright";

const { createLilactJsxPlugin } = createRequire(import.meta.url)("../scripts/esbuild-preprocessor-plugin.cjs");

const { values: options } = parseArgs({ options: { with: { type: "string", multiple: true, default: [] }, rounds: { type: "string", default: "15" }, check: { type: "boolean" } } });
const folder = path.dirname(fileURLToPath(import.meta.url));

const bundle = async options => (await esbuild.build({
	entryPoints: [path.join(folder, "benchmark.jsx")], bundle: true, minify: true, format: "esm", target: "es2022", write: false, jsx: "automatic",
	define: { "process.env.NODE_ENV": '"production"' }, ...options,
})).outputFiles[0].text;

const withLilact = file => bundle({ plugins: [createLilactJsxPlugin({ mode: "production" }), {
	name: "lilact",
	setup(build) {
		build.onResolve({ filter: /^(lilact|react|react-dom|react-dom\/client)$/ }, () => ({ path: path.resolve(file) }));
	},
}] });

const pages = { React: await bundle(), Lilact: await withLilact(path.join(folder, "../dist/lilact.runtime.min.js")) };
for (const file of options.with) pages[file] = await withLilact(file);

const server = http.createServer(({ url }, response) => {
	const [, index, is_script] = url.match(/^\/(\d+)(\.js)?/) ?? [];
	response.writeHead(index ? 200 : 404, { "Content-Type": is_script ? "text/javascript" : "text/html" });
	response.end(index && (is_script ? Object.values(pages)[index] : `<!doctype html><meta charset="utf-8"><body><script type="module" src="/${index}.js"></script>`));
});
await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));

// They are measured one after another, three times, and the best ones are taken, as the other programs only make them slower.
const browser = await playwright.chromium.launch({ args: ["--js-flags=--expose-gc", "--enable-precise-memory-info"] });
const table = {};

for (let i = 0; i < 3; i++) for (const [index, name] of Object.keys(pages).entries()) {
	const page = await browser.newPage();
	await page.goto(`http://127.0.0.1:${server.address().port}/${index}`);
	await page.waitForFunction(() => window.benchmark);
	const result = await page.evaluate(rounds => window.benchmark(rounds), Number(options.rounds));
	await page.close();

	for (const step in result) {
		table[step] ??= {};
		table[step][name] = Math.min(table[step][name] ?? Infinity, Number(result[step].toFixed(1)));
	}
}

console.table(table);

// The limits are compared with React in the same run, as every computer has another speed. They are far enough from the usual results for a
// busy one, so what is above them is a real change.
if (options.check) {
	const wrong = Object.entries(table).filter(([step, { React, Lilact }]) => Lilact > (step.startsWith("memory") ? React * 1.3 : React * 1.6 + 1));
	for (const [step, { React, Lilact }] of wrong) console.log(`FAIL  ${step}: ${Lilact}, and React has ${React}`);
	console.log(wrong.length ? `\n${wrong.length} above the limits` : "\nEverything is within the limits");
	process.exitCode = wrong.length ? 1 : 0;
}
await browser.close();
server.close();
