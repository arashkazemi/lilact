/* Draws on a server, and takes it over in the browser: node test/server.mjs [--only <text>] [--browser chromium|firefox|webkit] */
import assert from "node:assert/strict";
import { execFileSync, spawn } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
import esbuild from "esbuild";
import playwright from "playwright";

const { values: options } = parseArgs({ options: { only: { type: "string", default: "" }, browser: { type: "string", default: "chromium" } } });
const project = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), out = path.join(project, ".tmp/server"), dist = x => path.join(project, `dist/lilact.${x}.js`);
const alias = { lilact: dist("min"), react: dist("react.min"), "react-dom": dist("react.min"), "react/jsx-runtime": dist("react.min"), "lilact/server": dist("server.min") };

async function bundle(name, contents, { is_react, is_browser }) {
	const outfile = path.join(out, `${name}.mjs`);
	await esbuild.build({
		stdin: { contents, resolveDir: path.join(project, "test"), loader: "jsx" }, bundle: true, format: "esm", platform: is_browser ? "browser" : "node", outfile, jsx: "automatic", logLevel: "error",
		define: { "process.env.NODE_ENV": '"production"' }, alias: is_react ? {} : alias, banner: is_browser ? {} : { js: 'import { createRequire as __r } from "node:module"; const require = __r(import.meta.url);' },
	});
	return is_browser ? outfile : import(pathToFileURL(outfile));
}
const server = `export * from "./server-cases.jsx"; export * from "./server-libraries.jsx"; export { createElement } from "react";`;
const react = await bundle("react", `${server} export { renderToString, renderToStaticMarkup } from "react-dom/server";`, { is_react: true });
const lilact = await bundle("lilact", `${server} export * from "lilact/server"; export { Lilact } from "lilact";`, {});
await bundle("browser", `import * as cases from "./server-cases.jsx"; import { libraries } from "./server-libraries.jsx"; import * as dom from "react-dom"; import { createElement } from "react"; import { Lilact } from "lilact";
	Object.assign(window, { all: { ...cases, libraries }, dom, createElement, Lilact });`, { is_browser: true });
assert.equal(globalThis.document, undefined, "Lilact makes no document on the server, as the libraries look for it");

const site = http.createServer(async ({ url }, response) => {
	const is_code = url === "/browser.mjs";
	response.writeHead(200, { "Content-Type": is_code ? "text/javascript" : "text/html; charset=utf-8" });
	response.end(is_code ? fs.readFileSync(path.join(out, "browser.mjs")) : pages.get(url) ?? "<!doctype html><title></title><body>");
});
await new Promise(resolve => site.listen(0, "127.0.0.1", resolve));
const pages = new Map, browser = await playwright[options.browser].launch(), page = await (await browser.newContext()).newPage();
const address = `http://127.0.0.1:${site.address().port}`, problems = [];
page.on("pageerror", error => problems.push(error.message));
page.on("console", message => { if (message.type() !== "log") problems.push(message.text()); });

/** Opens a page with what the server has drawn in it, and with the functions of the tests. */
async function open(html, { is_whole, head = "" } = {}) {
	pages.set("/page", is_whole ? html : `<!doctype html><html><head>${head}</head><body><div id="app">${html}</div></body></html>`);
	await page.goto(`${address}/page`);
	await page.evaluate(async () => {
		await import("/browser.mjs");
		// The elements with their attributes in an order, without the comments
		window.textOf = node => node.nodeType === 3 ? node.data : node.nodeType === 8 ? "" : `<${node.localName}${[...node.attributes].map(x => ` ${x.name}=${JSON.stringify(x.name === "style" ? node.style.cssText : x.value)}`).sort().join("")}>${[...node.childNodes].map(textOf).join("")}</>`;
		window.take = (element, root = document.querySelector("#app"), options) => {
			const before = [...root.querySelectorAll("*")];
			window.told = [];
			window.root = dom.hydrateRoot(root, element, { onRecoverableError: (error, { componentStack }) => told.push(error.message + componentStack), ...options });
			dom.flushSync(() => {});
			const now = [...root.querySelectorAll("*")];
			return { told, all: before.length, kept: before.filter(x => now.includes(x)).length, now: now.length };
		};
	});
}
/** Waits until something is true in the page. */
async function until(check) {
	for (let i = 0; !await page.evaluate(check); i++) {
		if (i > 100) throw new Error(`It isn't so after a while: ${check}\n${await shown()}`);
		await page.waitForTimeout(50);
	}
}
const shown = () => page.evaluate(() => textOf(document.querySelector("#app")));
const { createElement: h } = lilact;

