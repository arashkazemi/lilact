/* Runs the test page headless: node test/run.mjs [--lib <path>] [--only <text>] [--browser chromium|firefox|webkit] */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import playwright from "playwright";
import { compareWithReact } from "./react.mjs";
import { endure } from "./endurance.mjs";

const { values: options } = parseArgs({
	options: {
		lib: { type: "string", default: "../dist/lilact.js?debug" },
		only: { type: "string", default: "" },
		browser: { type: "string", default: "chromium" },
	},
});

const project = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const types = { ".html": "text/html", ".js": "text/javascript", ".png": "image/png" };

const server = http.createServer((request, response) => {
	const file = path.join(project, path.normalize(new URL(request.url, "http://localhost").pathname));

	if (!fs.existsSync(file) || !fs.statSync(file).isFile()) {
		response.writeHead(404).end();
		return;
	}
	response.writeHead(200, { "Content-Type": types[path.extname(file)] || "text/plain" });
	fs.createReadStream(file).pipe(response);
});

await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));

// The CDN gives the files of this copy
async function openExample()
{
	const page = await browser.newPage();
	const problems = [];
	page.on("pageerror", error => problems.push(error.message));
	page.on("console", message => { if (message.type() !== "log") problems.push(message.text()); });
	await page.route("https://unpkg.com/lilact/**", (route, request) => route.fulfill({
		path: path.join(project, new URL(request.url()).pathname.slice("/lilact".length)), headers: { "Access-Control-Allow-Origin": "*" },
	}));

	try {
		await page.goto(`http://127.0.0.1:${server.address().port}/examples/cdn.html`);
		await page.waitForFunction(() => document.querySelectorAll("svg use").length === 300);
		await page.locator("#angle").fill("130");
		await page.waitForFunction(() => document.querySelector("output").textContent === "130.00°");
	}
	catch (error) { problems.push(error.message); }

	await page.close();
	return { name: "the example that loads Lilact from a CDN", error: problems.join("; ") };
}

// The libraries of it are replaced by small ones here, and Lilact by the files of this copy
async function openLibraryExample()
{
	const page = await browser.newPage();
	const problems = [];
	const { version } = JSON.parse(fs.readFileSync(path.join(project, "package.json"), "utf8"));
	const headers = { "Access-Control-Allow-Origin": "*", "Content-Type": "text/javascript" };

	page.on("pageerror", error => problems.push(error.message));
	await page.route(`https://unpkg.com/lilact@${version}/**`, (route, request) => route.fulfill({ path: path.join(project, new URL(request.url()).pathname.split(version)[1]), headers }));
	await page.route("https://esm.sh/react-colorful@**", route => route.fulfill({ headers, body: `
		import { createElement } from "react";
		export const HexColorPicker = ({ color, onChange }) => createElement("i", { onClick: () => onChange("#00ff00") }, color);` }));
	await page.route("https://esm.sh/canvas-confetti@**", route => route.fulfill({ headers, body: `
		export default Object.assign(options => { window.thrown = options.colors; }, { shapeFromPath: options => options });` }));

	try {
		await page.goto(`http://127.0.0.1:${server.address().port}/examples/cdn-library.html`);
		await page.locator("i").click({ timeout: 5000 });
		await page.waitForFunction(() => document.querySelector("output").textContent === "#00ff00", null, { timeout: 5000 });
		await page.locator("button").click();
		if (await page.evaluate(() => window.thrown?.[0]) !== "#00ff00") problems.push("The petals are not thrown");
	}
	catch (error) { problems.push(error.message); }

	// react-three-fiber itself is in the tests of the libraries. This only looks at the page.
	await page.route("https://esm.sh/@react-three/fiber@**", route => route.fulfill({ headers, body: `
		import { Children, createElement } from "react";
		export const Canvas = ({ children }) => createElement("div", { id: "scene" }, Children.toArray(children).length), useFrame = () => {};` }));
	await page.route("https://esm.sh/three@**", route => route.fulfill({ headers, body: `
		const any = () => new Proxy(function () {}, { get: (_, name) => name === Symbol.toPrimitive ? () => 0 : any(), apply: any, construct: any });
		export const Color = any(), ExtrudeGeometry = any(), Quaternion = any(), Shape = any(), Vector3 = any();` }));
	try {
		await page.goto(`http://127.0.0.1:${server.address().port}/examples/cdn-three.html`);
		await page.waitForFunction(() => document.querySelector("#scene")?.textContent === "4" && document.querySelector("p")?.textContent.startsWith("130 flowers"), null, { timeout: 5000 });
	}
	catch (error) { problems.push(error.message); }

	await page.close();
	return { name: "the example that loads a library of React from a CDN", error: problems.join("; ") };
}

// The browser loads the modules of other servers, and Lilact the ones that are written in JSX
async function openPageWithCDN()
{
	const page = await browser.newPage();
	const problems = [];
	page.on("pageerror", error => problems.push(error.message));
	await page.route("https://cdn.example/**", (route, request) => route.fulfill({
		path: path.join(project, "test/files/parts", new URL(request.url()).pathname), headers: { "Access-Control-Allow-Origin": "*" },
	}));

	try {
		await page.goto(`http://127.0.0.1:${server.address().port}/test/files/cdn.html`);
		await page.locator("button").click();
		await page.waitForFunction(() => document.querySelector("#app").innerHTML === `<button title="made">2<i>written in JSX</i></button>`, null, { timeout: 5000 });
	}
	catch (error) { problems.push(error.message); }

	await page.close();
	return { name: "loading: a library of React from a CDN", error: problems.join("; ") };
}

