/* Runs the test page headless: node test/run.mjs [--lib <path>] [--only <text>] [--browser chromium|firefox|webkit] */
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
results.push(...await compareWithReact(browser, options.only));
if (options.browser === "chromium") results.push(...await endure(browser, { only: options.only }));

for (const { name, error } of results) console.log(error ? `FAIL  ${name}\n      ${error}` : `pass  ${name}`);

const failed = results.filter(x => x.error).length;
console.log(`\n${results.length - failed} passed, ${failed} failed`);

await browser.close();
server.close();
process.exitCode = failed ? 1 : 0;
