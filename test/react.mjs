/* Draws the same components with React and with Lilact, and compares them. It is called by run.mjs. */
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import esbuild from "esbuild";

const folder = path.dirname(fileURLToPath(import.meta.url));

const { createLilactJsxPlugin } = createRequire(import.meta.url)("../scripts/esbuild-preprocessor-plugin.cjs");

const bundle = async (page, options) => (await esbuild.build({
	entryPoints: [path.join(folder, page)], absWorkingDir: path.join(folder, ".."), bundle: true, format: "esm", target: "es2022", write: false, jsx: "automatic", logLevel: "error",
	define: { "process.env.NODE_ENV": '"production"' }, ...options,
})).outputFiles[0].text;

const throughReact = { alias: { "react": "lilact/react", "react-dom": "lilact/react", "react-dom/server": "lilact/react" } };

// Lilact itself, with its own elements
// These cases are about what is written in the README as a difference, or what only the libraries need
const other_rules = [
	"Children: the keys, and what draws nothing", "elements: their type, key and props", "classes: the older ones, made by functions",
	"events: the focus reaches the parents, and the updates are made before the next event", "portals: the events reach the parents of the component",
	"portals: the mouse enters and leaves the parents of the component", "portals: the events of another document", "events: entering an element from the root",
	"elements: scripts don't run", "classes: one that only has a copy of the members of Component", "elements: the default props, and the attributes that are taken away",
	"elements: the flags of a custom element, and what is for the browsers without scripts", "portals: what is in them starts over in another element",
	"the other hooks and components", "events: onSelect tells about every change of the selection", "classes: the props are a new object in every render only with defaultProps",
];

const plain = { plugins: [createLilactJsxPlugin({ mode: "production" }), {
	name: "lilact-as-react",
	setup(build) {
		const shims = {
			"react": `export * from "lilact"; export { default } from "lilact"; export const flushSync = f => { f(); };`,
			"react-dom": `export { createPortal, flushSync, useFormStatus } from "lilact";`,
			"react-dom/client": `export { createRoot } from "lilact";`,
			"react-router": `export * from "lilact";`,
			"./react-libraries.jsx": "export const libraries = {};",
			"react-dom/server": `import { Lilact } from "lilact"; export const renderToStaticMarkup = Lilact.foreign.drawAsText;`,
			"react/jsx-runtime": `import { createElement } from "lilact"; export const jsx = (type, props, key) => createElement(type, key === undefined ? props : { ...props, key });`,
		};
		build.onResolve({ filter: /^(react(-dom)?(\/client|\/server|\/jsx-runtime)?|react-router|\.\/react-libraries\.jsx)$/ }, ({ path }) => ({ path, namespace: "shims" }));
		build.onLoad({ filter: /.*/, namespace: "shims" }, ({ path }) => ({ contents: shims[path], resolveDir: folder }));
	},
}] };

export const makeFiles = async () => ({
	"/react.js": await bundle("react-page.jsx"),
	"/lilact.js": await bundle("react-page.jsx", throughReact),
	"/plain.js": await bundle("react-page.jsx", plain),
	"/kits-react.js": await bundle("react-kits.jsx"),
	"/kits-lilact.js": await bundle("react-kits.jsx", throughReact),
});

/** Returns the names of the cases that contain the text, and what is different in them, as { name, error }. */
export async function compareWithReact(browser, only)
{
	const files = await makeFiles();

	const server = http.createServer(({ url }, response) => {
		response.writeHead(200, { "Content-Type": url in files ? "text/javascript" : "text/html" });
		response.end(files[url] ?? `<!doctype html><meta charset="utf-8"><body><script type="module" src="${url}.js"></script>`);
	});
	await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));

	const open = async library => {
		const page = await browser.newPage();
		const errors = [];
		page.on("pageerror", error => errors.push(error.message));
		await page.goto(`http://127.0.0.1:${server.address().port}/${library}`);
		await page.waitForFunction(() => window.run, null, { timeout: 10000 }).catch(() => { throw new Error(`The page of ${library} doesn't start: ${errors}`); });
		return { page, errors };
	};

	const run = async (library, name) => {
		const { page, errors } = await open(library);
		const timeout = new Promise(resolve => setTimeout(resolve, 20000, { pages: [], list: ["TIMED OUT"] }));
		const result = await Promise.race([library.startsWith("kits") ? useKit(page, name) : page.evaluate(name => window.run(name), name), timeout]);
		await page.close();
		return { ...result, errors };
	};

	const namesOf = async library => {
		const { page } = await open(library);
		const names = await page.evaluate(() => window.names);
		await page.close();
		return names.filter(name => name.includes(only));
	};

	const results = [];
	const made = {}; // what React has drawn, as it is compared twice

	const differencesOf = (react, lilact) => {
		const lines = react.list.filter(x => x.startsWith("FAILED")).map(x => `React itself ${x}`);

		for (const key of ["pages", "list", "errors"]) for (let i = 0; i < Math.max(react[key].length, lilact[key].length); i++) {
			if (react[key][i] !== lilact[key][i]) lines.push(`${key} ${i}\n        React:  ${react[key][i]}\n        Lilact: ${lilact[key][i]}`);
		}
		return lines.slice(0, 5).join("\n      ");
	};

	const compare = async (title, [first, second], names) => {
		for (const name of names) {
			// one after another, as a page that isn't in front may get no frames
			made[`${first} ${name}`] ??= await run(first, name);
			let error = differencesOf(made[`${first} ${name}`], await run(second, name));

			// on a busy machine, a page can be looked at before one of them has drawn its last update
			if (error) error = differencesOf(await run(first, name), await run(second, name));

			results.push({ name: `${title}: ${name}`, error });
		}
	};

	await compare("the same as React", ["react", "plain"], (await namesOf("plain")).filter(x => !other_rules.includes(x)));
	await compare("lilact/react", ["react", "lilact"], await namesOf("react"));
	await compare("lilact/react", ["kits-react", "kits-lilact"], await namesOf("kits-react"));

	server.close();
	return results;
}

// Uses a component by the mouse and the keyboard, and keeps what is in the page after each step.
async function useKit(page, name)
{
	const pages = [], list = [];
	const look = () => page.evaluate(() => [
		document.body.textContent.replace(/\s+/g, " ").trim(),
		...[...document.querySelectorAll("input, textarea")].map(x => x.value),
		document.activeElement.tagName,
		...[...document.querySelectorAll("[role]")].map(x => ["role", "aria-expanded", "aria-selected", "data-state"].map(a => x.getAttribute(a)).join()),
	].join(" | "));

	// waits until nothing is changed for a while, as some of them have animations, and the machine may be slow
	const keep = async () => {
		let last = await look();
		for (let same = 0, i = 0; same < 5 && i < 50; i++) {
			await page.waitForTimeout(100);
			const next = await look();
			same = next === last ? same + 1 : 0;
			last = next;
		}
		pages.push(last);
	};

	try {
		const steps = await page.evaluate(name => window.run(name), name);
		await keep();
		for (const [action, value] of steps) {
			if (action === "click") await page.locator(value).first().click({ timeout: 5000 });
			else await page.keyboard[action](value);
			await keep();
		}
	}
	catch (error) { list.push(`FAILED ${error.message}`); }

	return { pages, list };
}
