/* Runs the cases of the comparison in the page, with React or Lilact. */
import { createElement } from "react";
import { createRoot } from "react-dom/client";
import { cases } from "./react-cases.jsx";
import { details } from "./react-details.jsx";
import { libraries } from "./react-libraries.jsx";
import { routers } from "./react-router.jsx";
import { rules } from "./react-rules.jsx";

const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
const all = { ...cases, ...details, ...routers, ...rules, ...libraries };

// The differences that are not seen by the user: the empty attributes, how React stops the forms, and what its router uses itself.
const htmlOf = root => root.innerHTML
	.replace(/ (style|data-discover)="(true)?"/g, "").replace(/(<a\b[^>]*) class=""/g, "$1").replace(/ (form)?action="javascript:[^"]*"/g, "")
	.replace(/<\w+((?: [\w:-]+="[^"]*")+)/g, (tag, list) => tag.slice(0, -list.length) + list.match(/ [\w:-]+="[^"]*"/g).sort().join(""));

window.run = async name => {
	const root = document.createElement("div");
	document.body.append(root);

	let list = [];
	const log = (...values) => { list.push(values.map(String).join(" ")); };
	log.push = log;
	log.take = () => { const taken = list; list = []; return taken; };

	const pages = [];
	pages.keep = (...places) => { pages.splice(0, Infinity, ...places.map(x => pages[x])); }; // the other ones depend on the time
	const app = createRoot(root, { onCaughtError() {}, onUncaughtError() {} });
	const wait = async (ms = 0) => { await pause(ms); await new Promise(requestAnimationFrame); await pause(12); pages.push(htmlOf(root)); };
	const find = selector => root.querySelector(selector);

	try {
		await all[name]({
			root, log, wait, pages,
			visit: async (element, paths) => {
				for (const path of paths) {
					app.render(null);
					location.hash = `#${path}`;
					await pause(20);
					app.render(element);
					await wait(40);
				}
			},
			draw: async element => { app.render(element); await wait(); },
			click: async selector => { find(selector).dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true })); await wait(); },
			type: async (selector, value) => {
				const field = find(selector);
				Object.getOwnPropertyDescriptor(Object.getPrototypeOf(field), "value").set.call(field, value);
				for (const kind of field.tagName === "SELECT" ? ["input", "change"] : ["input"]) field.dispatchEvent(new Event(kind, { bubbles: true }));
				await wait();
			},
		});
	}
	catch (error) { log(`FAILED ${error.message}`); }

	app.unmount();
	await wait();
	root.remove();
	return { pages, list };
};

window.names = Object.keys(all);
