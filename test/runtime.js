/* Checks lilact.runtime.min.js, with code that is already transpiled. */
import Lilact, { checkTypes, createComponent as h, createRoot, emotion, useEffect, useState } from "../dist/lilact.runtime.min.js";
import { createTools } from "./tools.js";

const { root, files, settle, errors, equal } = createTools(Lilact);
const results = [];

async function check(name, test)
{
	let error;
	try { await test(); } catch (e) { error = String(e?.stack ?? e); }
	results.push({ name: `runtime: ${name}`, error });
}

await check("a component with state, an effect and a style", async () => {
	const log = [];
	const App = () => {
		const [count, setCount] = useState(0);
		useEffect(() => { log.push(count); }, [count]);
		return h("button", { className: emotion.css({ color: "rgb(1, 2, 3)" }), onClick: () => setCount(count + 1) }, "Count: ", count);
	};
	const app = createRoot(root);
	app.render(h(App, {}));
	await settle();
	root.firstChild.click();
	await settle();
	equal([root.textContent, log, getComputedStyle(root.firstChild).color], ["Count: 1", [0, 1], "rgb(1, 2, 3)"]);
	app.unmount();
});

await check("a css file", async () => {
	files["a.css"] = "#root { color: rgb(4, 5, 6); }";
	Lilact.require("a.css");
	equal(getComputedStyle(root).color, "rgb(4, 5, 6)");
});

await check("code that isn't transpiled gives a clear error", async () => {
	Lilact.debug = true;
	const [error] = await errors(() => Lilact.run("export default () => <p/>", "a.jsx"));
	equal([error.file, error.text.includes("a.jsx can't be transpiled")], ["a.jsx", true]);
	equal(checkTypes(), []);
});

await check("the dialog of an error in a component", async () => {
	const Broken = () => { throw new Error("nope"); };
	const [error] = await errors(async () => { createRoot(root).render(h(Broken, {})); await settle(); });
	equal([error.text.includes("nope"), error.text.includes("Broken")], [true, true]);
});

await check("the full version starts under the same security policy, and tells why it can't run JSX", async () => {
	const { default: full } = await import("../dist/lilact.min.js");
	const app = full.createRoot(root);
	app.render(full.createElement("p", null, "drawn"));
	await full.act(() => {});
	equal(root.textContent, "drawn");
	app.unmount();

	let error;
	try { full.run("export default () => <p/>", "b.jsx"); } catch (e) { error = e; }
	equal([error?.fileName, error?.message.includes("'unsafe-eval'")], ["b.jsx", true]);
});

window.results = results;
