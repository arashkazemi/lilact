/* Runs the test page headless: node test/run.mjs [--lib <path>] [--only <text>] [--browser chromium|firefox|webkit] */
import { execFileSync, spawnSync } from "node:child_process";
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

// The panel that shows the components, in test/files/inspector.html
async function inspect()
{
	const page = await browser.newPage(), problems = [], panel = page.locator("lilact-inspector");
	const check = async (find, wanted, name) => { const end = Date.now() + 5000; let found; do { try { found = await find(); } catch (error) { found = error.message; } if (wanted.test(found)) return; await page.waitForTimeout(50); } while (Date.now() < end); problems.push(`${name}: it is "${found}"`); };
	const rows = () => panel.locator(".row").allInnerTexts().then(x => x.map(y => y.replace(/\s+/g, " ").trim()).join("; ")), details = () => panel.locator(".about").innerText();
	const choose = (name, i = 0) => panel.locator(".row", { hasText: name }).nth(i).click();
	page.on("pageerror", error => problems.push(error.message));

	try {
		await page.goto(`http://127.0.0.1:${server.address().port}/test/files/inspector.html`);
		await page.getByText("Petal shop").waitFor();
		if (await page.evaluate(() => Boolean(Lilact.inspection.watcher || globalThis.LILACT_INSPECTOR))) problems.push("It is loaded before it is opened");
		await page.keyboard.press("Control+Shift+L");
		await check(rows, /^▾ Root; ▾ Shop; ▾ Context\.Provider; Header; ▾ Item key="Tulip" memo; Price; ▾ Item key="Lilac" memo; Price; .*Clock$/, "the tree");

		await page.getByRole("button", { name: "Add 0" }).nth(1).click();
		await choose("Item", 1);
		await check(details, /Drawn once\s[^]*“count” was changed from 0 to 1\.[^]*“onAdd” is a new function[^]*count:\s*is_new:/, "the reasons");
		await choose("Header");
		await check(details, /What it receives is the same, so memo\(\) would prevent this/, "a render that isn't needed");

		// the states can be changed, and the keys aren't for the page
		await page.evaluate(() => { window.keys = 0; addEventListener("keydown", () => { window.keys++; }); });
		await choose("Shop");
		await panel.getByLabel("query").pressSequentially("la");
		await check(() => page.locator("#app ul").innerText(), /^Lilac[^\n]*$/, "a changed state");
		await check(details, /“query” was changed from "l" to "la"/, "the reason after that");
		if (await page.evaluate(() => window.keys)) problems.push("The page receives the keys");
		await choose("Clock");
		await panel.getByLabel("seconds").fill("7");
		await check(() => page.getByText("open for").innerText(), /7 s/, "the state of a class");

		await panel.getByRole("button", { name: "Choose a component" }).click();
		await page.getByText("Petal shop").click({ force: true, position: { x: 5, y: 5 }, timeout: 3000 }).catch(() => page.mouse.click(60, 50));
		await check(() => panel.locator("h2").innerText(), /^Header$/, "the one that is chosen in the page");

		// what a development environment adds
		await page.evaluate(async () => {
			window.told = [];
			const tell = (...x) => told.push(x.map(x => typeof x === "string" ? x : x.name ?? `${x.fileName.split("/").at(-1)}:${document.querySelector("script[type='text/jsx']").textContent.split("\n")[x.lineNumber].slice(x.columnNumber).match(/^<[\w.]+/)}`).join(" "));
			window.opened = await Lilact.openInspector({ onOpenSource: tell, actions: [{ title: "Count it", onClick: x => tell("action", x) }], onSelect: x => tell("select", x), onClose: () => tell("closed") });
		});
		await page.addStyleTag({ content: "lilact-inspector { --accent: rgb(1, 2, 3) }" });
		await check(() => panel.locator(".row .name").first().evaluate(x => getComputedStyle(x).color), /^rgb\(1, 2, 3\)$/, "a color from the page");
		const told = () => page.evaluate(() => told.join("; ")), press = name => panel.getByRole("button", { name, exact: true }).click();
		await choose("Item");
		for (const x of ["Open its code", "Open where it is used", "Count it"]) await press(x);
		await check(told, /^select Item; Inline\S*:<li Item; Inline\S*:<Item Item; action Item$/, "what a development environment receives");
		await page.evaluate(() => { told.length = 0; });
		await choose("Price");
		await press("Open its code");
		await choose("Context.Provider"); // it only has what was given to it
		if (await panel.getByRole("button", { name: "Open its code" }).count()) problems.push("The code of another component is offered");
		await check(told, /^select Price; Inline\S*:<b Price; select Context.Provider$/, "the code of an inner one");
		await check(() => page.evaluate(() => { opened.select(document.querySelector("h1")); return `${opened.selected.name} ${opened.selected.elements[0].localName} ${opened.selected.props.title}`; }), /^Header h1 Petal shop$/, "what is chosen by a script");

		// in a place of its own, also of another window
		await page.evaluate(() => { const frame = document.body.appendChild(Object.assign(document.createElement("iframe"), { style: "width: 500px; height: 300px", title: "tools" })); frame.contentDocument.body.style = "margin: 0; height: 100vh"; told.length = 0; return Lilact.openInspector({ container: frame.contentDocument.body, side: "right" }); });
		const inner = page.frameLocator("iframe[title=tools]").locator("lilact-inspector");
		await check(() => inner.locator("h2").innerText(), /^Header$/, "the same one is chosen in another place");
		await check(() => inner.locator(".panel").evaluate(x => `${x.offsetWidth} ${x.offsetHeight}`), /^500 300$/, "it fills its place");
		if (await panel.locator(".panel").count()) problems.push("It is also at its older place");
		await inner.getByRole("button", { name: "Choose a component" }).click();
		const place = await page.locator("#app h1").boundingBox();
		await page.mouse.move(place.x + 5, place.y + 5);
		await check(() => panel.locator(".box").innerText(), /^Header/, "what is shown over the page");
		await page.keyboard.press("Escape");
		await inner.locator(".row", { hasText: "Clock" }).click();
		await inner.getByRole("button", { name: "Close" }).click();
		await check(told, /^select Clock; closed$/, "it tells that it is closed");
		if (await panel.count()) problems.push("Something stays over the page");
		await page.evaluate(() => { document.querySelector("iframe").remove(); return Lilact.openInspector({ container: undefined, side: "bottom" }); });
		await check(rows, /Shop/, "it is in the page again");

		await page.addInitScript(() => { globalThis.LILACT_INSPECTOR_OPTIONS = { actions: [{ title: "From before", onClick() {} }] }; });
		await page.reload();
		await check(rows, /Shop/, "it is still open after the page is loaded again");
		await choose("Header");
		await check(() => panel.getByRole("button", { name: "From before" }).innerText(), /From before/, "the options that were there before the page");
		await page.keyboard.press("Control+Shift+L");
		if (await panel.count() || await page.evaluate(() => Boolean(Lilact.inspection.watcher))) problems.push("Something of it remains after it is closed");
	}
	catch (error) { problems.push(error.message); }
	await page.close();
	return { name: "the inspector", error: problems.join("\n      ") };
}

