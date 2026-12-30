/*
	Draws the libraries that are made for React with React and with Lilact, uses them in the same way, and compares their pages.

		npm run test:libraries                       # all of them
		node test/libraries/run.mjs grommet cmdk     # the ones that have one of these in their name

	Each file of `cases` has an App, and the steps that are done with it. The packages have a size of about 6 GB, so they are not
	among the ones of Lilact, and this isn't a part of `npm test`.
*/
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import esbuild from "esbuild";
import playwright from "playwright";

const folder = path.dirname(fileURLToPath(import.meta.url));
const dist = path.join(folder, "../../dist");
const only = process.argv.slice(2);
const names = fs.readdirSync(path.join(folder, "cases")).map(x => x.replace(/\.jsx$/, "")).filter(x => !only.length || only.some(y => x.includes(y)));

// 370 of the UI libraries that were downloaded the most from npm in the last week of 2026, with their millions of downloads and their
// file in `cases`. A family of packages is counted once. The ones that don't run in React 19 itself, or need a service, are left out.
const top = JSON.parse(fs.readFileSync(path.join(folder, "top.json")));

const throughLilact = {
	name: "lilact",
	setup(build) {
		build.onResolve({ filter: /^react(-dom)?(\/.*)?$/ }, () => ({ path: path.join(dist, "lilact.react.min.js") }));
		build.onResolve({ filter: /^lilact$/ }, () => ({ path: path.join(dist, "lilact.min.js") }));
	},
};

// The ids that the libraries make are compared too, so React and Lilact don't take from the same random numbers. See repeatRandom
const withOwnRandom = {
	name: "own-random",
	setup(build) {
		build.onLoad({ filter: /react-dom[^/]*\.js$|lilact(\.react)?\.min\.js$/ }, ({ path: file }) => ({ contents: fs.readFileSync(file, "utf8").replaceAll("Math.random", "Math.ownRandom") }));
	},
};

const bundle = async (name, plugins) => (await esbuild.build({
	stdin: { contents: `import { createRoot } from "react-dom/client"; import * as test from "./cases/${name}.jsx"; window.test = test; createRoot(document.getElementById("app")).render(<test.App/>);`, loader: "jsx", resolveDir: folder },
	absWorkingDir: folder, bundle: true, format: "esm", write: false, minify: true, keepNames: true, jsx: "automatic", logLevel: "silent",
	define: { "process.env.NODE_ENV": '"production"', global: "globalThis" }, loader: Object.fromEntries([".css", ".ttf", ".woff", ".woff2", ".svg", ".png", ".wasm"].map(x => [x, "empty"])), plugins: [...plugins, withOwnRandom],
})).outputFiles[0].text;

const actions = {
	click: (page, { click }) => page.click(click, { timeout: 3000 }),
	send: (page, { send }) => page.dispatchEvent(send, "click"), // for what has no size without its styles
	doubleClick: (page, { doubleClick }) => page.dblclick(doubleClick, { timeout: 3000 }),
	rightClick: (page, { rightClick }) => page.click(rightClick, { button: "right", timeout: 3000 }),
	select: (page, { select, value }) => page.selectOption(select, value, { timeout: 3000 }),
	fill: (page, { fill, text }) => page.fill(fill, text, { timeout: 3000 }),
	hover: (page, { hover }) => page.hover(hover, { timeout: 3000 }),
	focus: (page, { focus }) => page.focus(focus, { timeout: 3000 }),
	key: (page, { key }) => page.keyboard.press(key),
	type: (page, { type }) => page.keyboard.type(type),
	clickAt: (page, { clickAt }) => page.mouse.click(...clickAt),
	moveTo: (page, { moveTo }) => page.mouse.move(...moveTo),
	drop: (page, { drop, on }) => page.dragAndDrop(drop, on),
	scroll: (page, { scroll, to }) => page.evaluate(([x, y]) => { document.querySelector(x).scrollTop = y; }, [scroll, to]),
	upload: (page, { upload }) => page.setInputFiles(upload, { name: "a.txt", mimeType: "text/plain", buffer: Buffer.from("x") }),
	async drag(page, { drag: [first, ...others] }) {
		await page.mouse.move(...first);
		await page.mouse.down();
		for (const x of others) await page.mouse.move(...x, { steps: 5 });
		await page.mouse.up();
	},
};