const TESTS = {
	async "the same HTML as in React"() {
		await open("");
		const texts = await page.evaluate(list => list.map(([name, a, b]) => [name, ...[a, b].map(x => { const box = document.createElement("div"); box.innerHTML = x; return textOf(box); })]),
			Object.keys(react.same).map(name => [name, react.renderToStaticMarkup(react.createElement(react.same[name])), lilact.renderToStaticMarkup(h(lilact.same[name]))]));
		for (const [name, a, b] of texts) assert.equal(b, a, name);
	},
	async "what the server has drawn stays, and nothing is different"() {
		for (const name of [...Object.keys(lilact.same), ...Object.keys(lilact.own)]) {
			const html = lilact.renderToString(h(lilact.same[name] ?? lilact.own[name]));
			await open(html);
			const result = await page.evaluate(name => {
				window.is_first = true;
				const nodes = root => { const list = []; const walk = document.createTreeWalker(root, 4 | 1); while (walk.nextNode()) list.push(walk.currentNode); return list; };
				const root = document.querySelector("#app"), before = nodes(root), heads = document.head.childElementCount;
				const seen = new MutationObserver(() => {});
				seen.observe(root, { subtree: true, childList: true, characterData: true });
				const result = take(createElement(all.same[name] ?? all.own[name]));
				const now = nodes(root);
				return { ...result, nodes: before.length, same: before.filter(x => now.includes(x)).length, in_order: before.every((x, i) => !i || now.indexOf(x) > now.indexOf(before[i - 1])) };
			}, name);
			const { told, nodes, same } = result;
			assert.deepEqual({ told, same }, { told: [], same: ["the head", "an error boundary"].includes(name) ? same : nodes }, `${name}: ${html}`);
		}
		assert.deepEqual(problems.splice(0), []);
	},
	async "the events, states, effects and refs work after it"() {
		await open(lilact.renderToString(h(lilact.same["a context, memo and effects"])));
		await page.evaluate(() => take(createElement(all.same["a context, memo and effects"])));
		await until(() => document.querySelector("tr").textContent.endsWith("99 of 0"));
		await page.locator("tr").nth(1).click();
		assert.equal(await page.locator("tr").nth(1).innerText().then(x => x.split("\t").at(-1)), "100 of 1");
		const ref = await page.evaluate(() => { root.unmount(); document.querySelector("#app").innerHTML = "<input>"; const ref = { current: null }; take(createElement("input", { ref })); return ref.current === document.querySelector("#app input"); });
		assert.ok(ref);
	},
	async "useSyncExternalStore begins with what the server knows"() {
		await open(lilact.renderToString(h(lilact.same["the hooks"])));
		const { told } = await page.evaluate(() => take(createElement(all.same["the hooks"])));
		assert.deepEqual(told, []);
		await until(() => document.querySelector("#app").textContent.endsWith("browser"));
	},
	async "the ids are the same, and new ones are different"() {
		const html = lilact.renderToString(h(lilact.own.ids)), ids = [...html.matchAll(/ id="([^"]+)"/g)].map(x => x[1]);
		assert.equal(new Set(ids).size, 4);
		for (const id of ids) assert.match(html, new RegExp(`for="${id}"`));
		assert.ok(ids.every(x => /^\w+$/.test(x)));
		assert.notEqual(lilact.renderToString(h(lilact.own.ids), { identifierPrefix: "b" }).includes(ids[0]), true);
	},
	async "renderPage waits, and the page is taken over part by part"() {
		const load = () => new Promise(resolve => setTimeout(resolve, 20, { name: "Zoe" }));
		const { html, head } = await lilact.renderPage(h(lilact.Waiting, { load }));
		assert.equal(head, "");
		assert.match(html, /<b>Zoe<\/b>/);
		assert.match(html.replace(/<!-- -->/g, ""), /before<p>loaded <button>0 times/);

		await open(html);
		const first = await page.evaluate(() => {
			window.load = () => new Promise(resolve => setTimeout(resolve, 150, { name: "Zoe" }));
			window.b = document.querySelector("b");
			const before = document.querySelector("#app").innerHTML;
			const result = take(createElement(all.Waiting, { load }));
			return { ...result, is_same: document.querySelector("#app").innerHTML === before };
		});
		assert.deepEqual([first.told, first.kept, first.is_same], [[], first.all, true]);
		await page.locator("button").first().click();
		assert.equal(await page.locator("button").first().innerText(), "6 times"); // the rest works before the parts are ready
		await page.locator("footer").click();
		assert.ok(await page.evaluate(() => window.clicked));
		await page.waitForTimeout(250);
		await page.locator("button").nth(1).click();
		assert.equal(await page.locator("button").nth(1).innerText(), "1 times");
		assert.ok(await page.evaluate(() => document.querySelector("b") === window.b && !told.length && document.querySelector("main").lastChild.localName === "footer"));
	},
	async "renderToString shows the fallbacks, and the browser draws the rest"() {
		const html = lilact.renderToString(h(lilact.Waiting, { load: () => new Promise(() => {}) }));
		assert.match(html, /<!--\$!--><i>user...<\/i><!--\/\$-->/);
		await open(html);
		const before = await shown();
		await page.evaluate(() => take(createElement(all.Waiting, { load: () => new Promise(resolve => setTimeout(resolve, 100, { name: "Zoe" })) })));
		assert.equal(await shown(), before);
		await until(() => document.querySelector("main b")?.textContent === "Zoe" && !document.querySelector("main i") && document.querySelector("main").textContent === "5 timesZoebeforeloaded 0 timesend");
		assert.deepEqual(await page.evaluate(() => told), []);
	},
	async "without a Suspense, all of it waits"() {
		assert.throws(() => lilact.renderToString(h(lilact.Alone, { request: new Promise(() => {}) })), /User waits for something.*renderPage/s);
		const { html } = await lilact.renderPage(h(lilact.Alone, { request: Promise.resolve({ name: "Zoe" }) }));
		await open(html);
		const before = await shown();
		const is_same = await page.evaluate(() => { window.b = document.querySelector("b"); take(createElement(all.Alone, { request: new Promise(resolve => setTimeout(resolve, 80, { name: "Zoe", })) })); return document.querySelector("b").textContent; });
		assert.equal(is_same, "Zoe");
		await page.waitForTimeout(200);
		assert.equal(await shown(), before);
		assert.ok(await page.evaluate(() => document.querySelector("b") === window.b && !told.length));
	},
	async "a signal stops the waiting"() {
		const { html } = await lilact.renderPage(h(lilact.Waiting, { load: () => new Promise(() => {}) }), { signal: AbortSignal.timeout(120) });
		assert.match(html, /user\.\.\.[^]*loaded/);
		await assert.rejects(lilact.renderPage(h(lilact.Alone, { request: new Promise(() => {}) }), { signal: AbortSignal.abort() }), /signal is aborted/);
	},
	async "an error is given to the Suspense, or is thrown"() {
		const errors = [], html = lilact.renderToString(h(lilact.Partly), { onError: error => errors.push(error.message) });
		assert.deepEqual(errors, ["only in the browser"]);
		assert.equal(html, "<main><!--$!--><i>fallback</i><!--/$--><p>rest</p></main>");
		await open(html);
		assert.deepEqual(await page.evaluate(() => take(createElement(all.Partly)).told), []);
		assert.equal(await shown(), '<div id="app"><main><b>browser</b><p>rest</p></main></>'.replace(/<\/(b|p|main)>/g, "</>"));
		assert.throws(() => lilact.renderToString(h(() => { throw new Error("broken"); })), /broken/);
		assert.equal(lilact.renderToString(h("p", null, "still works")), "<p>still works</p>");
	},
	async "many pages at the same time don't mix"() {
		const one = i => lilact.renderPage(h(lilact.Waiting, { load: () => new Promise(resolve => setTimeout(resolve, Math.random() * 30, { name: `Name ${i}` })) }));
		const list = await Promise.all(Array.from({ length: 50 }, (_, i) => one(i)));
		list.forEach(({ html }, i) => assert.ok(html.includes(`<b>Name ${i}</b>`) && html.match(/Name/g).length === 1));
		assert.ok(!lilact.Lilact.update_set.size && !lilact.Lilact.layout_effects.size && !lilact.Lilact.passive_effects.size && !lilact.Lilact.inspection.roots.size);
	},
	async "a state that is set later"() {
		const { useState, use } = lilact.Lilact;
		const Late = ({ request }) => { const [n, set] = useState(0); if (!n) { setTimeout(() => set(5), 1); Promise.resolve().then(() => set(x => x + 1)); } return h("i", null, n, request && use(request)); };
		assert.equal(lilact.renderToString(h(Late)), "<i>0</i>");
		const { html } = await lilact.renderPage(h(Late, { request: new Promise(resolve => setTimeout(resolve, 20, "!")) }));
		assert.equal(html, "<i>5<!-- -->!</i>");
		await new Promise(resolve => setTimeout(resolve, 20)); // the ones of the first page find nothing anymore, and nothing throws
		const inside = lilact.renderToString(h(() => h("b", { title: lilact.renderToStaticMarkup(h("i", null, "in")) }, "out")));
		assert.equal(inside, '<b title="&lt;i&gt;in&lt;/i&gt;">out</b>');
	},
	async "a whole document"() {
		const html = lilact.renderToString(h(lilact.Page));
		assert.match(html, /^<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>A page<\/title><\/head>/i);
		await open(html, { is_whole: true });
		const { told, kept, all } = await page.evaluate(() => take(createElement(window.all.Page), document));
		assert.deepEqual([told, kept], [[], all]);
		await page.locator("button").click();
		assert.equal(await page.locator("button").innerText(), "1 times");
		assert.equal(await page.evaluate(() => document.querySelectorAll("title").length), 1);
		await page.evaluate(() => root.render(createElement(window.all.Page, { title: "Another" })));
		await until(() => document.title === "Another");
	},
	async "the head is given separately"() {
		const { html, head } = await lilact.renderPage(h(lilact.own["the head"]));
		assert.equal(html, "<p>the page</p>");
		await open(html, { head });
		await page.evaluate(() => take(createElement(all.own["the head"])));
		assert.deepEqual(await page.evaluate(() => [document.title, ...["title", "meta[name=description]", "link[rel=canonical]"].map(x => document.querySelectorAll(x).length), told.length]), ["The title & more", 1, 1, 1, 0]);
		await page.evaluate(() => root.unmount());
		assert.equal(await page.evaluate(() => document.querySelectorAll("title, meta[name=description]").length), 0);
	},
	async "what is typed before it stays"() {
		await open(lilact.renderToString(h(lilact.Form)));
		await page.locator("[name=name]").fill("Bea");
		await page.locator("[name=free]").fill("yes");
		await page.locator("[type=checkbox]").click();
		await page.locator("select").selectOption("l");
		await page.locator("textarea").fill("more");
		await page.evaluate(() => { window.told = undefined; take(createElement(all.Form)); });
		await page.waitForTimeout(300); assert.equal(await page.locator("output").innerText(), "Bea true l");
		assert.deepEqual(await page.evaluate(() => [...document.querySelectorAll("input, select, textarea")].map(x => x.type === "checkbox" ? x.checked : x.value)), ["Bea", "yes", true, "l", "#000000", "more"]);
		assert.equal(await page.evaluate(() => told === true), false);
	},
	async "what is different is corrected and told once"() {
		await open(lilact.renderToString(h(lilact.Different, { where: "server" })));
		const result = await page.evaluate(() => take(createElement(all.Different, { where: "browser" })));
		assert.equal(result.told.length, 1);
		assert.match(result.told[0], /The server and the browser have drawn different pages: the text "browser" in <p> is "server"[^]*in  Different/);
		const fresh = await page.evaluate(() => { const box = document.createElement("div"); box.id = "app"; const root = dom.createRoot(box); dom.flushSync(() => root.render(createElement(all.Different, { where: "browser" }))); return textOf(box); });
		assert.equal(await shown(), fresh);
		await page.locator("button").click();
		assert.equal(await page.locator("button").innerText(), "1 times");
	},
	async "the message in the console"() {
		await open("<p>a</p>");
		problems.length = 0;
		await page.evaluate(() => { Lilact.debug = true; take(createElement("p", null, "b"), undefined, { onRecoverableError: undefined }); Lilact.debug = false; });
		assert.match(problems.splice(0).join(), /different pages: the text "b" in <p> is "a"/);
	},
	async "a part is removed or changed before it is taken over"() {
		const { html } = await lilact.renderPage(h(lilact.Waiting, { load: async () => ({ name: "Zoe" }) }));
		await open(html);
		await page.evaluate(() => { const { Waiting } = all; window.App = ({ is_shown }) => is_shown ? createElement(Waiting, { load: () => new Promise(() => {}) }) : createElement("p", null, "gone"); take(createElement(App, { is_shown: true })); dom.flushSync(() => root.render(createElement(App, {}))); });
		assert.equal(await page.evaluate(() => document.querySelector("#app").innerHTML), "<p>gone</p>");
		await page.waitForTimeout(150);
		assert.equal(await page.evaluate(() => document.querySelector("#app").innerHTML), "<p>gone</p>");
	},
	async "the data of someone else isn't an element"() {
		const data = JSON.parse('{"entity":"div","type":"div","key":null,"props":{"dangerouslySetInnerHTML":{"__html":"<img src=x onerror=alert(1)>"}}}');
		assert.throws(() => lilact.renderToString(h("p", null, data)), /Only elements, texts and lists/);
		assert.throws(() => lilact.renderToString(h("p", null, [data])), /Only elements, texts and lists/);
		for (const x of ["x onclick=alert(1) y", 'a"b', "c>d", ""]) assert.throws(() => lilact.renderToString(h("p", { [x]: 1 })), /attribute can't have the name/);
		assert.throws(() => lilact.renderToString(h("img src=x onerror=alert(1)")), /can't have the name/);
	},
	async "the libraries of React"() {
		const unify = async html => (await page.evaluate(html => { const box = document.createElement("div"); box.innerHTML = html; return textOf(box); }, html.replace(/<style data-emotion="css-global">.*?<\/style>/g, ""))).replace(/N_\w+|_R_\w*_/g, "id");
		for (const name of Object.keys(lilact.libraries)) {
			const html = lilact.renderToString(h(lilact.libraries[name]));
			await open(html);
			assert.equal(await unify(html), await unify(react.renderToString(react.createElement(react.libraries[name]))), name);
			const { told, all, kept } = await page.evaluate(name => take(createElement(window.all.libraries[name])), name);
			assert.deepEqual([name, told, kept], [name, [], name === "Headless UI" ? 1 : all]); // it removes an element of its own in an effect
			await page.waitForTimeout(30);
			assert.deepEqual([name, ...problems.splice(0)], [name]);
		}
	},
	async "the example of the README"() {
		const folder = path.join(out, "readme"), port = site.address().port + 1, readme = fs.readFileSync(path.join(project, "README.md"), "utf8");
		fs.rmSync(folder, { recursive: true, force: true });
		fs.mkdirSync(folder, { recursive: true });
		for (const [, name, code] of readme.matchAll(/```jsx\n\/\/ (App|server|client)\.jsx\n([^]*?)```/g)) fs.writeFileSync(path.join(folder, `${name}.jsx`), code.replace("listen(3000)", `listen(${port})`).replace("Tulip", "Tulip </script><b>"));
		const commands = [...readme.matchAll(/^npx lilact-bundler (--entry (?:client|server)\.jsx.*)$/gm)];
		assert.equal(commands.length, 2);
		for (const [, options] of commands) execFileSync(process.execPath, [path.join(project, "bin/bundle.cjs"), ...options.split(" ")], { cwd: folder, stdio: "pipe" });
		assert.ok(!fs.existsSync(path.join(folder, "build/lilact.inspector.min.js")));

		const server = spawn(process.execPath, ["build/server.js"], { cwd: folder, stdio: "inherit" });
		try {
			for (let i = 0; i < 50 && !await fetch(`http://127.0.0.1:${port}/`).catch(() => {}); i++) await new Promise(resolve => setTimeout(resolve, 100));
			await page.goto(`http://127.0.0.1:${port}/`);
			await page.locator("button").click();
			await page.waitForTimeout(100);
			assert.deepEqual(await page.evaluate(() => [document.title, document.querySelector("main").innerText.replace(/\s+/g, " "), document.querySelectorAll("title").length, document.querySelector("b")]), ["Tulip </script><b>", "Tulip </script><b> 2 × 4 CHF", 1, null]);
		}
		finally { server.kill(); }
	},
	async "the styles of css"() { // the last one, as a global style is there from now on
		const { css, keyframes, injectGlobal } = lilact.Lilact.emotion;
		css({ color: "blue" }); // it isn't used
		const turn = keyframes({ to: { rotate: "1turn" } });
		injectGlobal({ body: { margin: 3 } });
		const App = (h, css, turn) => h("p", { className: css({ color: "red", animation: `${turn} 1s`, "@media (min-width: 1px)": { padding: 7 }, "&:hover b": { top: 1 }, label: "box" }) }, h("b", null, "x"));
		const { html, head } = await lilact.renderPage(App(h, css, turn));
		assert.match(head, /^<style data-emotion="css-global">body\{margin:3px;\}<\/style><style data-emotion="css [\w-]+-box">@-webkit-keyframes/);
		assert.ok(!head.includes("blue"));
		await open(html, { head });
		assert.deepEqual(await page.evaluate(() => { const { color, paddingTop } = getComputedStyle(document.querySelector("p")); return [color, paddingTop]; }), ["rgb(255, 0, 0)", "7px"]);
		const { told } = await page.evaluate(App => {
			const { css, keyframes } = Lilact.emotion, turn = keyframes({ to: { rotate: "1turn" } });
			return take(eval(App)(createElement, css, turn));
		}, String(App));
		assert.deepEqual(told, []);
		assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector("p")).color), "rgb(255, 0, 0)");
	},
	async "the speed"() {
		const time = (draw, count = 20) => { const list = []; for (let i = 0; i < count; i++) { const begin = performance.now(); draw(); list.push(performance.now() - begin); } return list.sort((a, b) => a - b)[count >> 1]; };
		const ms = time(() => lilact.renderToString(h(lilact.Lines)), 40), other = time(() => react.renderToString(react.createElement(react.Lines)), 40);
		const html = lilact.renderToString(h(lilact.Lines));
		await open("");
		const [hydrate, fresh] = await page.evaluate(html => {
			const time = draw => { const list = []; for (let i = 0; i < 15; i++) { const box = document.createElement("div"); document.body.append(box); const root = draw(box, list); root.unmount(); box.remove(); } return list.sort((a, b) => a - b)[7]; };
			const measure = (make, prepare) => time((box, list) => { prepare?.(box); const begin = performance.now(); const root = make(box); dom.flushSync(() => {}); list.push(performance.now() - begin); return root; });
			return [measure(box => dom.hydrateRoot(box, createElement(all.Lines)), box => { box.innerHTML = html; }), measure(box => { const root = dom.createRoot(box); root.render(createElement(all.Lines)); return root; })];
		}, html);
		console.log(`      1,000 rows: ${ms.toFixed(1)} ms on the server (React ${other.toFixed(1)}), ${hydrate.toFixed(1)} ms to take it over (${fresh.toFixed(1)} to draw it anew)`);
	},
};

for (const [name, test] of Object.entries(TESTS)) {
	if (!name.includes(options.only)) continue;
	problems.length = 0;
	try {
		await test();
		if (problems.length) throw new Error(problems.join("\n"));
		console.log(`pass  server: ${name}`);
	}
	catch (error) {
		console.log(`FAIL  server: ${name}: ${error.message}`);
		process.exitCode = 1;
	}
}
await browser.close();
site.close();