// The button for it in the examples. The page and its preview have one each.
async function inspectExample()
{
	const page = await browser.newPage(), problems = [], inner = page.frameLocator("iframe[title=Preview]"), rows = inner.locator("lilact-inspector .row");
	page.on("pageerror", error => problems.push(error.message));

	try {
		await page.goto(`http://127.0.0.1:${server.address().port}/examples/index.html`);
		await inner.locator("#root > *").first().waitFor();
		await page.getByRole("button", { name: "inspect", exact: true }).click();
		await rows.nth(1).waitFor({ timeout: 5000 });
		if (await page.locator("body ~ lilact-inspector").count()) problems.push("It is also open in the page of the examples");
		await page.getByRole("button", { name: "restart", exact: true }).click();
		await rows.nth(1).waitFor({ timeout: 5000 });
		await page.getByRole("button", { name: "inspect", exact: true }).click();
		await rows.first().waitFor({ state: "detached", timeout: 5000 });
	}
	catch (error) { problems.push(error.message); }
	await page.close();
	return { name: "the inspector in the examples", error: problems.join("; ") };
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
if ("the inspector".includes(options.only)) results.push(await inspect());
if ("the inspector in the examples".includes(options.only)) results.push(await inspectExample());
for (const x of [false, true]) if ("lilact-bundler --hot: the components are replaced, and keep their state".includes(options.only)) results.push(await replaceInPage(x));
results.push(...await compareWithReact(browser, options.only));
if (options.browser === "chromium") results.push(...await endure(browser, { only: options.only }));

for (const { name, error } of results) console.log(error ? `FAIL  ${name}\n      ${error}` : `pass  ${name}`);

const failed = results.filter(x => x.error).length;
console.log(`\n${results.length - failed} passed, ${failed} failed`);

await browser.close();
server.close();
const { status } = spawnSync(process.execPath, ["test/server.mjs", "--browser", options.browser, "--only", options.only], { cwd: project, stdio: "inherit" });
process.exitCode = failed || status ? 1 : 0;