// What is in the page, without the order of the attributes and the classes. It runs in the page.
function look()
{
	const textOf = node => {
		if (node.nodeType === Node.TEXT_NODE) return node.data;
		if (node.nodeType !== Node.ELEMENT_NODE || /^(STYLE|SCRIPT)$/.test(node.tagName)) return "";

		const attributes = [...node.attributes].map(({ name, value }) => [
			name, name === "style" ? node.style.cssText : name === "class" ? [...new Set(value.split(/ +/))].sort().join(" ") : value
		]).filter(([name, value]) => value || name !== "style" && name !== "class");
		if (node.tagName === "CANVAS") attributes.push(["drawn", node.toDataURL().slice(-60)]);
		const value = /^(INPUT|TEXTAREA|SELECT)$/.test(node.tagName) ? ` with ${node.value}` : "";

		return `<${node.localName}${attributes.map(([name, x]) => ` ${name}=${JSON.stringify(x)}`).sort().join("")}${value}>${[...node.childNodes].map(textOf).join("")}</>`;
	};
	return `${textOf(document.body)} focus: ${document.activeElement.tagName}`;
}

// The ids that are made by the libraries
const withoutIds = text => text
	.replace(/_r_[0-9a-z]+_|:r\w+:|«r\w+»|N\d+(?![0-9A-Za-z])|(?<=_)n\d+\b/g, "ID")
	.replace(/(?<!\d)1[789]\d{11}(?!\d)/g, "TIME").replace(/T\d\d:\d\d:\d\d\.\d{3}Z/g, "TIME")
	.replace(/(data-message-id|_echarts_instance_)="[^"]*"/g, "$1").replace(/"[\w-]{21}-/g, '"ID-')
	.replace(/(ID|react-aria-?)\d+/g, "$1").replace(/blob:[^"]*/g, "blob:")
	.replace(/(mantine|radix|floating-ui|downshift|headlessui|rc_unique|recharts|DndDescribedBy|DndLiveRegion|sc)-[\w:-]+/g, "$1-ID");

// The random numbers are the same ones each time, as many libraries make ids of them. It runs in the page.
function repeatRandom()
{
	let seed = 1;
	Math.ownRandom = Math.random;
	Math.random = () => {
		seed = seed * 48271 % 2147483647;
		return seed / 2147483647;
	};
	crypto.getRandomValues = array => array.map((_, i) => array[i] = Math.random() * 2 ** 32);
	crypto.randomUUID = () => "10000000-1000-4000-8000-100000000000".replace(/[018]/g, () => Math.floor(Math.random() * 16).toString(16));
}

async function use(name, plugins)
{
	const context = await browser.newContext();
	await context.addInitScript(repeatRandom);
	const page = await context.newPage();
	const errors = [];
	page.on("pageerror", error => errors.push(String(error.message).slice(0, 200)));

	const pages = [];
	const keep = async wait => { await page.waitForTimeout(wait); pages.push(withoutIds(await page.evaluate(look))); };

	try {
		await page.goto(`http://127.0.0.1:${server.address().port}`);
		await page.addScriptTag({ content: await bundle(name, plugins), type: "module" });
		await page.waitForFunction(() => window.test);

		const { steps, wait = 450 } = await page.evaluate(() => ({ steps: test.steps, wait: test.wait }));
		await keep(wait + 200);
		for (const step of steps) {
			await actions[Object.keys(step)[0]](page, step);
			await keep(wait);
		}
	}
	catch (error) { errors.push(`FAILED after ${pages.length - 1} steps: ${error.errors?.map(x => x.text).join("; ") ?? error.message.split("\n")[0]}`); }

	await context.close();
	return [...pages, `errors: ${errors.join(" | ")}`];
}

async function compare(name)
{
	const [react, lilact] = [await use(name, []), await use(name, [throughLilact])];
	if (/FAILED/.test(react.at(-1))) return `React itself: ${react.at(-1)}`;

	const step = react.findIndex((x, i) => x !== lilact[i]);
	if (step < 0) return "";

	const [a, b] = [react[step], lilact[step] ?? ""];
	let at = 0;
	while (a[at] === b[at]) at++;
	const part = x => x.slice(Math.max(0, at - 80), at + 160);
	return `after ${step} steps\n        React:  ${part(a)}\n        Lilact: ${part(b)}\n        ${lilact.at(-1)}`;
}

const server = http.createServer((request, response) => {
	response.writeHead(200, { "Content-Type": "text/html" });
	response.end(`<!doctype html><meta charset="utf-8"><body style="margin: 0"><div id="app"></div>`);
});
await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
const browser = await playwright.chromium.launch();

const waiting = [...names];
const failed = new Set;

await Promise.all(Array.from({ length: Number(process.env.JOBS ?? 4) }, async () => {
	for (let name; name = waiting.shift(); ) {
		const difference = await compare(name) && await compare(name); // some of the animations depend on how busy the machine is
		if (difference) failed.add(name);
		console.log(difference ? `FAIL  ${name}\n      ${difference}` : `pass  ${name}`);
	}
}));

console.log(`\n${names.length - failed.size} passed, ${failed.size} failed`);
if (!only.length) console.log(`${top.filter(([, , name]) => !failed.has(name)).length} of the ${top.length} most used UI libraries work as they do in React`);
await browser.close();
server.close();
process.exitCode = failed.size ? 1 : 0;