// A bundle that is made again only changes the components of the page
async function replaceInPage(is_react)
{
	const folder = path.join(project, ".tmp/hot"), page = await browser.newPage(), problems = [];
	const write = (name, text) => { fs.mkdirSync(path.dirname(path.join(folder, name)), { recursive: true }); fs.writeFileSync(path.join(folder, name), text); };
	const bundle = () => execFileSync(process.execPath, [path.join(project, "bin/bundle.cjs"), "--hot", "--entry", "src/main.jsx", "--out", ".", ...is_react ? ["--react"] : []], { cwd: folder, encoding: "utf8", stdio: "pipe" });
	let loads = 0, text;
	const change = async (name, code, wanted, is_kept = true) => {
		write(name, code);
		const said = bundle(), before = loads;
		await Promise.all([page.evaluate(x => import(`./bundle.js?${x}`), Math.random()).catch(() => {}), is_kept || page.waitForEvent("load")]);
		await page.waitForFunction(x => document.querySelector("#app").textContent === x, wanted, { timeout: 5000 }).catch(() => {});
		text = await page.locator("#app").textContent();
		if (text !== wanted || loads - before !== (is_kept ? 0 : 1)) problems.push(`${name}: it is "${text}" instead of "${wanted}", and the page was loaded ${loads - before} times`);
		return said;
	};
	const from = is_react ? "react" : "lilact", count = (text, more = "") => `import { useState } from "${from}"; import { sign } from "./sign"; ${more}export function Count() { const [n, set] = useState(0); return <button onClick={() => set(n + 1)}>${text}{n}{sign}</button>; }`;
	page.on("pageerror", error => problems.push(error.message));
	page.on("load", () => { loads++; });

	try {
		fs.rmSync(folder, { recursive: true, force: true });
		write("index.html", `<!doctype html><div id="app"></div><script type="module" src="bundle.js"></script>`);
		write("src/main.jsx", `import { createRoot } from "${is_react ? "react-dom/client" : "lilact"}"; import App from "./App"; createRoot(document.getElementById("app")).render(<App/>);`);
		write("src/App.jsx", `import { Count } from "./parts/Count"; import data from "./data.json"; import "./app.css"; export default () => <>{data.name}: <Count/></>;`);
		write("src/parts/Count.jsx", count("a"));
		write("src/parts/sign.ts", `export const sign: string = "!";`);
		write("src/data.json", `{ "name": "One" }`);
		write("src/app.css", "button { color: red }");
		bundle();
		await page.goto(`http://127.0.0.1:${server.address().port}/.tmp/hot/index.html`);
		await page.locator("button").click();
		await page.locator("button").click();

		await change("src/parts/Count.jsx", count("b"), "One: b2!");
		await change("src/parts/sign.ts", `export const sign: string = "?";`, "One: b2?"); // the ones that use it run again
		await change("src/parts/Count.jsx", count("c", "nothing(); "), "One: b2?"); // the older one stays
		if (await page.locator("dialog").count() !== 1) problems.push("The error isn't shown");
		await change("src/parts/Count.jsx", count("d"), "One: d2?");
		if (await page.locator("dialog").count()) problems.push("The error is still shown");
		write("src/parts/Count.jsx", "export const Count = <;");
		try { bundle(); problems.push("The bundler accepts a mistake"); } catch {}
		await change("src/parts/Count.jsx", count("e"), "One: e2?");
		await change("src/data.json", `{ "name": "Two" }`, "Two: e0?", false); // what isn't code is loaded with the page
		const said = await change("src/parts/sign.ts", `import { Count } from "./Count"; export const sign: string = typeof Count === "function" ? "." : "";`, "Two: e0.", undefined);
		if (!said.includes("import each other")) problems.push("It doesn't tell that the files import each other");
	}
	catch (error) { problems.push(error.message); }

	await page.close();
	return { name: `lilact-bundler --hot${is_react ? " --react" : ""}: the components are replaced, and keep their state`, error: problems.join("; ") };
}

const browser = await playwright[options.browser].launch();
const page = await browser.newPage();
const query = new URLSearchParams({ lib: options.lib, only: options.only });
const results = [];

for (const address of [`index.html?${query}`, ...options.only ? [] : ["runtime.html"]]) {
	await page.goto(`http://127.0.0.1:${server.address().port}/test/${address}`);
	while (!await page.evaluate(() => window.results)) await new Promise(resolve => setTimeout(resolve, 100)); // waitForFunction needs unsafe-eval
	results.push(...await page.evaluate(() => window.results));
}
if ("the example that loads Lilact from a CDN".includes(options.only)) results.push(await openExample());
if ("the example that loads a library of React from a CDN".includes(options.only)) results.push(await openLibraryExample());
if ("loading: a library of React from a CDN".includes(options.only)) results.push(await openPageWithCDN());
for (const x of [false, true]) if ("lilact-bundler --hot: the components are replaced, and keep their state".includes(options.only)) results.push(await replaceInPage(x));
results.push(...await compareWithReact(browser, options.only));
if (options.browser === "chromium") results.push(...await endure(browser, { only: options.only }));

for (const { name, error } of results) console.log(error ? `FAIL  ${name}\n      ${error}` : `pass  ${name}`);

const failed = results.filter(x => x.error).length;
console.log(`\n${results.length - failed} passed, ${failed} failed`);

await browser.close();
server.close();
process.exitCode = failed ? 1 : 0;
