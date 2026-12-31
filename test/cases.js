/* Every case runs in a fresh page. The numbers and letters are the ones that are listed in CHANGES.md. */

const state = `import { useState } from "lilact";\n`;

export const cases = {

	// JSX

	async "1. whitespace between text and expressions follows React"({ mount, root, equal }) {
		await mount(`
			export default () => { const n = 0; return <p>
				count {n} of <b>10</b> <i>x</i>{" "}
				next
				line	{n}
			</p> }`);
		equal(root.innerHTML, "<p>count 0 of <b>10</b> <i>x</i> next line 0</p>");
	},

	async "2. dangerouslySetInnerHTML"({ mount, root, equal, settle }) {
		await mount(`${state}
			export default function App() {
				const [n, setN] = useState(0);
				return <div onClick={() => setN(n + 1)}>
					<p dangerouslySetInnerHTML={{ __html: n < 2 ? "<b>bold</b>" : "<i>new</i>" }}/>
					{n < 3 ? <u key="u" dangerouslySetInnerHTML={{ __html: "x" }}/> : <u key="u">child</u>}
				</div>;
			}`);
		equal(root.innerHTML, "<div><p><b>bold</b></p><u>x</u></div>");
		const bold = root.querySelector("b");
		root.firstChild.click();
		await settle();
		equal(root.querySelector("b") === bold, true, "same html is not written again");
		root.firstChild.click();
		await settle();
		root.firstChild.click();
		await settle();
		equal(root.innerHTML, "<div><p><i>new</i></p><u>child</u></div>");
	},

	async "3. HTML entities in JSX text"({ mount, root, equal }) {
		await mount(String.raw`export default () =>
			<p>&lt;script&gt; &amp;amp; &quot;&copy;&#65;&#x42;&hellip;&unknown; C:\new {"&lt;"}</p>`);
		equal(root.textContent, `<script> &amp; "\u00a9AB\u2026&unknown; C:\\new &lt;`);
	},

	async "4. transpileJSX with produceCJS does not need meta"({ Lilact, ok }) {
		const code = Lilact.transpileJSX(`import x from "y"; export default x`, { produceCJS: true });
		ok(code.includes("require("), "import is converted");
	},

	async "12. unclosed and mistyped tags are reported on their own line"({ Lilact, equal, run, errors }) {
		const parse = lines => {
			try { Lilact.transpileJSX(lines.join("\n"), { path: "x.jsx" }); } catch (e) { return [e.name, e.lineNumber + 1, e.fileName]; }
		};
		const app = ["const a = <main>", "<div>", "<p>one</p>"];
		equal(parse([...app, "<b>two</i>", "</div>", "</main>"]), ["JSXParserError", 4, "x.jsx"], "mistyped closing tag");
		equal(parse([...app, "", "</dvi>", "</main>"]), ["JSXParserError", 5, "x.jsx"], "mistyped closing tag, far from its opening");
		equal(parse([...app, "<b>two", "", "</div>", "</main>"]), ["JSXParserError", 4, "x.jsx"], "tag that is never closed");
		const [error] = await errors(() => run(["function f() {", " return (", "<div>", "<p>one", " );", "}"].join("\n")));
		equal([error.file, error.line], ["main.jsx", 4], "end of file");
	},

	// Modules

	async "14. trailing comma in an import or export list"({ run, files, equal }) {
		files["a.jsx"] = `const a = 1, b = 2; export { a, b, }`;
		equal(run(`import {\n a, // first\n b,\n} from "a.jsx"; export const sum = a + b;`).sum, 3);
	},

	async "15. import and re-export with a new name"({ run, files, equal }) {
		files["a.jsx"] = `export const A = "a"; export default "d";`;
		files["b.jsx"] = `export { A as C, default as D } from "a.jsx";`;
		equal(run(`import { A as B, default as E } from "a.jsx"; import { C, D } from "b.jsx"; export const all = [B, E, C, D];`).all, ["a", "d", "a", "d"]);
	},

	async "16. export with several declarations"({ run, equal }) {
		equal(run(`
			export const A = [1, 2].map((x, i) => x + i), B = { x: 1, y: 2 },
				C = ((a, b) => a + b)(1, 2)
			export let D, E = A.length, F = <b>x, y</b>;
			D = 4;
			const G = 1, H = 2;`),
			{ A: [1, 3], B: { x: 1, y: 2 }, C: 3, E: 2, F: run(`export const F = <b>x, y</b>`).F, D: 4 });
	},

	// Rendering

	async "5. a root renders again, and keeps its state"({ mount, Lilact, root, equal, settle }) {
		const app = await mount(`${state}
			export default function App({ label = "one" }) {
				const [n, setN] = useState(0);
				return <button onClick={() => setN(n + 1)}>{label}{n}</button>;
			}`);
		const element = root.firstChild;
		element.click();
		await settle();
		const { default: App } = Lilact.require("main.jsx");
		app.render(Lilact.createComponent(App, { label: "two" }));
		await settle();
		equal(root.innerHTML, "<button>two1</button>");
		equal(root.firstChild === element, true, "element is kept");
	},

	async "6. event props that are undefined, come and go"({ mount, root, equal, settle, errors }) {
		await mount(`${state}
			globalThis.log = [];
			export default function App() {
				const [n, setN] = useState(0);
				globalThis.next = () => setN(x => x + 1);
				const on = name => n === 1 ? () => log.push(name + n) : undefined;
				return <div onClickCapture={on("capture")}><b onClick={on("click")}>{n}</b></div>;
			}`);
		equal(await errors(() => root.querySelector("b").click()), [], "errors of the click");
		for (const text of ["1", "2", "3"]) {
			equal(await errors(async () => { next(); await settle(); root.querySelector("b").click(); }), [], "errors");
			equal(root.textContent, text);
		}
		equal(log, ["capture1", "click1"]);
	},

	async "7. an uncontrolled textarea keeps its text"({ mount, root, equal, settle }) {
		await mount(`${state}
			export default function App() {
				const [n, setN] = useState(0);
				globalThis.next = () => setN(x => x + 1);
				return <div title={n}><textarea/><textarea defaultValue="def"/><input/></div>;
			}`);
		const values = () => [...root.querySelectorAll("textarea, input")].map(x => x.value);
		equal(values(), ["", "def", ""]);
		root.querySelector("textarea").value = "typed";
		next();
		await settle();
		equal(values(), ["typed", "def", ""]);
	},

	async "8. unchanged attributes are not written again"({ mount, root, equal, settle }) {
		await mount(`${state}
			function Counter() {
				const [n, setN] = useState(0);
				globalThis.next = () => setN(x => x + 1);
				return <b>{n}</b>;
			}
			export default () => <object data="about:blank#1" title="a" style={{ width: 5 }}><Counter/></object>;`);
		const records = [];
		const observer = new MutationObserver(list => records.push(...list));
		observer.observe(root, { attributes: true, subtree: true });
		next();
		await settle();
		equal(root.textContent, "1");
		equal(records.map(x => x.attributeName), []);
	},

	async "8. an iframe is not loaded again"({ mount, root, equal, settle }) {
		await mount(`${state}
			export default function App() {
				const [n, setN] = useState(0);
				globalThis.next = () => setN(x => x + 1);
				return <div title={n}><iframe src="about:blank?x"/><Counter/></div>;
			}
			function Counter() {
				const [n, setN] = useState(0);
				globalThis.count = () => setN(x => x + 1);
				return <b>{n}</b>;
			}`);
		root.querySelector("iframe").contentWindow.marker = 1;
		next();
		await settle();
		count();
		await settle();
		equal(root.textContent, "1");
		equal(root.querySelector("iframe").contentWindow.marker, 1);
	},

	async "9. runs after a failed run update the page"({ mount, run, root, equal, settle, errors }) {
		const app = text => `export default function App() { return <p>${text}</p>; }`;
		await mount(app("one"));
		for (const bad of ["export default function App() { return <p>one</b>; }", "const a b;", app("x") + "\nnope();"]) {
			equal((await errors(() => run(bad))).length, 1, "errors of: " + bad);
			equal(root.innerHTML, "<p>one</p>", "after the failed run");
		}
		run(app("two"));
		await settle();
		equal(root.innerHTML, "<p>two</p>");
	},

	async "9. a run that crashes while rendering is recovered by the next one"({ run, root, equal, settle, errors, Lilact }) {
		const app = body => `export function Item({ id }) { ${body} }
			export default () => <ul><Item id="1"/><Item id="2"/></ul>;`;
		const { default: App } = run(app("return <li>one{id}</li>"));
		Lilact.render(Lilact.createComponent(App, {}), root);
		await settle();
		await errors(() => run(app("return <li>{nope}</li>")));
		equal(root.innerHTML, "<ul><li>one1</li><li>one2</li></ul>");
		run(app("return <li>two{id}</li>"));
		await settle();
		equal(root.innerHTML, "<ul><li>two1</li><li>two2</li></ul>");
	},

	async "10. a crash while rendering keeps the last good page"({ mount, root, equal, settle, errors }) {
		await mount(`${state}
			import { useEffect, Component } from "lilact";
			globalThis.log = [];
			function Bad({ n }) { if (n === 1) throw new Error("bad"); return <i>{n}</i>; }
			class Old extends Component {
				componentWillUnmount() { log.push("unmount"); }
				render() { return <s>old</s>; }
			}
			export default function App() {
				const [n, setN] = useState(0);
				globalThis.next = () => setN(x => x + 1);
				useEffect(() => { log.push("effect" + n); return () => log.push("cleanup" + n); }, [n]);
				return <div title={n}>{n === 0 && <Old/>}{n > 0 && <u>new{n}</u>}<b>{n}</b><Bad n={n}/><em>end{n}</em></div>;
			}`);
		const good = `<div title="0"><s>old</s><b>0</b><i>0</i><em>end0</em></div>`;
		equal(root.innerHTML, good);
		equal((await errors(async () => { next(); await settle(); })).length, 1, "errors");
		equal(root.innerHTML, good);
		equal(log, ["effect0"]);
		next();
		await settle();
		equal(root.innerHTML, `<div title="2"><u>new2</u><b>2</b><i>2</i><em>end2</em></div>`);
		equal(log, ["effect0", "unmount", "cleanup0", "effect2"]);
	},

	async "10. what is changed in a crashed render is drawn by the next one"({ mount, root, equal, settle, errors }) {
		await mount(`${state}
			import { memo } from "lilact";
			const A = memo(() => { const [n, setN] = useState(0); globalThis.setA = setN; return <>{n}</>; });
			const B = () => { const [n, setN] = useState(0); globalThis.setB = setN; if (n === 1) throw new Error("bad"); return <b>{n}</b>; };
			export default () => <p><A/><B/></p>;`);
		equal((await errors(async () => { setA(5); setB(1); await settle(); })).length, 1, "errors");
		equal(root.innerHTML, "<p>0<b>0</b></p>");
		setB(2);
		await settle();
		equal(root.innerHTML, "<p>5<b>2</b></p>");
	},

	async "10. a new root that crashes leaves the page as it was"({ mount, root, equal, errors }) {
		await mount(`export default () => <p>good</p>;`);
		equal((await errors(() => mount(`export default () => <div><b/>{nope}</div>;`, "bad.jsx"))).length, 1, "errors");
		equal(root.innerHTML, "<p>good</p>");
	},

	async "10. an error boundary shows its fallback only, and recovers"({ mount, root, equal, settle, errors }) {
		await mount(`${state}
			import { ErrorBoundary } from "lilact";
			function Bad({ n }) { if (n === 1) throw new Error("bad"); return <i>{n}</i>; }
			const Fallback = ({ error, reset }) => { globalThis.reset = reset; return <q>{error.message}</q>; };
			export default function App() {
				const [n, setN] = useState(1);
				globalThis.next = () => setN(x => x + 1);
				return <div><ErrorBoundary Fallback={Fallback}><u>before</u><Bad n={n}/><u>after</u></ErrorBoundary></div>;
			}`);
		equal(root.innerHTML, "<div><q>bad</q></div>");
		equal(await errors(async () => { next(); await settle(); reset(); await settle(); }), [], "errors");
		equal(root.innerHTML, "<div><u>before</u><i>2</i><u>after</u></div>");
	},

	async "10. a crash in one root does not stop the others"({ run, Lilact, root, equal, settle, errors }) {
		const { Good, Bad } = run(`${state}
			const make = (name, bad) => () => {
				const [n, setN] = useState(0);
				(globalThis.nexts ??= []).push(() => setN(1));
				if (bad && n) throw new Error("bad");
				return <b>{n}</b>;
			};
			export const Good = make("good"), Bad = make("bad", true);`);
		root.innerHTML = "<p></p><p></p>";
		Lilact.render(Lilact.createComponent(Bad, {}), root.children[0]);
		Lilact.render(Lilact.createComponent(Good, {}), root.children[1]);
		await settle();
		equal((await errors(async () => { nexts.slice().forEach(f => f()); await settle(); })).length, 1, "errors");
		equal(root.innerHTML, "<p><b>0</b></p><p><b>1</b></p>");
	},

	async "11. unmounting keeps the mount element"({ mount, root, equal }) {
		const app = await mount(`export default () => <p>one</p>;`);
		app.unmount();
		equal([root.isConnected, root.innerHTML], [true, ""]);
		await mount(`export default () => <p>two</p>;`, "two.jsx");
		equal(root.innerHTML, "<p>two</p>");
	},

	async "a ref without a value"({ mount, equal }) {
		await mount(`import { useRef } from "lilact";
			export default function App() { globalThis.refs = [useRef(), useRef(null), useRef(0)].map(x => x.current); return null; }`);
		equal(refs.map(String).join(), "undefined,null,0");
	},

	async "13. a new key does not clear the ref"({ mount, root, equal, settle }) {
		await mount(`${state}
			import { useRef } from "lilact";
			function Item({ id }) {
				globalThis.object = useRef(null);
				return <p key={id} ref={object}>{id}</p>;
			}
			const calls = globalThis.calls = [];
			const callback = x => calls.push(x && x.textContent);
			export default function App() {
				const [n, setN] = useState(0);
				globalThis.next = () => setN(x => x + 1);
				return <div><Item id={"a" + n}/><b key={n} ref={callback}>{n}</b></div>;
			}`);
		equal(object.current === root.querySelector("p"), true, "first ref");
		calls.length = 0;
		next();
		await settle();
		equal(object.current === root.querySelector("p"), true, "ref after the key has changed");
		equal(calls, [null, "1"]);
	},

	async "17. effects do not outlive their root"({ run, Lilact, root, equal, settle }) {
		const { default: App } = run(`import { useEffect, useLayoutEffect, useRef } from "lilact";
			globalThis.log = [];
			export default function App() {
				const ref = useRef(null);
				useLayoutEffect(() => { log.push("layout"); });
				useEffect(() => { log.push(ref.current ? "effect" : "effect without ref"); return () => log.push("cleanup"); });
				return <p ref={ref}>x</p>;
			}`);
		const wait = check => new Promise(resolve => { const step = () => check() ? resolve() : queueMicrotask(step); step(); });
		const drawn = new Promise(resolve => new MutationObserver((_, x) => { x.disconnect(); resolve(); }).observe(root, { childList: true }));
		const app = Lilact.createRoot(root);
		app.render(Lilact.createComponent(App, {}));
		await drawn;
		app.getCore().cleanup();
		await settle();
		equal(log, ["layout"]);

		root.innerHTML = "";
		const never = Lilact.createRoot(root);
		never.render(Lilact.createComponent(App, {}));
		never.unmount();
		await settle();
		equal([log, root.innerHTML], [["layout"], ""], "a root that is unmounted before it is drawn");
	},

	async "18. input events render at once"({ mount, root, equal, type, settle }) {
		await mount(`${state}
			import { Component } from "lilact";
			class Shout extends Component {
				state = { text: "" };
				render() { return <textarea value={this.state.text} onInput={e => this.setState({ text: e.target.value.toUpperCase() })}/>; }
			}
			export default function App() {
				const [text, setText] = useState("");
				return <div><input value={text} onInput={e => setText(e.target.value)}/><b>{text}</b><Shout/></div>;
			}`);
		const input = root.querySelector("input");
		type(input, "a");
		equal([input.value, root.querySelector("b").textContent], ["a", "a"]);
		type(input, "ab");
		equal([input.value, root.querySelector("b").textContent], ["ab", "ab"]);
		type(root.querySelector("textarea"), "x");
		equal(root.querySelector("textarea").value, "X");
		await settle();
		equal([input.value, root.querySelector("textarea").value], ["ab", "X"]);
	},

	async "18. a sibling's update does not write an older value"({ mount, root, equal, settle }) {
		await mount(`${state}
			import { useEffect } from "lilact";
			function Status() { const [n, setN] = useState(0); globalThis.setStatus = setN; return <b>{n}</b>; }
			export default function App() {
				const [text, setText] = useState("a");
				globalThis.setText = setText;
				return <div><Status/><input value={text}/></div>;
			}`);
		const input = root.querySelector("input");
		const { set, get } = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value");
		const written = [];
		Object.defineProperty(input, "value", { get, set(x) { written.push(x); set.call(this, x); } });
		set.call(input, "ab");
		setStatus(1);
		setText("ab");
		await settle();
		equal(written, []);
		equal(root.textContent, "1");
	},

	// Hot reload

	async "hot reload keeps state, also of components that are not exported"({ mount, run, root, equal, settle }) {
		const app = text => `${state}
			function Inner() { const [n, setN] = useState(0); return <b onClick={() => setN(n + 1)}>${text}{n}</b>; }
			export default function App() { return <div><Inner/></div>; }`;
		await mount(app("one"));
		root.querySelector("b").click();
		await settle();
		const element = root.querySelector("b");
		run(app("two"));
		await settle();
		equal(root.innerHTML, "<div><b>two1</b></div>");
		equal(root.querySelector("b") === element, true, "element is kept");
		root.querySelector("b").click();
		await settle();
		equal(root.textContent, "two2");
	},

	async "hot reload of an imported module and of a class"({ mount, run, files, root, equal, settle }) {
		const item = text => `import { Component } from "lilact";
			export class Item extends Component { state = { n: 1 }; render() { return <b onClick={() => this.setState({ n: 2 })}>${text}{this.state.n}</b>; } }`;
		files["item.jsx"] = item("one");
		await mount(`import { Item } from "item.jsx"; export default () => <p><Item/></p>;`);
		root.querySelector("b").click();
		await settle();
		run(item("two"), "item.jsx");
		await settle();
		equal(root.innerHTML, "<p><b>two2</b></p>");
	},

	// Error locations

	async "errors: after imports that are longer or shorter than their output"({ run, equal, errors }) {
		const heads = {
			"default and star imports": `import A from "lilact";\nimport B, { useState } from "lilact"; import * as C from "lilact";\n`,
			"multi-line import": `import {\n\tuseState,\n\tuseRef\n} from "lilact";\n`,
			"multi-line text": `const x = <div>\n\t<p>\n\n\t\tone\n\n\t\t<b>x</b>\n\t</p>\n</div>;\n`,
			"template": "const x = `\n${1}\n`, y = 1, z = 2;\n",
		};
		for (const [name, head] of Object.entries(heads)) {
			const line = head.split("\n").length + 1;
			const [error] = await errors(() => run(`${head}const a = 1\nconst b = nope\nconst c = 2\n`));
			equal([error.file, error.line, error.current], ["main.jsx", line, "const b = nope"], name);
		}
	},

	async "errors: inside JSX, and the column"({ run, equal, errors, Lilact }) {
		const lines = [`const a = <div className="x" title={"y"}>`, `	<b>text</b> <i>{1}</i>`, `	<p id="z">{nope.x}</p>`, `</div>;`];
		const [error] = await errors(() => run(lines.join("\n")));
		equal([error.file, error.line], ["main.jsx", 3]);
		equal(Lilact.error.columnNumber >= 12 && Lilact.error.columnNumber <= 18, true, "column " + Lilact.error.columnNumber);
	},

	async "errors: in the module that throws, not in the one that calls or imports it"({ run, files, equal, errors }) {
		files["helper.jsx"] = `\n\nexport function helper() {\n\treturn nope;\n}`;
		files["init.jsx"] = `const a = 1;\nnope();`;
		files["parse.jsx"] = `\n\nconst a = <p>\n</b>;`;
		files["syntax.jsx"] = `const a = 1;\n\nconst b c = 2;\n`;
		files["middle.jsx"] = `\n\n\nimport "syntax.jsx";`;
		for (const [code, file, line] of [
			[`import { helper } from "helper.jsx";\nconst a = 1;\nhelper();`, "helper.jsx", 4],
			[`import "init.jsx";`, "init.jsx", 2],
			[`import "parse.jsx";`, "parse.jsx", 4],
			[`import "syntax.jsx";`, "syntax.jsx", 3],
			[`\n\nimport "middle.jsx";`, "syntax.jsx", 3],
			[`\nconst a = 1;\nJSON.parse("{");`, "main.jsx", 3],
			[`\nconst a = 1;\nfunction f() { return <p>x</p>; }\nlet a = 2;`, "main.jsx", 4],
		]) {
			const [error] = await errors(() => run(code));
			equal([error?.file, error?.line], [file, line], code);
		}
	},

	async "errors: in handlers, timers, promises and effects"({ mount, root, equal, errors }) {
		await mount([
			`import { useEffect, useState } from "lilact";`,
			`export default function App() {`,
			`	const [on, setOn] = useState(false);`,
			`	useEffect(() => {`,
			`		if (on) nope();`,
			`	}, [on]);`,
			`	return <div>`,
			`		<a onClick={() => { nope(); }}/>`,
			`		<a onClick={() => nope()}/>`,
			`		<a onClick={() => setTimeout(() => { nope(); }, 0)}/>`,
			`		<a onClick={async () => {`,
			`			await null;`,
			`			nope();`,
			`		}}/>`,
			`		<a onClick={() => setOn(true)}/>`,
			`		<a onClick={() => [1].map(x =>`,
			`			x.y.z)}/>`,
			`	</div>;`,
			`}`].join("\n"));
		const lines = [];
		for (const element of root.querySelectorAll("a")) {
			for (const { file, line } of await errors(() => element.click())) lines.push([file, line]);
		}
		equal(lines, [8, 9, 10, 13, 5, 17].map(line => ["main.jsx", line]));
	},

	async "errors: while rendering, with the component stack"({ mount, equal, errors }) {
		const [error, ...rest] = await errors(() => mount(
			`function Leaf() {\n\tconst a = 1;\n\treturn <b>{a.b.c}</b>;\n}\nfunction Middle() { return <p><Leaf/></p>; }\nexport default () => <Middle/>;`));
		equal(rest, []);
		equal([error.file, error.line], ["main.jsx", 3]);
		equal(/in\s+Leaf\s+in\s+p\s+in\s+Middle/.test(error.text), true, "component stack in: " + error.text);
	},

	async "errors: what the runtime itself throws is reported at the element"({ mount, equal, errors }) {
		const [error] = await errors(() => mount(`export default () =>\n\t<div>\n\t\t<p {...{ "a b": 1 }}/>\n\t</div>;`));
		equal([error.file, error.line], ["main.jsx", 3]);
	},

	async "errors: code that is still running after a run that failed, or a newer one"({ mount, run, root, equal, errors }) {
		await mount(`export default () => <a onClick={() => {\n\n\tnope();\n}}/>;`);
		const click = async () => { const [e] = await errors(() => root.querySelector("a").click()); return [e.file, e.line, e.current]; };
		await errors(() => run(`import "lilact";\nimport A from "lilact";\nconst <;`));
		equal(await click(), ["main.jsx", 3, "nope();"]);
		run(`import A from "lilact";\n\n\n\n\nexport const other = 1;`);
		equal(await click(), ["main.jsx", 3, "nope();"]);
	},

	async "errors: values that are not errors"({ run, equal, errors }) {
		for (const value of [`"text"`, "null", "undefined", "Object.freeze({ message: 'frozen' })"]) {
			const [error] = await errors(() => run(`const a = 1;\nfunction f() {\n\tthrow ${value};\n}\nf();`));
			equal(error.file, "main.jsx", value);
			equal(error.line >= 2 && error.line <= 3, true, `line ${error.line} of ${value}`);
		}
		equal(run(`let r; const f = () => { throw "text"; }; try { f(); } catch (e) { r = e; } export { r };`).r, "text", "caught by the user's code");
	},

	async "errors: run() throws the location, counted from zero"({ run, equal }) {
		const thrown = code => { try { run(code); } catch (e) { return [e.fileName, e.lineNumber, e.message]; } };
		equal(thrown(`const a = 1;\nthrow new Error("x");`), ["main.jsx", 1, "x"]);
		equal(thrown(`const a = 1;\nconst b = <p>;`)?.slice(0, 2), ["main.jsx", 1]);
	},

	// The other fixes

	async "a. all the forms of export"({ run, equal }) {
		const names = code => Object.keys(run(code));
		equal(run(`export default (x) => x + 1`).default(1), 2);
		equal(run(`export default async function f() {}`).default.name, "f");
		equal(run(`export default "text"`).default, "text");
		equal(run(`export default <b/>`).default.entity, "b");
		equal(run(`export default function App() { return 1; }\nexport const x = App();`).x, 1);
		equal(run(`export default class A {}\nexport const x = new A().constructor.name;`).x, "A");
		equal(names(`export async function f() {} export function* g() {} export class C {}`), ["f", "g", "C"]);
		const { a, c, d, e, f } = run(`export const { a, b: { c, ...d } } = { a: 1, b: { c: 2, x: 3 } }, [e, , f = 5] = [4]`);
		equal([a, c, d, e, f], [1, 2, { x: 3 }, 4, 5]);
		equal(typeof run(`export * as all from "lilact"`).all.useState, "function");
	},

	async "b. setState with functions, and several times"({ mount, root, equal, settle }) {
		await mount(`import { Component } from "lilact";
			export default class App extends Component {
				state = { a: 0, b: 0 };
				componentDidUpdate(props, state) { globalThis.previous = state; }
				render() { globalThis.app = this; return <p>{this.state.a}{this.state.b}</p>; }
			}`);
		app.setState({ b: 5 });
		app.setState(s => ({ a: s.a + 1 }));
		app.setState(s => ({ a: s.a + 1 }));
		await settle();
		equal(root.textContent, "25");
		equal(previous, { a: 0, b: 0 });
	},

	async "c. another tag or component with the same key"({ mount, root, equal, settle }) {
		await mount(`${state}
			const X = () => { const [v] = useState("x"); return <b>{v}</b>; };
			const Y = () => { const [v] = useState("y"); return <b>{v}</b>; };
			export default function App() {
				const [on, setOn] = useState(true);
				globalThis.next = () => setOn(false);
				return <p>{on ? <i key="k">1</i> : <u key="k">2</u>}{on ? <X id="k"/> : <Y id="k"/>}</p>;
			}`);
		next();
		await settle();
		equal(root.innerHTML, "<p><u>2</u><b>y</b></p>");
	},

	async "d, q. attributes, classes and styles"({ mount, root, equal, settle }) {
		await mount(`${state}
			export default function App() {
				const [on, setOn] = useState(true);
				globalThis.next = () => setOn(false);
				return <p alt="" title={on ? "t" : undefined} lang={undefined} aria-hidden={false} className={on ? "btn" : "btn-primary"}
					style={{ "--x": "1px", color: on ? "red" : undefined }}/>;
			}`);
		const get = () => [...root.firstChild.attributes].map(x => `${x.name}=${x.value}`).sort();
		equal(get(), ["alt=", "aria-hidden=false", "class=btn", "style=--x: 1px; color: red;", "title=t"]);
		next();
		await settle();
		equal(get(), ["alt=", "aria-hidden=false", "class=btn-primary", "style=--x: 1px;"]);
	},

	async "f, n. components that return primitives, and their removal"({ mount, root, equal, settle }) {
		await mount(`${state}
			import { cloneElement } from "lilact";
			const A = () => "a", B = () => 1, C = () => ["c", <b/>, 2], D = () => <>d</>;
			export default function App() {
				const [on, setOn] = useState(true);
				globalThis.next = () => setOn(false);
				return <p>{on && <><A/><B/><C/><D/></>}{cloneElement(<i/>, {}, "e")}</p>;
			}`);
		equal(root.innerHTML, "<p>a1c<b></b>2d<i>e</i></p>");
		next();
		await settle();
		equal(root.innerHTML, "<p><i>e</i></p>");
	},

	async "g. a component that waits, or a fallback that crashes, does not render forever"({ mount, equal, settle, errors }) {
		await mount(`import { Suspense } from "lilact";
			globalThis.count = 0;
			const never = new Promise(() => {});
			const Wait = () => { count++; throw never; };
			export default () => <Suspense minDelay={5000}><Wait/></Suspense>;`);
		equal(count, 1);
		const list = await errors(() => mount(`import { ErrorBoundary } from "lilact";
			globalThis.count = 0;
			const Bad = () => { throw new Error("bad"); };
			const Fallback = () => { count++; throw new Error("fallback"); };
			export default () => <ErrorBoundary Fallback={Fallback}><Bad/></ErrorBoundary>;`, "b.jsx"));
		equal(count, 1);
		equal(list.map(x => x.line), [4]);
	},

	async "h, l. memo components reload and keep their own state"({ mount, run, root, equal, settle }) {
		const app = text => `${state}
			import { memo } from "lilact";
			const Inner = () => { const [n, setN] = useState(0); globalThis.next = () => setN(n + 1); return <b>${text}{n}</b>; };
			export default memo(function App() { return <Inner/>; });`;
		await mount(app("one"));
		next();
		await settle();
		equal(root.innerHTML, "<b>one1</b>");
		run(app("two"));
		await settle();
		equal(root.innerHTML, "<b>two1</b>");
	},

	async "i, o, p. sources that could not be transpiled"({ mount, run, root, equal }) {
		equal(run(`export const f = s => { return /[(<]/.test(s) };`).f("("), true);
		equal(run(`const mix = x => x; class A {} export class B extends mix(A) { f() { return 1; } }`, "صفحه تازه.jsx").B.name, "B");
		await mount(`const ui = { Box({ x }) { return x; } };\r\nexport default () => <p\r\n\ttitle="a"\r\n>\r\n\t<ui.Box {...{ x: <i/> }}/>\r\n</p>;`);
		equal(root.innerHTML, `<p title="a"><i></i></p>`);
	},

	async "o. errors in a file with a space and non-latin letters in its name"({ run, equal, errors }) {
		const [error] = await errors(() => run(`const a = 1;\nnope();`, "صفحه تازه.jsx"));
		equal([error.file, error.line], ["صفحه تازه.jsx", 2]);
	},

	async "k. hot reload with another outermost tag"({ mount, run, root, equal, settle }) {
		await mount(`export default () => <p>one</p>;`);
		run(`export default () => <><h1/><div>two</div></>;`);
		await settle();
		equal(root.innerHTML, "<h1></h1><div>two</div>");
	},

	async "m. a new root replaces the old one"({ mount, root, equal, settle }) {
		await mount(`${state}
			import { useEffect } from "lilact";
			globalThis.log = [];
			export default function App() {
				const [n, setN] = useState(0);
				globalThis.next = () => setN(n + 1);
				useEffect(() => () => log.push("cleanup"), []);
				return <p>old{n}</p>;
			}`);
		await mount(`export default () => <p>new</p>;`, "new.jsx");
		next();
		await settle();
		equal([root.innerHTML, log], ["<p>new</p>", ["cleanup"]]);
	},

	async "e, s. timers are not cancelled by the updates, and all their errors are reported"({ mount, Lilact, root, equal, errors }) {
		Lilact.grabTimers();
		globalThis.fired = 0;
		for (let i = 0; i < 300; i++) setTimeout(() => fired++, 1500);
		const list = await errors(() => {
			setTimeout(() => { throw new Error("one"); }, 0);
			setTimeout(() => { throw new Error("two"); }, 0);
		});
		equal(list.length, 2);
		await mount(`${state}
			import { useEffect } from "lilact";
			export default function App() {
				const [n, setN] = useState(0);
				useEffect(() => { if (n < 60) setN(n + 1); });
				return <p>{n}</p>;
			}`);
		await new Promise(resolve => setTimeout(resolve, 2500));
		equal([fired, root.textContent], [300, "60"]);
	},

	async "j. selectors and isValidElement"({ Lilact, root, equal, settle }) {
		Lilact.createRoot("#root").render(Lilact.createElement("b", {}));
		await settle();
		equal(root.innerHTML, "<b></b>");
		equal([5, "x", null, {}, Lilact.createElement("b", {})].map(x => Lilact.isValidElement(x)), [false, false, false, false, true]);
	},

	async "r. an error boundary lets Suspense wait"({ mount, root, equal }) {
		await mount(`import { Suspense, ErrorBoundary } from "lilact";
			const never = new Promise(() => {});
			const Wait = () => { throw never; };
			export default () => <Suspense minDelay={0} fallback={<i/>}><ErrorBoundary Fallback={() => <b/>}><Wait/></ErrorBoundary></Suspense>;`);
		equal(root.innerHTML, "<i></i>");
	},

	// The changes of behavior in 0.32

	async "0.32: shouldComponentUpdate gets the props first, and is not called for a new component"({ mount, root, equal, settle }) {
		await mount(`${state}
			import { Component } from "lilact";
			globalThis.log = [];
			class Item extends Component {
				state = { s: 0 };
				shouldComponentUpdate(props, state) { log.push([this.props.n, props.n, this.state.s, state.s]); return props.n !== 1 && state.s !== 1; }
				render() { globalThis.item = this; return <b>{this.props.n}{this.state.s}</b>; }
			}
			export default function App() { const [n, setN] = useState(0); globalThis.setN = setN; return <p><Item n={n}/></p>; }`);
		equal([root.textContent, log], ["00", []]);
		setN(1);
		await settle();
		equal([root.textContent, item.props.n], ["00", 1], "refused, but the props are set");
		setN(2);
		await settle();
		item.setState({ s: 1 });
		await settle();
		equal([root.textContent, item.state.s], ["20", 1], "refused, but the state is set");
		equal(log, [[0, 1, 0, 0], [1, 2, 0, 0], [2, 2, 0, 1]]);
		item.forceUpdate();
		await settle();
		equal([root.textContent, log.length], ["21", 3], "forceUpdate doesn't ask");
	},

	async "0.32: the order of the spread attributes counts"({ mount, root, equal }) {
		await mount(`const p = { title: "spread", lang: "en" };
			export default () => <p title="before" {...p} lang="after"><b title="1" {...p} title="2"/></p>;`);
		equal(root.innerHTML, `<p title="spread" lang="after"><b title="2" lang="en"></b></p>`);
	},

	async "0.32: a forwarded ref gets the element, and nothing else"({ mount, root, equal, settle }) {
		await mount(`${state}
			import { forwardRef, useRef, useEffect, useImperativeHandle, memo } from "lilact";
			const Field = forwardRef((props, ref) => <input {...props} ref={ref}/>);
			const Memo = memo(forwardRef((props, ref) => { globalThis.none = ref; return <i/>; }));
			const Handle = forwardRef(({ n }, ref) => { useImperativeHandle(ref, () => ({ n }), [n]); return <u/>; });
			const Plain = (props, ref) => { useImperativeHandle(ref, () => ({ plain: 1 })); return <s/>; };
			globalThis.calls = [];
			const callback = x => calls.push(x && x.n);
			export default function App() {
				const [n, setN] = useState(1);
				globalThis.next = () => setN(x => x + 1);
				const refs = globalThis.refs = [useRef(null), useRef(null), useRef(null)];
				useEffect(() => { globalThis.seen = [refs[0].current?.tagName, refs[1].current?.n]; });
				return <p>{n < 3 && <><Field ref={refs[0]} title="t"/><Handle n={n} ref={refs[1]}/><Handle n={n} ref={callback}/></>}<Memo/><Plain ref={refs[2]}/></p>;
			}`);
		equal([refs[0].current === root.querySelector("input"), none, seen, refs[2].current.plain], [true, null, ["INPUT", 1], 1]);
		next();
		await settle();
		equal([refs[1].current, calls], [{ n: 2 }, [1, null, 2]]);
		next();
		await settle();
		equal([refs[0].current, refs[1].current, calls], [null, null, [1, null, 2, null]]);
	},

	async "useImperativeHandle: in a component without forwardRef"({ mount, settle, equal }) {
		await mount(`import { useImperativeHandle, useLayoutEffect, useRef, useState } from "lilact";
			globalThis.log = [];
			const Own = ({ n }) => { const own = useRef(null); globalThis.own = own; useImperativeHandle(own, () => ({ n }), [n]); useLayoutEffect(() => { log.push(own.current.n); }); return <i/>; };
			const Call = ({ n }) => { useImperativeHandle(x => { log.push(x && "call" + x.n); }, () => ({ n }), [n]); return null; };
			const Prop = ({ ref, n }) => { useImperativeHandle(ref, () => ({ n }), [n]); return <u/>; };
			const Second = ({ n }, ref) => { useImperativeHandle(ref, () => ({ n }), [n]); return <u/>; };
			export default function App() {
				const [n, setN] = useState(1); globalThis.setN = setN;
				const refs = globalThis.refs = [useRef(null), useRef(null)];
				return <p>{n < 3 && <><Own n={n}/><Call n={n}/><Prop n={n} ref={refs[0]}/><Prop n={n} ref={globalThis.last ??= x => { globalThis.given = x; }}/><Second n={n} ref={refs[1]}/></>}</p>;
			}`);
		const seen = () => [own.current, refs[0].current?.n, given?.n, refs[1].current?.n];
		equal([seen(), log.splice(0)], [[{ n: 1 }, 1, 1, 1], [1, "call1"]]);
		setN(2); await settle();
		equal([seen(), log.splice(0).sort()], [[{ n: 2 }, 2, 2, 2], [2, "call2", null].sort()]);
		setN(3); await settle();
		equal([seen(), log], [[null, undefined, undefined, undefined], [null]], "removed");
	},

	async "0.32: only the type, the place and the key decide what is kept"({ mount, root, equal, settle }) {
		await mount(`${state}
			let count = 0;
			const Item = ({ id, name, path }) => { const [n] = useState(() => ++count); return <>{id}{name}{path}{n} </>; };
			export default function App() {
				const [x, setX] = useState("a");
				globalThis.setX = setX;
				return <p><Item id={x}/><Item name={x}/><Item path={x}/>{x === "a" && <Item id="first"/>}<Item id="last"/>{x !== "a" && [<Item id="list"/>]}</p>;
			}`);
		equal(root.textContent, "a1 a2 a3 first4 last5 ");
		setX("b");
		await settle();
		equal(root.textContent, "b1 b2 b3 last5 list6 ", "the empty places count too");
		setX("a");
		await settle();
		equal(root.textContent, "a1 a2 a3 first7 last5 ");
	},

	async "0.32: an element can be used in several places"({ mount, root, equal }) {
		await mount(`const label = <b>x</b>; export default () => <p>{label}{label}</p>;`);
		equal(root.innerHTML, "<p><b>x</b><b>x</b></p>");
	},

	async "0.32: a hot reload can move the components"({ mount, run, root, equal, settle }) {
		const app = before => `${state}
			const Item = ({ id }) => { const [n, setN] = useState(0); return <b onClick={() => setN(n + 1)}>{id}{n}</b>; };
			export default () => <p>${before}<Item id="a"/><Item id="b"/></p>;`;
		await mount(app(""));
		root.querySelectorAll("b")[1].click();
		await settle();
		run(app("<i/>new"));
		await settle();
		equal(root.innerHTML, "<p><i></i>new<b>a0</b><b>b1</b></p>");
	},

	async "0.32: lineHeight has no unit"({ mount, root, equal }) {
		await mount(`export default () => <p style={{ lineHeight: 1.5, width: 5 }}/>;`);
		equal(root.innerHTML, `<p style="line-height: 1.5; width: 5px;"></p>`);
	},

	async "0.32: strings of the attributes"({ mount, root, equal }) {
		await mount(String.raw`const Show = ({ text }) => JSON.stringify(text);
			export default () => <p title="a &lt;b&gt; &amp; 'c'"><Show text="\d+\n"/><Show text='a "b"
				c'/></p>`);
		equal([root.firstChild.title, root.textContent], ["a <b> & 'c'", String.raw`"\\d+\\n""a \"b\" c"`]);
	},

	async "0.32: onChange follows the typing"({ mount, root, equal, type, settle }) {
		await mount(`${state}
			globalThis.log = [];
			export default function App() {
				const [text, setText] = useState("");
				return <form onChange={e => log.push("form " + e.target.id)} onChangeCapture={e => log.push("capture")}>
					<input id="text" value={text} onChange={e => { log.push(e.type); setText(e.target.value); }}/>
					<input id="box" type="checkbox" onChange={() => log.push("box")}/>
					<select id="select" onChange={() => log.push("select")}><option>1</option><option>2</option></select>
					<b>{text}</b>
				</form>;
			}`);
		const get = () => log.splice(0);
		const text = document.getElementById("text");
		type(text, "a");
		equal([root.querySelector("b").textContent, get()], ["a", ["capture", "change", "form text"]]);
		text.dispatchEvent(new Event("change", { bubbles: true }));
		equal(get(), [], "when it loses the focus");
		document.getElementById("box").click();
		equal(get(), ["capture", "box", "form box"]);
		const select = document.getElementById("select");
		for (const name of ["input", "change"]) select.dispatchEvent(new Event(name, { bubbles: true }));
		equal(get(), ["capture", "select", "form select"]);
	},

	async "0.32: getDerivedStateFromProps"({ mount, root, equal, settle }) {
		await mount(`${state}
			import { Component } from "lilact";
			class Item extends Component {
				state = { own: 1, twice: 0 };
				static getDerivedStateFromProps(props, state) { return props.n < 0 ? null : { twice: props.n * 2 + state.own }; }
				render() { globalThis.item = this; return <b>{this.state.twice}</b>; }
			}
			export default function App() { const [n, setN] = useState(1); globalThis.setN = setN; return <p><Item n={n}/></p>; }`);
		const texts = [root.textContent];
		for (const action of [() => setN(5), () => item.setState({ own: 0 }), () => setN(-1)]) {
			action();
			await settle();
			texts.push(root.textContent);
		}
		equal(texts, ["3", "11", "10", "10"]);
	},

	async "0.32: svg names"({ mount, root, equal }) {
		await mount(`export default () => <svg viewBox="0 0 9 9"><path strokeWidth={2} fillOpacity=".5"/><use xlinkHref="#a"/>
			<foreignObject><p/></foreignObject></svg>;`);
		const [path, use, object] = root.firstChild.children;
		equal(path.outerHTML, `<path stroke-width="2" fill-opacity=".5"></path>`);
		equal([use.href.baseVal, root.firstChild.getAttribute("viewBox"), object.firstChild instanceof HTMLElement], ["#a", "0 0 9 9", true]);
	},

	async "0.32: an error boundary catches the errors of the effects"({ mount, root, equal, errors }) {
		const effect = name => `import { ${name}, ErrorBoundary } from "lilact";
			function Bad() {
				${name}(() => { throw new Error("bad"); }, []);
				return <p/>;
			}
			export default () => <ErrorBoundary Fallback={({ error }) => <b>{error.message}{error.lineNumber}</b>}><Bad/></ErrorBoundary>;`;
		for (const name of ["useEffect", "useLayoutEffect", "useInsertionEffect"]) {
			equal(await errors(() => mount(effect(name), name + ".jsx")), [], name);
			equal(root.innerHTML, "<b>bad2</b>", name);
		}
	},

	async "0.32: the effects of the children run first"({ mount, run, equal, settle }) {
		const hooks = "useEffect, useLayoutEffect";
		await mount(`${state} import { ${hooks} } from "lilact";
			globalThis.log = [];
			const Item = ({ id, children }) => {
				const [n, setN] = useState(0);
				if (id === "a") globalThis.next = () => setN(1);
				useEffect(() => { log.push(id + n); return () => log.push("-" + id + n); });
				useLayoutEffect(() => { log.push(id + n + " layout"); }, []);
				return <b>{children}</b>;
			};
			export default () => <Item id="a"><Item id="b"><Item id="c"/></Item><Item id="d"/></Item>;`);
		equal(log.splice(0), ["c0 layout", "b0 layout", "d0 layout", "a0 layout", "c0", "b0", "d0", "a0"]);
	},

	async "0.32: the effects of a waiting component run when it is drawn"({ mount, root, equal, settle }) {
		await mount(`import { Suspense, useEffect } from "lilact";
			globalThis.log = [];
			let done = false;
			const promise = new Promise(resolve => { globalThis.finish = () => { done = true; resolve(); }; });
			function Item() {
				useEffect(() => { log.push(document.querySelector("i") !== null); }, []);
				if (!done) throw promise;
				return <i/>;
			}
			export default () => <Suspense minDelay={5000}><Item/></Suspense>;`);
		equal(log, []);
		finish();
		await settle();
		equal([log, root.innerHTML], [[true], "<i></i>"]);
	},

	async "0.32: useParams"({ mount, root, equal, settle }) {
		location.hash = "#/users/7/posts/a%20b";
		await mount(`import { HashRouter, Routes, Route, useParams } from "lilact";
			const Show = () => JSON.stringify(useParams());
			const Rest = () => <u>{useParams()["*"]}</u>;
			export default () => <HashRouter><Show/><Routes>
				<Route path="/users/:id" element={<b><Show/></b>}/>
				<Route path="/users/:id/*"><Route path="/users/7/posts/:post" element={<i><Show/></i>}/></Route>
				<Route path="*" element={<Rest/>}/>
			</Routes></HashRouter>;`);
		equal(root.textContent, `{}{"id":"7","*":"posts/a b","post":"a b"}`);
		location.hash = "#/users/8";
		await settle();
		equal(root.innerHTML, `{}<b>{"id":"8"}</b>`);
		location.hash = "#/nothing.here/x";
		await settle();
		equal(root.innerHTML, `{}<u>nothing.here/x</u>`);
	},

	// Styles in a hot reload

	async "styles: a css file that is loaded again"({ Lilact, mount, run, files, root, equal }) {
		const color = () => getComputedStyle(root.firstChild).color;
		files["a.css"] = "p { color: rgb(1, 0, 0) } p.big { width: 50px }";
		await mount(`import "a.css"; export default () => <p className="big"/>;`);
		equal([color(), getComputedStyle(root.firstChild).width], ["rgb(1, 0, 0)", "50px"]);
		files["a.css"] = "p { color: rgb(2, 0, 0) }";
		Lilact.require("a.css", { forceReload: true });
		equal([color(), getComputedStyle(root.firstChild).width === "50px"], ["rgb(2, 0, 0)", false], "the removed rules are gone");
		run("p { color: rgb(1, 0, 0) }", "a.css");
		equal(color(), "rgb(1, 0, 0)", "back to the first one");
		run("", "a.css");
		equal(color(), "rgb(0, 0, 0)", "empty");
	},

	async "styles: injectGlobal of a module that runs again"({ mount, run, root, equal, errors, settle }) {
		const color = () => getComputedStyle(root.firstChild).color;
		const app = (n, rest = "") => `import { injectGlobal } from "@emotion/css";
			injectGlobal({ p: { color: "rgb(${n}, 0, 0)" } });
			export default () => <p/>; ${rest}`;
		await mount(app(1));
		for (const n of [2, 3, 1, 2]) {
			run(app(n));
			equal(color(), `rgb(${n}, 0, 0)`);
		}
		await errors(() => run(app(9, "nope();")));
		await errors(() => run(app(9).replace("<p/>", "<p>{nope}</p>")));
		await settle();
		equal(color(), "rgb(2, 0, 0)", "a failed run keeps the last good styles");
		run(`export default () => <p/>;`);
		equal(color(), "rgb(0, 0, 0)", "removed");
	},

	async "styles: imports that are removed and added again"({ mount, run, files, root, equal }) {
		const color = () => getComputedStyle(root.firstChild).color;
		const width = () => getComputedStyle(root.firstChild).width;
		files["a.css"] = "p { color: rgb(1, 0, 0) }";
		files["theme.jsx"] = `import { injectGlobal } from "@emotion/css"; import "b.css"; injectGlobal("p { color: rgb(2, 0, 0) }");`;
		files["b.css"] = "p { width: 50px }";
		const app = (...imports) => `${imports.map(x => `import "${x}";`).join("")} export default () => <p/>;`;
		await mount(app("a.css"));
		run(app("a.css", "theme.jsx"));
		equal([color(), width()], ["rgb(2, 0, 0)", "50px"], "both");
		run(app("a.css"));
		equal([color(), width() === "50px"], ["rgb(1, 0, 0)", false], "without the theme");
		run(app());
		equal(color(), "rgb(0, 0, 0)", "without any");
		run(app("theme.jsx"));
		equal([color(), width()], ["rgb(2, 0, 0)", "50px"], "the theme again");
		run(app("a.css"), "other.jsx");
		run(app("theme.jsx", "a.css"));
		run(app());
		equal(color(), "rgb(1, 0, 0)", "another module still imports it");
	},

	async "styles: default imports of the libraries"({ run, equal }) {
		equal(run(`import emotion from "@emotion/css"; import redux from "redux"; export const all = [emotion.css, redux.createStore].map(x => typeof x);`).all, ["function", "function"]);
	},

	async "styles: the order of the modules is kept, and the classes win"({ mount, run, files, root, equal }) {
		const color = () => getComputedStyle(root.firstChild).color;
		files["a.css"] = ".x { color: rgb(1, 0, 0); width: 10px }";
		files["b.css"] = ".x { color: rgb(2, 0, 0) }";
		await mount(`import "a.css"; import "b.css"; import { css, cx } from "@emotion/css";
			export default () => <p className={cx("x", css({ width: 20 }))}/>;`);
		run(".x { color: rgb(3, 0, 0); width: 30px }", "a.css");
		equal([color(), getComputedStyle(root.firstChild).width], ["rgb(2, 0, 0)", "20px"]);
	},

	async "styles: injectGlobal in components, effects and through Lilact"({ mount, run, root, equal, settle }) {
		const get = name => getComputedStyle(root.firstChild)[name];
		const app = n => `import { injectGlobal } from "@emotion/css"; import { useEffect, emotion } from "lilact";
			emotion.injectGlobal("p { height: ${n}px }");
			export default function App() {
				injectGlobal({ p: { width: ${n} } });
				useEffect(() => { injectGlobal({ p: { opacity: "0.${n}" } }); }, []);
				return <p/>;
			}`;
		await mount(app(1));
		equal([get("width"), get("height"), get("opacity")], ["1px", "1px", "0.1"]);
		run(app(2));
		await settle();
		equal([get("width"), get("height"), get("opacity")], ["2px", "2px", "0.2"], "the effect runs again");
		run(app(3).replace("[]", "[3]"));
		await settle();
		equal([get("width"), get("opacity")], ["3px", "0.3"], "the effect runs again");
		const count = document.querySelectorAll("style").length;
		for (let i = 0; i < 20; i++) run(app(1 + i % 3));
		await settle();
		equal([get("width"), document.querySelectorAll("style").length], ["2px", count], "nothing is left behind");
	},

	"transpiler: JSX after a reserved word"({ run, equal }) {
		const { default: list } = run(`const f = x => { switch(x) { case <a/>.entity: return "a"; default: return <i/>; } }; let n = 5;
			export default [typeof <b/>, f("a"), "entity" in <u/>, n<6, void <p/>];`);
		equal(list, ["object", "a", true, true, undefined]);
	},

	"transpiler: JSX on a line after a block"({ Lilact, run, equal }) {
		equal(["function A() { return 1; }\n<A/>", "class A {}\n\n<A x={1}>b</A>", "const A = () => { return 1; } // one\n<A/>", "if(1) { let x; }\n<><i/></>"].map(x => run(x, "x.tsx")?.entity?.name.replace(/\d/, "")), ["A", "A", "A", "Fragment"]);
		const same = ["const a = {}, b = 1;\nconst c = {}\n< b;", "const b = 2, a = `${1}\n<b>`;", "let x = {} <b"];
		equal(same.map(x => Lilact.transpileJSX(x, { appendSourcemap: false }).trim()), same);
	},

	async "errors: the syntax in a closed frame"({ equal }) {
		const code = await (await fetch(new URL(new URLSearchParams(location.search).get("lib") || "../dist/lilact.js", location.href))).text();
		const mistakes = [ // with the line of each
			["const a = 1;\nconst b = = 2;", 1], ["const = 1;\nconst b = 2;\n", 0], ["const a = <b>\n\t{1}\n</b>;\n\nlet a;\nconst c = 3;", 4],
			["const a = `\n${1}\n`;\n/*\n*/\nfor (const x of [1]) {\n\tlet y z;\n}\nexport default a;", 6], ["ran();\n}\nran();\n{", 1], ["import b from \"b\";\nfunction a() {\n\treturn 1 +;\n}\nran();", 2],
		];
		const frames = [true, false].map(is_closed => {
			const frame = Object.assign(document.createElement("iframe"), { srcdoc: `<!doctype html><script type="module">${code.replace(/<\/script/g, "<\\/script").replace(/^export\s*\{[^]*?\};?$/m, "")}
				let count = 0;
				globalThis.ran = () => count++;
				Lilact.debug = false;
				const found = ${JSON.stringify(mistakes).replace(/<\//g, "<\\/")}.map(([code], i) => { try { Lilact.run(code, i + ".jsx"); } catch(error) { return [/document|frame/.test(error.message), error.lineNumber]; } });
				parent.postMessage([found, count], "*");</script>` });
			if (is_closed) frame.setAttribute("sandbox", "allow-scripts");
			return frame;
		});
		for (const frame of frames) {
			const answer = new Promise(resolve => addEventListener("message", event => resolve(event.data), { once: true }));
			document.body.append(frame);
			equal(await answer, [mistakes.map(x => [false, x[1]]), 0]);
			frame.remove();
		}
	},

	async "transpiler: comments and regular expressions before JSX"({ run, equal }) {
		const { all, text, half } = run(`
			const a = 1;
			export const all = [
				( // it's a comment
					<b/>),
				a ? /* two */ /* comments */ <b/> : null,
				a && // one
					// <i>another</i>
					<b/>,
				(() => /* c */ <b/>)(),
				(() => { return ( /* c */ <b/> ) })(),
				/* c */ <b/>,
			].map(x => x.entity);
			// don't
			export const text = "it's".replace(/* the quote */ /'/g, // don't
				"-").replace(
				// don't
				/["']/, "");
			export const half = a /* not a regex */ / 2 / 1;
			;<p/>;`);
		equal([all, text, half], [["b", "b", "b", "b", "b", "b"], "it-s", 0.5]);
	},

	async "createElement: null, frozen and shared props"({ Lilact, root, settle, equal }) {
		const { createElement: h } = Lilact;
		const props = { className: "c" };
		const app = Lilact.createRoot(root);
		app.render(h("div", null, h("i", props, "a"), h("i", props, "b"), h("b", Object.freeze({ title: "t", style: Object.freeze({ width: 5 }) }), "c")));
		await settle();
		equal([root.innerHTML, Object.keys(props)],
			['<div><i class="c">a</i><i class="c">b</i><b title="t" style="width: 5px;">c</b></div>', ["className"]]);
	},

	async "createElement: children in the props"({ Lilact, mount, root, settle, equal }) {
		await mount(`import { cloneElement, createElement } from "lilact";
			const Box = props => <p {...props}/>;
			const Call = ({ children }) => <u>{children}</u>;
			export default () => <>
				<Box>a{null}<b>b</b></Box><Box children="c"/><Box children={["d", 1, <i key="k"/>]}/>
				<p {...{ children: "lost" }}>e</p>{createElement("p", { children: 0 })}{cloneElement(<p/>, { children: "f" })}
				<Call children={() => "g"}/><p children={undefined}/>
			</>;`);
		equal(root.innerHTML, "<p>a<b>b</b></p><p>c</p><p>d1<i></i></p><p>e</p><p>0</p><p>f</p><u>g</u><p></p>");
	},

	async "createElement: the passed children keep their state"({ mount, root, settle, equal }) {
		await mount(`import { useState } from "lilact";
			const Input = () => { const [id] = useState(() => Math.random()); globalThis.id = id; return <i/>; };
			const Box = props => <p {...props}/>;
			export default () => { const [n, setN] = useState(0); globalThis.setN = setN; return <Box>{n > 0 && <b/>}<Input/></Box>; };`);
		const { id } = globalThis;
		globalThis.setN(1);
		await settle();
		equal([root.innerHTML, globalThis.id === id], ["<p><b></b><i></i></p>", true]);
	},

	async "context: the new values pass the components that don't render"({ mount, root, settle, equal }) {
		await mount(`import { createContext, useContext, memo, useState, Component } from "lilact";
			const A = createContext("none"), B = createContext("none");
			globalThis.count = 0;
			const Leaf = () => <i>{useContext(A)}</i>;
			const Direct = memo(() => { globalThis.count++; return <b>{useContext(A)}{useContext(B)}</b>; });
			const Deep = memo(() => <div><p><Leaf/><Direct/></p></div>);
			class Never extends Component { shouldComponentUpdate() { return false; } render() { return <Leaf/>; } }
			export default function App() {
				const [a, setA] = useState(1); const [b, setB] = useState(1); const [, setC] = useState(1);
				Object.assign(globalThis, { setA, setB, setC });
				return <A.Provider value={a}><Deep/><Never/><B.Provider value={b}><Direct/></B.Provider></A.Provider>;
			}`);
		const text = () => [root.textContent, globalThis.count];
		equal(text(), ["11none111", 2]);
		globalThis.setC(2); await settle();
		equal(text(), ["11none111", 2], "nothing is changed");
		globalThis.setB(2); await settle();
		equal(text(), ["11none112", 3], "only the inner context is changed");
		globalThis.setA(5); await settle();
		equal(text(), ["55none552", 5], "the outer context is changed");
		globalThis.setA(null); await settle();
		equal(text(), ["none2", 7], "null is a value");
	},

	async "context: the components that are removed are forgotten"({ Lilact, mount, root, settle, equal, ok }) {
		await mount(`import { createContext, useContext, memo, useState } from "lilact";
			const C = createContext(); globalThis.C = C;
			const Leaf = memo(() => <i>{useContext(C)}</i>);
			const List = memo(() => { const [n, setN] = useState(3); globalThis.setN = setN; return Array.from({ length: n }, (_, i) => <Leaf key={i}/>); });
			export default function App() { const [v, setV] = useState("a"); globalThis.setV = setV; return <C.Provider value={v}><List/></C.Provider>; }`);
		const provider = [...Lilact.roots].flatMap(function find(c) { return c.entity === globalThis.C.Provider ? [c] : (c.outlet ?? []).flatMap(find); })[0];
		equal(provider.consumers.size, 3);
		globalThis.setN(1); await settle();
		globalThis.setV("b"); await settle();
		equal([provider.consumers.size, root.textContent], [1, "b"]);
	},

	async "errors: a boundary with only one of the two methods"({ mount, root, settle, equal }) {
		await mount(`import { Component, useEffect, Suspense } from "lilact";
			class Derived extends Component { state = { e: null }; static getDerivedStateFromError(e) { return { e }; } render() { return this.state.e ? <u>{this.state.e.message}</u> : this.props.children; } }
			class Catch extends Component { state = { e: null }; componentDidCatch(e) { this.setState({ e }); } render() { return this.state.e ? <s>{this.state.e.message}</s> : this.props.children; } }
			const Now = () => { throw new Error("now"); };
			const Later = () => { useEffect(() => { throw new Error("later"); }, []); return "drawn"; };
			export default () => <><Derived><Now/></Derived><Derived><Later/></Derived><Catch><Now/></Catch>rest</>;`);
		equal(root.innerHTML, "<u>now</u><u>later</u><s>now</s>rest");
	},

	async "errors: a boundary doesn't catch what is loading"({ mount, root, settle, equal }) {
		await mount(`import { Component, Suspense, lazy } from "lilact";
			class Derived extends Component { state = { e: null }; static getDerivedStateFromError(e) { return { e }; } render() { return this.state.e ? "error" : this.props.children; } }
			class Both extends Derived { componentDidCatch() {} }
			const Page = lazy(() => new Promise(done => setTimeout(() => done({ default: ({ children }) => <b>{children}</b> }), 20)));
			export default () => <Suspense minDelay={0} minShowTime={0} fallback="wait"><Derived><Page>1</Page></Derived><Both><Page>2</Page></Both></Suspense>;`);
		await new Promise(r => setTimeout(r, 100)); await settle();
		equal(root.innerHTML, "<b>1</b><b>2</b>");
	},

	async "pause: a component and its descendants wait, and the rest goes on"({ Lilact, mount, run, root, settle, equal }) {
		const app = (mark = "") => `import { useState, useEffect, createContext, useContext, memo } from "lilact";
			const C = createContext(0);
			const Deep = memo(() => { const [n, setN] = useState(0); globalThis.setDeep = setN; const c = useContext(C);
				useEffect(() => { globalThis.log.push(n); }, [n]); return <i>${mark}{n}/{c}</i>; });
			function Part({ n }) { const [own, setOwn] = useState(0); Object.assign(globalThis, { setOwn, part: this }); return <><b>{n}:{own}</b><div><p><Deep/></p></div></>; }
			export default function App() { const [n, setN] = useState(0); const [on, setOn] = useState(true); Object.assign(globalThis, { setApp: setN, setOn });
				return <C.Provider value={n}><u>{n}</u>{on && <Part n={n}/>}<s>{n}</s></C.Provider>; }`;
		globalThis.log = [];
		await mount(app());
		const text = () => root.textContent;
		const resume = Lilact.pauseUpdates(globalThis.part);
		const deep = root.querySelector("i");
		globalThis.setDeep(n => n + 1); await settle();
		globalThis.setDeep(n => n + 1); globalThis.setOwn(7); await settle();
		globalThis.setApp(3); await settle();
		run(app("*")); await settle();
		equal([text(), globalThis.log], ["30:00/03", [0]], "paused");
		resume(); await settle();
		equal([text(), globalThis.log, deep === root.querySelector("i")], ["33:7*2/33", [0, 2], true], "resumed");
		globalThis.setDeep(5); await settle();
		equal(text(), "33:7*5/33", "it works as before");
	},

	async "pause: by an element, nested, and removed while paused"({ Lilact, mount, root, settle, equal, ok }) {
		await mount(`import { useState } from "lilact";
			const A = ({ name, children }) => { const [n, setN] = useState(0); globalThis["set" + name] = setN; return <section id={name}><b>{n}</b>{children}</section>; };
			export default function App() { const [on, setOn] = useState(true); globalThis.setOn = setOn; return <>{on && <A name="X"><A name="Y"/></A>}<A name="Z"/></>; }`);
		const { pauseUpdates, resumeUpdates } = Lilact;
		const x = root.querySelector("#X"), y = root.querySelector("#Y");
		pauseUpdates(x); pauseUpdates({ current: y.firstChild.parentNode }); pauseUpdates(x);
		globalThis.setX(1); globalThis.setY(1); globalThis.setZ(1); await settle();
		equal(root.textContent, "001", "both paused");
		resumeUpdates(x); await settle();
		equal(root.textContent, "101", "the inner one is still paused");
		pauseUpdates(x); resumeUpdates(y); await settle();
		equal(root.textContent, "101", "the outer one holds it");
		resumeUpdates(x); await settle();
		equal(root.textContent, "111", "all resumed");
		const resume = pauseUpdates(x);
		globalThis.setY(2); globalThis.setOn(false); await settle();
		equal(root.textContent, "1", "removed");
		resume(); resumeUpdates(root.querySelector("#Z")); globalThis.setZ(4); await settle();
		equal(root.textContent, "4");
		let error; try { pauseUpdates(document.body); } catch (e) { error = e; }
		ok(error, "a wrong target is refused");
	},

	async "pause: a root, a portal, a field, and an error"({ Lilact, mount, root, settle, type, equal }) {
		const app = await mount(`import { useState, createPortal, ErrorBoundary } from "lilact";
			const Own = () => { const [n, setN] = useState(0); globalThis.setOwn = setN; return n; };
			const Field = () => { const [v, setV] = useState("a"); return <p><input value={v} onChange={e => setV(e.target.value)}/><b>{v}</b></p>; };
			const Bad = () => { const [n, setN] = useState(0); globalThis.setBad = setN; if (n) throw new Error("bad"); return "good"; };
			const Failed = ({ error }) => <u>{error.message}</u>;
			globalThis.outer = Object.assign(document.createElement("div"), {});
			export default ({ n = 0 }) => <section><s>{n}</s><Field/><ErrorBoundary Fallback={Failed}><Bad/></ErrorBoundary>{createPortal(<i><Own/></i>, globalThis.outer)}</section>;`);
		const state = () => [root.textContent, root.querySelector("input").value, globalThis.outer.textContent];
		const { entity } = [...Lilact.roots].at(-1).outlet[0];

		const resume = Lilact.pauseUpdates(root);
		type(root.querySelector("input"), "ab");
		type(root.querySelector("input"), "abc");
		globalThis.setOwn(1); globalThis.setBad(1);
		app.render(Lilact.createElement(entity, { n: 5 }));
		await settle();
		equal(state(), ["0agood", "abc", "0"], "paused");
		resume();
		await settle();
		equal(state(), ["5abcbad", "abc", "1"], "resumed");
		type(root.querySelector("input"), "x");
		await settle();
		equal(state(), ["5xbad", "x", "1"], "it works as before");

		Lilact.pauseUpdates(root);
		app.unmount();
		await settle();
		equal(root.innerHTML, "", "unmounted while paused");
	},

	async "pause: a component without an element of its own gets another one"({ Lilact, mount, root, settle, equal }) {
		await mount(`import { useState, forwardRef, Component } from "lilact";
			class Part extends Component { state = { n: 0 }; render() { const { n } = this.state; return n === 0 ? <b>0</b> : n === 1 ? [<i key="i">1</i>, "text"] : null; } }
			export default () => <p>before<Part ref={x => { globalThis.part = x; }}/>after</p>;`);
		for (const [n, html] of [[1, "<p>before<i>1</i>textafter</p>"], [2, "<p>beforeafter</p>"], [0, "<p>before<b>0</b>after</p>"]]) {
			const last = root.innerHTML;
			const resume = Lilact.pauseUpdates(part);
			part.setState({ n }); await settle();
			equal(root.innerHTML, last, "paused");
			resume(); await settle();
			equal(root.innerHTML, html);
		}
	},

	async "pause: the timers are paused separately"({ Lilact, mount, root, settle, equal, ok }) {
		await mount(`import { useState, useEffect } from "lilact";
			const Clock = () => { const [n, setN] = useState(0); useEffect(() => { const t = Lilact.setInterval(() => setN(n => n + 1), 5); return () => Lilact.clearInterval(t); }, []); return <i>{n}</i>; };
			export default () => <><Clock/><Clock/></>;`);
		const wait = () => new Promise(r => setTimeout(r, 60));
		const [a, b] = root.querySelectorAll("i");
		const read = () => [Number(a.textContent), Number(b.textContent)];
		const resume = Lilact.pauseUpdates(a);
		const [a1, b1] = read();
		await wait();
		const [a2, b2] = read();
		ok(a1 === a2 && b2 > b1, "only one is paused");
		Lilact.pauseTimers();
		await settle();
		resume();
		const [a3, b3] = read();
		ok(a3 > a2 && Math.abs(a3 - b3) <= 1, "it has the latest state");
		await wait();
		equal(read(), [a3, b3], "the timers are still paused");
		Lilact.resumeTimers();
	},

	async "render: different components with the same name don't share their state"({ mount, root, settle, equal }) {
		await mount(`import { useState, useEffect, memo } from "lilact";
			globalThis.log = [];
			const make = (text, more) => function Same() { const [state] = useState(text); if (more) useState(0); useEffect(() => { globalThis.log.push("+" + text); return () => globalThis.log.push("-" + text); }, []); return state; };
			const A = make("a"), B = make("b", true), C = memo(make("c"));
			export default () => { const [n, setN] = useState(0); globalThis.setN = setN; const X = [A, B, C][n]; return <p><X/><X key="k"/></p>; };`);
		const texts = [root.textContent];
		for (const n of [1, 2, 0]) { globalThis.setN(n); await settle(); texts.push(root.textContent); }
		equal(texts, ["aa", "bb", "cc", "aa"]);
		equal(globalThis.log.join(""), "+a+a-a-a+b+b-b-b+c+c-c-c+a+a");
	},

	async "errors: the components of Lilact have their names in the component stack"({ Lilact, mount, equal }) {
		await mount(`import { createStore } from "redux"; import { Component, Provider, HashRouter, Routes, Route, SwitchTransition, CSSTransition } from "lilact";
			class Catch extends Component { componentDidCatch(e, info) { globalThis.stack = info.componentStackLog; } render() { return this.props.children; } }
			const Bad = () => { throw new Error("x"); };
			const store = createStore(() => ({}));
			export default () => <Catch><Provider store={store}><HashRouter><Routes><Route path="*" element={<Bad/>}/></Routes></HashRouter></Provider></Catch>;`);
		const names = globalThis.stack.split("\n").map(x => x.trim().slice(2).trim());
		equal(["Provider", "HashRouter", "Routes"].filter(x => !names.includes(x)), []);
		equal(["Spinner", "SplitPane", "DragHandle", "NavLink", "Suspense", "Transition"].map(x => Lilact[x].displayName ?? null), ["Spinner", "SplitPane", "DragHandle", "NavLink", "Suspense", "Transition"]);
	},

	async "debug: the switch"({ Lilact, run, errors, equal }) {
		equal(window.initialDebug, /[?&]debug|development/.test(new URLSearchParams(location.search).get("lib")), "at the beginning");
		const { PropTypes } = Lilact;
		const warnings = [];
		const { warn, error } = console;
		console.warn = console.error = (...args) => warnings.push(args.join(" "));
		const check = () => PropTypes.checkPropTypes({ n: PropTypes.number }, { n: "x" + warnings.length }, "prop", "Box");
		const fail = () => errors(async () => { window.dispatchEvent(new ErrorEvent("error", { error: new Error("late") })); });
		try {
			Lilact.debug = false;
			check();
			equal([warnings.length, (await fail()).length], [0, 0], "off");
			Lilact.debug = true;
			check();
			equal([warnings.length > 0, (await fail()).length], [true, 1], "on");
		} finally {
			Object.assign(console, { warn, error });
		}
	},

	async "typescript: the types are removed and the module runs"({ mount, run, files, root, equal }) {
		files["user.ts"] = `export interface User { id: number; name: string }
			export type Role = "admin" | "guest";
			export enum Level { Low, High = 5, Top, Name = "n" }
			export const make = <T extends User>(x: Partial<T>): T => ({ id: 1, name: "a", ...x }) as T;
			export abstract class Store<T> { protected items: T[] = []; declare hidden: string; constructor(private readonly max = 2, public title?: string) {} abstract size(): number; add(x: T): this { if (this.items.length < this.max) this.items.push(x); return this; } }`;
		await mount(`import { useState, type FC } from "lilact";
			import type { Role } from "./user.ts";
			import { User, make, Level, Store } from "./user.ts";
			class Users extends Store<User> { size(): number { return this.items!.length; } }
			const store = new Users(1, "t").add(make<User>({ name: "b" })).add(make({}));
			const Row: FC<{ user: User; role?: Role }> = ({ user, role = "guest" }) => <li>{user.name}:{role as string}</li>;
			export default function App<T,>(props: { x?: T }) {
				const [n] = useState<number | null>(null);
				return <ul title={store.title}><Row user={store["items"][0]!}/>{n satisfies any}{[Level.Low, Level.High, Level.Top, Level.Name, Level[5], store.size()].join()}</ul>;
			}`, "main.tsx");
		equal(root.innerHTML, '<ul title="t"><li>b:guest</li>0,5,6,n,High,1</ul>');
	},

	"the code only sees the globals of the page, not the names inside of the library"({ run, equal }) {
		const letters = [..."abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ_$"];
		const names = [...letters, ...letters.flatMap(a => letters.map(b => a + b)), "useState", "options", "path", "core"].filter(x => !/^(as|do|if|in|of)$/.test(x) && !(x in globalThis));
		equal(run(`[${names.map(x => `typeof ${x} === "undefined" ? "" : "${x}"`)}].join("")`), "");
		equal(run("typeof module + typeof this"), "objectundefined");
	},

	async "typescript: the errors are on the right lines"({ run, errors, equal }) {
		const code = "type A = {\n  a: string;\n};\nconst x: A = {\n  a: 1 as any,\n};\n";
		const lines = async (text) => (await errors(() => run(code + text, "e.tsx"))).map(x => [x.file, x.line]);
		equal(await lines("nope();"), [["e.tsx", 7]], "runtime");
		equal(await lines("const y: = 5;"), [["e.tsx", 7]], "types");
		equal(await lines("\nconst z = <p><b></p>;"), [["e.tsx", 8]], "jsx");
	},

	async "typescript: checkTypes"({ Lilact, run, files, equal }) {
		const list = path => Lilact.checkTypes(path).map(x => [x.lineNumber, x.columnNumber, x.message]);
		files["lib.ts"] = "export type T = { a: number }; export const f = (t: T) => t.a;";
		files["types.ts"] = "export type Only = 'x' | 'y';";
		files["old.jsx"] = "export const g = () => 1;";
		run(`import { f } from "./lib.ts"; import type { Only } from "./types.ts"; import { useState } from "lilact"; import { g } from "./old.jsx";
			const [n, setN] = [0, (x: number) => {}];
			f({ a: "1" });
			const only: Only = "z";
			// @ts-ignore
			const skipped: number = "";
			g(1, 2);
			const Box = ({ size }: { size: number }) => <p>{size}</p>;
			const el = <Box sise={1}/>;
			export const late = () => { nope(); };`, "main.tsx");
		equal(list("main.tsx"), [
			[2, 10, "Type '\"1\"' is not assignable to type 'number'."],
			[3, 22, "Type '\"z\"' is not assignable to type 'Only'."],
			[8, 19, "Property 'sise' does not exist on type '{ size: number; }'. Did you mean 'size'?"],
			[9, 31, "Cannot find name 'nope'."],
		]);
		run(`// @ts-nocheck\nconst a: number = "";`, "main.tsx");
		equal(list("main.tsx"), []);
	},

	async "typescript: the debug switch and typeErrorHandler"({ Lilact, run, settle, equal }) {
		const reports = [];
		const dialogs = () => [...document.querySelectorAll("dialog")].filter(x => x.textContent.includes("ype error"));
		const { typeErrorHandler } = Lilact;
		const { error } = console;
		console.error = () => {};
		try {
			Lilact.typeErrorHandler = errors => { reports.push(errors.length); typeErrorHandler(errors); };
			Lilact.debug = false;
			run("const a: number = '';", "a.ts"); await settle();
			equal([reports, dialogs().length], [[], 0], "off");
			Lilact.debug = true;
			run("const a: number = '';", "a.ts"); await settle();
			run("const a: number = ''; //", "a.ts"); await settle();
			equal([reports, dialogs().length], [[1], 1], "on");
			run("const a: number = 1;", "a.ts"); await settle();
			equal([reports, dialogs().length], [[1, 0], 0], "fixed");
		} finally { console.error = error; }
	},

	async "router: going back, replacing, and a base name that is the beginning of another one"({ mount, root, settle, equal }) {
		location.hash = "#/app/one";
		const app = await mount(`import { HashRouter, Link, useLocation, useNavigate } from "lilact";
			const Page = () => { globalThis.go = useNavigate(); const { pathname, search, hash, state } = useLocation(); return <b>{pathname}{search}{hash}{state?.from}</b>; };
			export default () => <HashRouter basename="/app"><Page/><Link to="/two?a=1#part" state={{ from: "link" }}>two</Link></HashRouter>;`);
		const page = () => root.querySelector("b").textContent;
		root.querySelector("a").click(); await settle();
		equal(page(), "/two?a=1#partlink");
		go("/three", { replace: true }); await settle();
		equal(page(), "/three");
		await go(-1); for (let i = 0; i < 100 && page() !== "/one"; i++) await new Promise(resolve => setTimeout(resolve, 10));
		equal(page(), "/one");
		location.hash = "#/application"; await new Promise(resolve => setTimeout(resolve, 50)); await settle();
		equal(page(), "/application");
		app.unmount(); await settle();
		history.replaceState(null, "", location.pathname + location.search);
	},

	// It was compared with React Router 8
	async "router: routes in each other, with relative links"({ mount, root, settle, equal }) {
		location.hash = "#/";
		const app = await mount(`import { HashRouter, Routes, Route, Outlet, Link, NavLink, useNavigate, useParams, useState } from "lilact";
			const Part = ({ name }) => { globalThis.go = useNavigate(); const params = useParams(); return <>{name}{Object.keys(params).length ? JSON.stringify(params) : ""}[<Outlet/>]</>; };
			const Users = () => { const [n, setN] = useState(0); return <main><button onClick={() => setN(n + 1)}>{n}</button><NavLink to="7">7</NavLink><Link to="..">up</Link><Link to="../x?a=1#b">x</Link><Outlet/></main>; };
			export default () => <HashRouter><Routes>
				<Route path="/" element={<Part name="root"/>}>
					<Route index element="home"/>
					<Route path="users" element={<Users/>}>
						<Route index element="list"/>
						<Route path=":id" element={<Part name="user"/>}><Route path="posts/:post" element={<Part name="post"/>}/></Route>
					</Route>
					<Route path="files/*" element={<Part name="files"/>}/>
					<Route path="bare"><Route path="in" element="in"/></Route>
					<Route element={<Part name="around"/>}><Route path="one" element="1"/><><Route path="/two" element="2"/></></Route>
					<Route path="*" element="nothing"/>
				</Route>
			</Routes></HashRouter>;`);
		const visit = async to => { await go(to); await settle(); return [location.hash, root.textContent]; };

		for (const [to, text] of [
			["/", "root[home]"], ["/bare/in", "root[in]"], ["/bare", "root[]"], ["/one", "root[around[1]]"], ["/two", "root[around[2]]"], ["/else/where", 'root{"*":"else/where"}[nothing]'],
			["/files", 'root{"*":""}[files{"*":""}[]]'], ["/files/a/b%20c", 'root{"*":"a/b c"}[files{"*":"a/b c"}[]]'], ["/files/%", 'root{"*":"%"}[files{"*":"%"}[]]'], ["/users", "root[07upxlist]"],
		]) equal(await visit(to), [`#${to}`, text]);

		equal([...root.querySelectorAll("a")].map(x => x.getAttribute("href")), ["#/users/7", "#/", "#/x?a=1#b"]);

		// the part that remains keeps its state, and the paths continue from the innermost route
		root.querySelector("button").click(); await settle();
		equal(await visit("/users/7"), ["#/users/7", 'root{"id":"7"}[17upxuser{"id":"7"}[]]']);
		equal(root.querySelector("a.active").textContent, "7");
		equal(await visit("posts/5"), ["#/users/7/posts/5", 'root{"id":"7","post":"5"}[17upxuser{"id":"7","post":"5"}[post{"id":"7","post":"5"}[]]]']);
		equal((await visit(".."))[0], "#/users/7");
		equal((await visit("../8"))[0], "#/users/8");
		equal((await visit({ pathname: "..", search: "?q=1" }))[0], "#/users?q=1");

		app.unmount(); await settle();
		history.replaceState(null, "", location.pathname + location.search);
	},

	async "redux: useDispatch and combineReducers"({ Lilact, mount, root, settle, equal }) {
		const count = (state = 0, { type }) => type === "add" ? state + 1 : state, name = (state = "a") => state;
		const both = Lilact.combineReducers({ count, name });
		const first = both(undefined, {});
		equal([first, both(first, {}) === first, both(first, { type: "add" })], [{ count: 0, name: "a" }, true, { count: 1, name: "a" }]);
		let message; try { Lilact.combineReducers({ a: 5 }); } catch (e) { message = e.message; }
		equal(message.includes('"a"'), true);

		globalThis.store = Lilact.redux.legacy_createStore(both);
		await mount(`import { Provider, useDispatch, useSelector } from "lilact";
			const Button = () => { const send = useDispatch(); return <button onClick={() => send({ type: "add" })}>{useSelector(x => x.count)}</button>; };
			export default () => <Provider store={store}><Button/></Provider>;`);
		root.querySelector("button").click(); await settle();
		equal(root.textContent, "1");
	},

	async "errors: what can't be drawn is described"({ mount, ok, errors }) {
		for (const [value, message] of [["{ a: 1, b: 2 }", "an object with these members: a, b"], ["{}", "an object with these members: none"], ["new Date(0)", "a Date"], ["Object.create(null)", "an object with these members: none"]]) {
			const [error] = await errors(() => mount(`export default () => <p>{${value}}</p>;`));
			ok(error.text.includes(`Only elements, texts and lists of them can be drawn, but this is ${message}.`), error.text);
		}
	},

	async "helpers: the component under the pointer"({ Lilact, mount, root, equal }) {
		await mount(`export default () => <p style={{ position: "fixed", inset: 0, margin: 0, zIndex: 99 }}>a</p>;`);
		const found = Lilact.getComponentUnderPointer();
		await new Promise(resolve => setTimeout(resolve, 100));
		document.body.lastElementChild.dispatchEvent(new MouseEvent("click", { bubbles: true, clientX: 9, clientY: 9 }));
		equal(Lilact.findDOMNode(await found) === root.querySelector("p"), true);
	},

	"helpers: toBool, isError, isAsync and addWrappedEventListener"({ Lilact, equal }) {
		equal([true, "true", " TRUE ", "false", "a", "", 0, 2, null, {}].map(Lilact.toBool), [true, true, true, false, true, false, false, true, false, true]);
		equal([new TypeError("a"), {}, "a"].map(Lilact.isError), [true, false, false]);
		equal([async () => {}, () => {}, null].map(x => Boolean(Lilact.isAsync(x))), [true, false, false]);
		const target = new EventTarget, types = [];
		const stop = Lilact.addWrappedEventListener(target, "ping", event => { types.push(event.type, event.nativeEvent instanceof Event); });
		target.dispatchEvent(new Event("ping")); stop(); target.dispatchEvent(new Event("ping"));
		equal(types, ["ping", true]);
	},

	"transpiler: the preprocessor"({ Lilact, equal }) {
		const compile = code => Lilact.transpileJSX(code, {}).split("//# source")[0].replace(/\s+/g, " ").trim();
		equal(compile("ʔconst size = 3;\nconst a = ʔsize * 2ʔ;\nʔif (size > 5) {\nlet big;\nʔ}\nlet b = <p>{ʔsizeʔ}</p>;"), 'const a = 6; let b = createComponent( "p", { }, 3 );');
		equal(compile("ʔfor (let i = 0; i < 3; i++) {\na.push(1);\nʔ}"), "a.push(1); a.push(1); a.push(1);");
	},

	"api: createRef, StrictMode and the errors of wrong uses"({ Lilact, equal }) {
		equal(Lilact.createRef(), { current: null });
		const message = f => { try { f(); } catch (e) { return e.message; } };
		equal([
			message(() => Lilact.cloneElement("text")),
			message(() => Lilact.use(5)),
			message(() => Lilact.Children.only([1, 2])),
			message(() => Lilact.createElement(null)),
		], ["Only an element can be cloned.", "use only accepts a promise or a context.", "Expected exactly one child, but received more than one.", "An element can't be of the type null. Its component may not be exported, or be imported by a wrong name."]);
	},

	async "api: a Consumer needs a function"({ mount, errors, ok }) {
		const [error] = await errors(() => mount(`import { createContext } from "lilact"; const A = createContext(1);
			export default () => <A.Consumer>text</A.Consumer>;`));
		ok(error.text.includes("should be a function"), error.text);
	},

	async "api: use keeps the state of the component, also in a memoized one"({ mount, root, settle, equal, errors }) {
		await mount(`import { use, useState, memo, Suspense } from "lilact";
			const Late = () => { const [n, setN] = useState(0); const [request, setRequest] = useState(null);
				globalThis.load = value => setRequest(new Promise(resolve => setTimeout(resolve, 150, value)));
				return <button onClick={() => setN(n + 1)}>{n}{request && use(request)}</button>; };
			const Middle = memo(() => <p><Late/></p>);
			export default () => <Suspense fallback="wait"><Middle/></Suspense>;`);
		root.querySelector("button").click(); await settle();
		load("a"); await settle();
		equal(root.textContent, "1", "waiting");
		await new Promise(resolve => setTimeout(resolve, 200));
		equal(root.textContent, "1a", "loaded");
		load("b"); await new Promise(resolve => setTimeout(resolve, 300));
		equal(root.textContent, "1b", "loaded again");
	},

	async "api: useSyncExternalStore in a hot reload, a pause, and with a failing snapshot"({ Lilact, mount, run, root, settle, equal, errors }) {
		const listeners = new Set;
		globalThis.store = { value: 1, subscribe(f) { listeners.add(f); return () => listeners.delete(f); }, set(x) { this.value = x; listeners.forEach(f => f()); } };
		const code = mark => `import { useSyncExternalStore } from "lilact";
			export default () => <p>${mark}{useSyncExternalStore(store.subscribe, () => { if (store.value === "bad") throw new Error("no value"); return store.value; })}</p>;`;
		const app = await mount(code("a"));
		run(code("b")); await settle();
		equal([root.textContent, listeners.size], ["b1", 1], "reload");
		const resume = Lilact.pauseUpdates(root.firstChild);
		store.set(2); await settle();
		equal(root.textContent, "b1", "paused");
		resume(); await settle();
		equal(root.textContent, "b2", "resumed");
		equal((await errors(() => store.set("bad"))).length, 1, "error");
		store.set(3); await settle();
		equal(root.textContent, "b3", "after the error");
		app.unmount(); await settle();
		equal(listeners.size, 0, "unmounted");
	},

	async "state: the same value is only rendered again after a crash"({ mount, root, settle, equal, errors }) {
		globalThis.renders = 0;
		globalThis.fail = true;
		await mount(`import { useState } from "lilact";
			const Part = ({ on }) => { if (on && fail) throw new Error("no"); return on ? "on" : "off"; };
			export default () => { const [on, setOn] = useState(false); renders++; return <button onClick={() => setOn(true)}><Part on={on}/></button>; };`);
		equal((await errors(() => root.firstChild.click())).length, 1, "crash");
		equal(root.textContent, "off");
		fail = false;
		root.firstChild.click(); await settle();
		equal(root.textContent, "on", "again");
		const before = renders;
		root.firstChild.click(); await settle();
		equal(renders, before, "the same");
	},

	async "forms: an address or a function in the action"({ mount, root, equal }) {
		await mount(`export default () => <><form action="/save" method="post"/><form action={() => {}}/></>;`);
		equal([...root.children].map(x => x.getAttribute("action")), ["/save", null]);
	},

	async "memo: a comparison function, also after a hot reload"({ mount, run, root, settle, equal }) {
		const code = compare => `import { memo, useState } from "lilact";
			const Row = memo(({ a, b }) => <b>{a}{b}</b>, (x, y) => ${compare});
			export default () => { const [n, setN] = useState(0); return <p onClick={() => setN(n + 1)}><Row a={n} b="-"/></p>; };`;
		await mount(code("true"));
		root.firstChild.click(); await settle();
		equal(root.textContent, "0-");
		run(code("x.a === y.a")); await settle();
		root.firstChild.click(); await settle();
		equal(root.textContent, "2-");
	},

	async "refs: they are only set when they change, and are cleared"({ mount, root, settle, equal }) {
		globalThis.calls = [];
		globalThis.shared = { current: null };
		await mount(`import { useState, useCallback } from "lilact";
			export default () => { const [n, setN] = useState(0); globalThis.setN = setN;
				const same = useCallback(x => { calls.push(x ? "same" : "same null"); }, []);
				const cleaned = useCallback(x => { calls.push("on"); return () => { calls.push("off"); }; }, [n > 1]);
				return <div><i ref={same}/><b ref={cleaned}/><u ref={n < 1 ? shared : undefined}/></div>; };`);
		equal([calls, shared.current?.tagName], [["same", "on"], "U"]);
		setN(1); await settle();
		equal([calls.length, shared.current], [2, null], "removed");
		setN(2); await settle();
		equal(calls.slice(2), ["off", "on"], "changed");
	},

	async "events: all the names of React"({ Lilact, root, settle, equal }) {
		const names = ("onAbort onAnimationEnd onAnimationIteration onAnimationStart onAuxClick onBeforeInput onBeforeToggle onBlur onCanPlay onCanPlayThrough onCancel onClick onClose " +
			"onCompositionEnd onCompositionStart onCompositionUpdate onContextMenu onCopy onCut onDoubleClick onDrag onDragEnd onDragEnter onDragLeave onDragOver onDragStart onDrop onDurationChange " +
			"onEmptied onEncrypted onEnded onError onFocus onGotPointerCapture onInput onInvalid onKeyDown onKeyPress onKeyUp onLoad onLoadStart onLoadedData onLoadedMetadata onLostPointerCapture onMouseDown " +
			"onMouseEnter onMouseLeave onMouseMove onMouseOut onMouseOver onMouseUp onPaste onPause onPlay onPlaying onPointerCancel onPointerDown onPointerEnter onPointerLeave onPointerMove onPointerOut " +
			"onPointerOver onPointerUp onProgress onRateChange onReset onResize onScroll onScrollEnd onSeeked onSeeking onSelect onStalled onSubmit onSuspend onTimeUpdate onToggle onTouchCancel onTouchEnd " +
			"onTouchMove onTouchStart onTransitionCancel onTransitionEnd onTransitionRun onTransitionStart onVolumeChange onWaiting onWheel").split(" ");
		const calls = [];
		const app = Lilact.createRoot(root);
		const props = Object.fromEntries(names.flatMap(x => [x, `${x}Capture`]).map(x => [x, () => calls.push(x)]));
		app.render(Lilact.createElement("div", { ...props, somethingElse: () => {}, onUnknown: () => {} })); await settle();
		equal(root.innerHTML, "<div></div>", "attributes");
		for (const name of names) root.firstChild.dispatchEvent(new Event({ onDoubleClick: "dblclick", onFocus: "focusin", onBlur: "focusout" }[name] ?? name.slice(2).toLowerCase()));
		equal(names.flatMap(x => [x, `${x}Capture`]).filter(x => calls.filter(y => y === x).length !== 1), [], "missing");
		app.render(Lilact.createElement("div", {})); await settle();
		calls.length = 0;
		for (const name of names) root.firstChild.dispatchEvent(new Event(name.slice(2).toLowerCase()));
		equal(calls, [], "removed");
	},

	async "hooks: useRef begins with undefined, and useDebugValue logs only if the debug switch is on"({ Lilact, run, mount, equal }) {
		await mount(`import { useRef } from "lilact"; export default () => { globalThis.refs = [useRef().current, useRef(undefined).current, useRef(0).current]; return null; };`);
		equal([refs[0] === undefined, refs[1] === undefined, refs[2]], [true, true, 0]);
		const { log } = console;
		const logs = [];
		console.log = x => logs.push(x);
		try {
			for (const on of [false, true]) { Lilact.debug = on; await mount(`import { useDebugValue } from "lilact"; export default () => { useDebugValue(5, x => "value " + x); return null; };`); }
		} finally { console.log = log; }
		equal([...new Set(logs)], ["value 5"]);
		Lilact.debug = false;
	},

	async "hooks: useId, useTransition and useActionState"({ mount, root, settle, equal }) {
		await mount(`import { useId, useTransition, useActionState } from "lilact";
			const later = value => new Promise(resolve => setTimeout(resolve, 200, value));
			const Field = () => { const id = useId(); const [isPending, start] = useTransition();
				return <><label htmlFor={id}/><input id={id} name="a" defaultValue="x"/><button type="button" onClick={() => start(() => later())}>{String(isPending)}</button></>; };
			export default () => { const [state, submit, isPending] = useActionState(async (previous, data) => later(previous + data.get("a")), "s");
				return <form action={submit}><Field/><Field/><p>{state}{isPending && "..."}</p></form>; };`);
		const ids = [...root.querySelectorAll("input")].map(x => x.id);
		equal([ids[0] !== ids[1], [...root.querySelectorAll("label")].map(x => x.htmlFor)], [true, ids]);
		const button = root.querySelector("button");
		button.click(); await settle();
		equal(button.textContent, "true", "pending");
		await new Promise(resolve => setTimeout(resolve, 300));
		equal([button.textContent, root.querySelector("input").id], ["false", ids[0]], "done");
		root.firstChild.requestSubmit(); await new Promise(resolve => setTimeout(resolve, 15));
		equal(root.querySelector("p").textContent, "s...", "submitting");
		await new Promise(resolve => setTimeout(resolve, 300));
		equal(root.querySelector("p").textContent, "sx", "submitted");
	},

	async "hooks: useLocalStorage"({ mount, root, settle, equal }) {
		localStorage.clear();
		const code = `import { useLocalStorage } from "lilact";
			export default ({ name = "a" }) => { const [n, setN] = useLocalStorage(["test", name], () => 5); globalThis.setN = setN; return <p>{n}</p>; };`;
		const app = await mount(code);
		setN(6); setN(n => n + 1); await settle();
		equal([root.textContent, localStorage["test:a"]], ["7", "7"]);
		app.unmount(); await settle();
		const next = await mount(code);
		equal(root.textContent, "7", "again");
		const { default: App } = Lilact.run(code, "main.jsx");
		next.render(Lilact.createElement(App, { name: "b" })); await settle();
		equal(root.textContent, "5", "another key");
		setN(8); await settle();
		equal([localStorage["test:a"], localStorage["test:b"]], ["7", "8"], "each has its own value");
		localStorage.clear();
	},

	async "redux: useSelector follows its selector, the store, and the unmounted components"({ mount, root, settle, equal }) {
		await mount(`import { redux, Provider, useSelector, useDispatch, connect, useState } from "lilact";
			const reducer = (state = { a: 1, b: 2, list: [1] }, { type, ...rest }) => type === "set" ? { ...state, ...rest } : state;
			globalThis.store = redux.legacy_createStore(reducer);
			globalThis.renders = 0;
			const same = (x, y) => x === y;
			const Value = ({ name }) => { renders++; return <b>{useSelector(s => s[name], same)}</b>; };
			const Doubled = () => <u>{useSelector(s => s.list.map(x => x * 2), (x, y) => x.join() === y.join()).join()}</u>;
			const Connected = connect((s, { name }) => ({ value: s[name] }), dispatch => ({ clear: () => dispatch({ type: "set", a: 0 }) }))(({ value, clear }) => <button onClick={clear}>{value}</button>);
			export default () => { const [name, setName] = useState("a"); globalThis.setName = setName; const send = useDispatch.length; return <Provider store={store}><Value name={name}/><Connected name={name}/><Doubled/></Provider>; };`);
		equal(root.textContent, "112");
		setName("b"); await settle();
		equal(root.textContent, "222", "another selector");
		store.dispatch({ type: "set", b: 5 }); await settle();
		equal(root.textContent, "552", "the store");
		const before = renders;
		store.dispatch({ type: "nothing" }); store.dispatch({ type: "set", list: [1] }); await settle();
		equal([root.textContent, renders], ["552", before], "nothing is changed");
		root.querySelector("button").click(); setName("a"); await settle();
		equal(root.textContent, "002", "dispatch");
	},

	async "router: links, the active one, parameters and the base name"({ mount, root, settle, equal }) {
		location.hash = "#/app/user/5?q=1";
		const app = await mount(`import { HashRouter, Routes, Route, Link, NavLink, useParams, useLocation, useNavigate } from "lilact";
			const User = () => <b>{useParams().id}{useLocation().search}</b>;
			const Go = () => { globalThis.go = useNavigate(); return null; };
			export default () => <HashRouter basename="/app"><Go/>
				<Link to="/user/6">link</Link><NavLink to="/user">user</NavLink><NavLink to="/users">users</NavLink><NavLink to="/user/5" end>five</NavLink>
				<Routes><Route path="/" element={<i>home</i>}/><Route path="/user/:id" element={<User/>}/><Route path="/files/*" element="files"/><Route path="*" element="none"/></Routes>
			</HashRouter>;`);
		const active = () => [...root.querySelectorAll(".active")].map(x => x.textContent).join();
		equal([root.querySelector("b").textContent, active()], ["5?q=1", "user,five"]);
		equal(root.querySelector("a").getAttribute("href"), "#/app/user/6", "the address of a link has the base name");
		root.querySelector("a").click(); await settle();
		equal([root.querySelector("b").textContent, active(), location.hash], ["6", "user", "#/app/user/6"]);
		go("/users"); await settle();
		equal([active(), root.textContent.endsWith("none")], ["users", true]);
		go("/files/a/b", { replace: true }); await settle();
		equal(root.textContent.endsWith("files"), true);
		app.unmount(); await settle();
		history.replaceState(null, "", location.pathname + location.search);
	},

	async "transitions: their states, classes and durations"({ mount, root, settle, equal }) {
		globalThis.log = [];
		const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
		await mount(`import { Transition, CSSTransition, useState } from "lilact";
			export default () => { const [on, setOn] = useState(false); globalThis.setOn = setOn;
				const events = Object.fromEntries(["onEnter", "onEntering", "onEntered", "onExit", "onExiting", "onExited"].map(x => [x, () => log.push(x)]));
				return <><Transition in={on} timeout={{ enter: 200, exit: 400 }} {...events}>{state => <b>{state}</b>}</Transition>
					<CSSTransition in={on} timeout={200} classNames="f" mountOnEnter unmountOnExit><i className="own"/></CSSTransition></>; };`);
		equal([root.textContent, root.querySelector("i")], ["exited", null]);
		setOn(true); await wait(100);
		equal([root.textContent, root.querySelector("i").className.includes("f-enter-active")], ["entering", true]);
		await wait(250);
		equal([root.textContent, root.querySelector("i").className.includes("f-enter-done"), root.querySelector("i").classList.contains("own")], ["entered", true, true]);
		setOn(false); await wait(100);
		equal([root.textContent, root.querySelector("i").className.includes("f-exit-active")], ["exiting", true]);
		await wait(180);
		equal([root.textContent, root.querySelector("i")], ["exiting", null], "each has its own duration");
		await wait(300);
		equal([root.textContent, log.join()], ["exited", "onEnter,onEntering,onEntered,onExit,onExiting,onExited"]);
	},

	async "timers: pause, resume, reset and promises"({ Lilact, equal }) {
		const wait = ms => new Promise(resolve => NATIVE_TIMERS.setTimeout(resolve, ms));
		const calls = [];
		Lilact.grabTimers();
		setTimeout(x => calls.push(x), 30, "once");
		const id = setInterval(() => { calls.push("tick"); if (calls.length > 3) clearInterval(id); }, 20);
		Lilact.pauseTimers(); await wait(80);
		equal(calls, [], "paused");
		Lilact.resumeTimers(); await wait(200);
		equal([calls.length, calls.includes("once")], [4, true], "resumed");
		setTimeout(() => calls.push("never"), 10);
		clearTimeout(setTimeout(() => calls.push("never"), 10));
		Lilact.resetTimers(); await wait(40);
		equal(calls.length, 4, "reset");
		const start = performance.now();
		await Lilact.timeoutPromise(30);
		equal([performance.now() - start >= 28, await Lilact.animationFramePromise().then(() => "drawn")], [true, "drawn"]);
		Lilact.releaseTimers();
		equal(await new Promise(resolve => setTimeout(resolve, 5, "native")), "native");
	},

	async "timers: their order, the ones that are made in a pause, and clearing"({ Lilact, equal }) {
		const wait = ms => new Promise(resolve => NATIVE_TIMERS.setTimeout(resolve, ms));
		const calls = [];
		const add = (name, ms) => Lilact.setTimeout(() => calls.push(name), ms);

		add("first", 0); NATIVE_TIMERS.setTimeout(() => calls.push("native"), 1); add("second", 0); add("third", 1); add("late", 20);
		await wait(60);
		equal([calls.slice(0, 2), calls.slice().sort(), calls.at(-1)], [["first", "second"], ["first", "late", "native", "second", "third"], "late"]);

		calls.length = 0;
		Lilact.pauseTimers(); await wait(100); add("in the pause", 20); Lilact.resumeTimers();
		await wait(70);
		equal(calls, ["in the pause"]);

		// some are cleared by the others, in the same turn. a finished one doesn't clear another.
		calls.length = 0;
		const finished = add("finished", 0); await wait(20);
		const native = NATIVE_TIMERS.setTimeout(() => calls.push("native"), 20);
		Lilact.clearTimeout(finished); Lilact.clearInterval(finished);
		Lilact.setTimeout(() => { Lilact.clearTimeout(cleared); Lilact.clearInterval(repeated); }, 5);
		const cleared = add("cleared", 5);
		const repeated = Lilact.setInterval(() => calls.push("repeated"), 5);
		await wait(60);
		equal(calls, ["finished", "native"]);
		Lilact.clearTimeout(native);
	},

	async "DragHandle and SplitPane"({ mount, root, settle, equal, errors }) {
		globalThis.log = [];
		await mount(`import { DragHandle, SplitPane, useRef, useState } from "lilact";
			export default () => { const [data, setData] = useState("d1"); const pane = useRef(null); globalThis.pane = pane; globalThis.setData = setData;
				return <><DragHandle data={data} onStart={d => log.push(["start", d])} onDelta={(x, y, d) => log.push([x, y, d])} onEnd={(why, d) => log.push([why, d])}>x</DragHandle>
					<div style={{ width: 208, height: 100 }}><SplitPane ref={pane} defaultPosition={.25} min={.2} max={.8} style={{ width: "100%", height: "100%" }}><i>a</i><i>b</i></SplitPane></div></>; };`);
		const handle = root.firstChild;
		const send = (type, x, y) => handle.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerId: 1, button: 0, clientX: x, clientY: y }));
		equal(handle.className.includes("undefined"), false, "class");
		setData("d2"); await settle();
		send("pointerdown", 5, 5); await settle();
		equal(handle.classList.contains("dragging"), true);
		send("pointermove", 8, 9); send("pointerup", 8, 9); send("pointermove", 9, 9); await settle();
		equal([log, handle.classList.contains("dragging")], [[["start", "d2"], [3, 4, "d2"], ["up", "d2"]], false]);
		equal([pane.current.getPosition(), pane.current.getMode()], [.25, "horizontal"]);
		pane.current.setPosition(5); await settle();
		equal(pane.current.getPosition(), .8, "it stays in its limits");
		pane.current.setMode("vertical"); await settle();
		equal([pane.current.getMode(), root.querySelectorAll("i").length], ["vertical", 2]);
	},

	async "SplitPane: the fixed panes have their size at once, and keep it"({ mount, root, settle, equal }) {
		root.style.setProperty("--size", "208px");
		await mount(`import { SplitPane, useState } from "lilact";
			const size = { width: "var(--size)", height: "var(--size)" };
			function Pane({ mode, policy, isControlled }) {
				const [position, setPosition] = useState(policy === "fixFirst" ? .25 : .75);
				return <SplitPane mode={mode} resizePolicy={policy} min={.1} max={.9} style={size} onSizeChange={setPosition}
					{...{ [isControlled ? "position" : "defaultPosition"]: position }}><i>a</i><i>b</i></SplitPane>;
			}
			export default () => ["horizontal", "vertical"].map(mode => ["fixFirst", "fixSecond"].map(policy => [true, false].map(isControlled =>
				<section title={[mode, policy, isControlled]}><Pane {...{ mode, policy, isControlled }}/></section>)));`);

		// 50 of 48 pixels isn't possible, so it stops at the limit. It is still there in the next one.
		for(const [size, fixed, other] of [[208, 50, 150], [408, 50, 350], [56, 43, 5], [28, 18, 2]]) {
			root.style.setProperty("--size", `${size}px`);
			await settle();
			for(const pane of root.children) {
				const panes = [...pane.querySelectorAll("i")].map(x => x.parentElement.getBoundingClientRect()[pane.title.startsWith("vertical")? "height" : "width"]);
				equal(panes.map(Math.round), pane.title.includes("fixFirst")? [fixed, other] : [other, fixed], `${pane.title} in ${size}`);
			}
		}
	},

	async "lists: only the new and the changed items are drawn, and the elements are moved"({ mount, root, settle, equal }) {
		globalThis.log = [];
		await mount(`import { memo, useEffect, useState } from "lilact";
			const Item = memo(({ id }) => { log.push(id); useEffect(() => () => log.push("-" + id), []); return <li>{id}</li>; });
			export default () => { const [ids, set] = useState([1, 2, 3, 4, 5, 6]); globalThis.set = set; return <ul>{ids.map(id => <Item key={id} id={id}/>)}{ids.map(id => <b key={id}>{id}</b>)}</ul>; };`);
		log.length = 0;
		const before = new Map([...root.querySelectorAll("li, b")].map(x => [x.tagName + x.textContent, x]));

		for(const [ids, calls] of [[[6, 5, 4, 3, 2, 1], []], [[1, 9, 4, 5, 6], [9, "-3", "-2"]], [[4, 1, 6, 5], ["-9"]], [[], ["-4", "-1", "-6", "-5"]]]) {
			set(ids); await settle();
			equal([root.textContent, log.splice(0)], [ids.join("") + ids.join(""), calls]);
			for(const x of root.querySelectorAll("li, b")) if(x.textContent!=="9") equal(before.get(x.tagName + x.textContent)===x, true, `${x.outerHTML} is the same element`);
		}
	},

	async "lists: ones with the same key, and hot reload without keys"({ mount, run, root, settle, equal }) {
		await mount(`import { useState } from "lilact"; let count = 0; const Item = () => useState(() => ++count)[0];
			export default () => { const [keys, set] = useState(["a", "a", "b", "a"]); globalThis.set = set; return keys.map(key => <Item key={key}/>); };`);
		equal(root.textContent, "1234");
		set(["b", "a", "a", "a"]); await settle(); equal(root.textContent, "3124", "they are matched by their order");
		set(["a", "c"]); await settle(); equal(root.textContent, "15");

		const code = items => `import { useState } from "lilact"; const Item = ({ x }) => useState(x)[0]; export default () => <p>${items}</p>;`;
		await mount(code('<Item x="a"/><Item x="b"/>'), "page.jsx");
		run(code('<b/><Item x="new"/><i/><Item x="new"/>'), "page.jsx"); await settle();
		equal(root.textContent, "ab", "the state is kept");
		run(code('<i/><Item x="new"/><b/><Item x="new"/><Item x="c"/>'), "page.jsx"); await settle();
		equal(root.textContent, "abc", "also when the others are moved");
	},

	async "events: a new function in every render, and its removal"({ mount, root, settle, equal }) {
		globalThis.log = [];
		await mount(`import { useState } from "lilact";
			export default () => { const [n, setN] = useState(0); globalThis.setN = setN;
				return <div onClick={n < 3 ? e => { log.push(["parent", n, e.type, e.currentTarget.tagName]); } : undefined} onClickCapture={() => log.push(["capture", n])}>
					<button onClick={e => { log.push([n, e.target.id, e.nativeEvent.target === e.target]); if (n === 1) e.stopPropagation(); }} id="b"/></div>; };`);
		const added = [];
		const { addEventListener } = Element.prototype;
		Element.prototype.addEventListener = function(...args) { added.push(args[0]); return addEventListener.apply(this, args); };
		try {
			const click = async () => { log.length = 0; root.querySelector("button").click(); await settle(); return log; };
			equal(await click(), [["capture", 0], [0, "b", true], ["parent", 0, "click", "DIV"]]);
			setN(1); await settle(); equal(await click(), [["capture", 1], [1, "b", true]]);
			setN(3); await settle(); equal(await click(), [["capture", 3], [3, "b", true]]);
			equal(added, [], "the document isn't touched");
			setN(2); await settle(); equal((await click()).at(-1), ["parent", 2, "click", "DIV"]);
		}
		finally { Element.prototype.addEventListener = addEventListener; }
	},

	async "styles: what isn't changed isn't written again"({ mount, root, settle, equal }) {
		await mount(`import { useState } from "lilact"; export default () => { const [n, setN] = useState(0); globalThis.setN = setN;
			return <p style={n < 2 ? { color: "red", width: n, "--a": n } : { width: "2em" }}>{n}</p>; };`);
		const { style } = root.firstChild;
		style.color = "blue";
		setN(1); await settle(); equal([style.color, style.width, style.getPropertyValue("--a")], ["blue", "1px", "1"]);
		setN(2); await settle(); equal(style.cssText, "width: 2em;");
	},

	async "memory: nothing is kept from a page that is removed"({ mount, settle, equal }) {
		if(!window.WeakRef) return;
		const app = await mount(`import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState } from "lilact";
			const Theme = createContext(); globalThis.seen = [];
			const Leaf = ({ i }) => { const ref = useRef(null); useContext(Theme); useState(0); useEffect(() => { seen.push(1); return () => {}; }, []); useLayoutEffect(() => {}, []); return <b ref={ref} onClick={() => i}>{i}</b>; };
			export default () => <Theme.Provider value="a">{[1, 2, 3].map(i => <Leaf key={i} i={i}/>)}</Theme.Provider>;`);
		app.unmount(); await settle();
		equal([Lilact.passive_effects, Lilact.layout_effects, Lilact.update_set, Lilact.update_cbs].map(x => x.size), [0, 0, 0, 0]);
		const exported = await import(new URL(new URLSearchParams(location.search).get("lib") || "../dist/lilact.js", location.href));
		equal([exported.passive_effects, exported.layout_effects, exported.update_set].map(x => x.size), [0, 0, 0], "the first ones");
	},

	async "transitions: appear, unmountOnExit and the classes"({ mount, root, settle, equal }) {
		globalThis.log = [];
		const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
		const style = document.createElement("style");
		style.textContent = ".f-enter { opacity: 0 } .f-enter-active { opacity: 1; transition: opacity 400ms linear } .f-exit { opacity: 1 } .f-exit-active { opacity: 0; transition: opacity 400ms linear }";
		document.head.append(style);
		await mount(`import { Transition, CSSTransition, useState } from "lilact";
			const Card = ({ id }) => <b id={id} className="own"/>;
			const names = { enter: "a", enterActive: "b", enterDone: "c", exit: "d", exitActive: "e", exitDone: "f" };
			export default () => { const [on, setOn] = useState(true); globalThis.setOn = setOn;
				const events = Object.fromEntries(["onEnter", "onEntering", "onEntered", "onExit"].map(x => [x, y => log.push([x, y])]));
				return <><Transition in={on} timeout={400} appear {...events}>{state => { log.push(state); return null; }}</Transition>
					<CSSTransition in={on} timeout={400} appear classNames="f"><Card id="appears"/></CSSTransition>
					<CSSTransition in={!on} timeout={400} classNames="f" unmountOnExit><b id="enters"/></CSSTransition>
					<CSSTransition in={!on} timeout={100} classNames={names}><b id="named"/></CSSTransition></>; };`);
		const at = id => document.getElementById(id);
		const isAnimated = id => { const { opacity } = getComputedStyle(at(id)); return opacity > 0 && opacity < 1; };

		await wait(150);
		equal([at("appears").className, isAnimated("appears"), at("enters"), at("named").className], ["own f-enter f-appear f-enter-active f-appear-active", true, null, "f"]);
		await wait(450);
		equal([at("appears").className, log], ["own f-enter-done f-appear-done", ["exited", ["onEnter", true], "entering", ["onEntering", true], "entered", ["onEntered", true]]]);

		log.length = 0; setOn(false); await settle(); await wait(100);
		equal([at("appears").className, isAnimated("appears"), at("enters").className, isAnimated("enters")], ["own f-exit f-exit-active", true, "f-enter f-enter-active", true]);
		await wait(450);
		equal([at("appears").className, at("enters").className, at("named").className, log.filter(Array.isArray)], ["own f-exit-done", "f-enter-done", "c", [["onExit", false]]]);

		setOn(true); await settle(); await wait(500); equal(at("enters"), null);
		log.length = 0; setOn(false); await settle(); await wait(250); equal(at("named").className, "c", "also the second time");
		setOn(true); await settle(); equal(log.filter(Array.isArray)[1], ["onEnter", false]);
		style.remove();
	},

	"PropTypes: the messages, and what is accepted"({ Lilact, equal }) {
		const { PropTypes: T, createElement: h, memo } = Lilact;
		const check = (type, x) => type({ x }, "x", "Box")?.message.replace(" supplied to `Box`", "") ?? "";
		equal([check(T.number, "1"), check(T.bool, []), check(T.string.isRequired), check(T.any.isRequired, null), check(T.instanceOf(Date), {})], [
			"Invalid prop `x` of type `string`, expected `number`.", "Invalid prop `x` of type `array`, expected `boolean`.",
			"The prop `x` is marked as required in `Box`, but its value is `undefined`.", "The prop `x` is marked as required in `Box`, but its value is `null`.",
			"Invalid prop `x` of type `Object`, expected instance of `Date`."
		]);
		const user = T.shape({ name: T.string.isRequired, tags: T.arrayOf(T.oneOf(["a", NaN])) });
		equal([check(user, { name: "n", tags: ["a", NaN] }), check(user, { tags: [] }), check(user, { name: "n", tags: ["a", "b"] }), check(T.objectOf(user), { me: {} })], ["",
			"The prop `x.name` is marked as required in `Box`, but its value is `undefined`.", "Invalid prop `x.tags[1]` of value `b`, expected one of [a, NaN].",
			"The prop `x.me.name` is marked as required in `Box`, but its value is `undefined`."]);
		equal([check(T.exact({ a: T.any }), { a: 1 }), check(T.exact({ a: T.any }), { a: 1, b: 2 })], ["", 'Invalid prop `x` key `b`. Valid keys: ["a"]']);
		equal([check(T.oneOfType([T.number, T.string]), "a"), check(T.oneOfType([T.number, T.string]), {})], ["", "Invalid prop `x`, none of the allowed types matched."]);
		const nodes = [null, 1, "a", 2n, true, h("b", {}), [h("b", {}), ["c"]], new Set(["d"])];
		equal([nodes.map(x => check(T.node, x)).join(""), check(T.node, {}) !== "", check(T.element, h("b", {})), check(T.element, memo(() => null)) !== ""], ["", true, "", true]);
		equal([check(T.elementType, memo(() => null)), check(T.elementType, "b"), check(T.elementType, 1) !== "", check(T.number, NaN)], ["", "", true, ""]);

		const { error } = console, logs = [];
		const { debug } = Lilact;
		console.error = x => logs.push(x);
		Lilact.debug = true;
		try {
			const own = (props, name) => { if(props[name] > 5) throw new Error("too large"); };
			for(let i = 0; i < 2; i++) T.checkPropTypes({ size: own, list: T.arrayOf(own), name: T.string }, { size: 6, list: [1, 7], name: 1 }, "prop", "Table");
		}
		finally { console.error = error; Lilact.debug = debug; }
		equal(logs, ["Warning: Failed prop type: too large", "Warning: Failed prop type: Invalid prop `name` of type `number` supplied to `Table`, expected `string`."], "once, and a checker can throw");
	},

	async "redux: connect renders only for what is changed"({ mount, root, settle, equal }) {
		globalThis.log = [];
		await mount(`import { createStore } from "redux"; import { Provider, connect, useState } from "lilact";
			const store = globalThis.store = createStore((s = { a: 1, b: 1 }, { type, ...x }) => ({ ...s, ...x }));
			const Value = name => connect(s => ({ value: s[name] }), { set: value => ({ type: "set", [name]: value }) })(({ value, set, label }) => { log.push(name + value); return <button onClick={() => set(value + 1)}>{label}{value}</button>; });
			const A = Value("a"), B = Value("b"), Plain = connect()(({ dispatch }) => { log.push("plain"); return <i onClick={() => dispatch({ type: "set", b: 9 })}/>; });
			export default () => { const [n, setN] = useState(0); globalThis.setN = setN; return <Provider store={store}><A label={n}/><B label="b"/><Plain/></Provider>; };`);
		equal(log.splice(0), ["a1", "b1", "plain"]);
		root.querySelector("button").click(); await settle(); equal([root.textContent, log.splice(0)], ["02b1", ["a2"]]);
		setN(1); await settle(); equal([root.textContent, log.splice(0)], ["12b1", ["a2"]]);
		root.querySelector("i").click(); await settle(); equal([root.textContent, log.splice(0)], ["12b9", ["b9"]]);
	},

	"typescript: nested type arguments and inferred types with a limit"({ Lilact, run, equal }) {
		const { value } = run(`type A = ReturnType<<T>() => T>; type B<T> = T extends infer S extends string ? S : never; type C<T> = T extends (infer S extends string ? 1 : 2) ? S : T;
			type D = import("./x").E<<T>(x: T) => void>; const f = <T,>(x: T): T => x; export const value = f<A | B<"b"> | number>(1 << 2);`, "types.ts");
		equal(value, 4);
		const messages = code => { run(code, "checked.ts"); return Lilact.checkTypes("checked.ts").map(x => x.message); };
		equal(messages(`function unreachable(x?: never): never { throw new Error(String(x)); }
			export const f = (kind: "a" | "b") => { if(kind === "a") return 1; if(kind === "b") return 2; return unreachable(kind); };
			const join = (list: string[]) => names(list); const upper = (x: string) => x; const go = () => upper(names([]));
			let names = (list: string[]) => { let all = ""; for(const x of list) { let next; if(x) next = names([]); if(next) all += next; } return all; };
			export { join, go };`), []);
	},

	async "loading: files that import each other, and the ones that can't be loaded"({ Lilact, root, settle, equal }) {
		globalThis.loaded = [];
		const app = Lilact.require("./files/app.jsx");
		Lilact.render(Lilact.createElement(app.default, {}), root);
		await settle();
		equal([root.textContent, app.isSame, loaded, getComputedStyle(root.firstChild).color], ["app 1", true, ["count"], "rgb(1, 2, 3)"]);
		equal(Lilact.require("./files/app.jsx")===app, true, "it is loaded once");

		const messageOf = path => { try { Lilact.require(path); } catch(e) { return e.message; } };
		equal(messageOf("./files/none.jsx"), "Unable to load ./files/none.jsx: HTTP 404");
		equal(messageOf("#none"), "Required element not found (#none)");
		equal(Boolean(messageOf("./files/broken.jsx")), true);
	},

	async "loading: a complete address, and what is beside it"({ run, equal }) {
		const at = new URL("./files/app.jsx", location.href).href;
		globalThis.loaded = [];
		const { app, same } = run(`import * as app from "${at}"; import { add } from "${at.replace("app.jsx", "parts/count.jsx")}"; export { app }; export const same = add === app.add;`, "deep/in/page.jsx");
		equal([typeof app.default, same, loaded], ["function", true, ["count"]]);
	},

	"loading: the paths"({ Lilact, equal }) {
		equal([
			["app.jsx", "./b.jsx"], ["a/app.jsx", "../b.jsx"], ["app.jsx", "../b.jsx"], ["../app.jsx", "../b.jsx"], ["a/app.jsx", "../../c/./b.jsx"], ["a/", "b.jsx"],
			["/a/app.jsx", "./b.jsx"], ["/a/app.jsx", "../../b.jsx"], ["a/app.jsx", "/b.jsx"], ["a/app.jsx", "https://x.dev/b.jsx"], ["https://x.dev/a/app.jsx", "../b.jsx?v=1"], ["//x.dev/a.jsx", "./b.jsx"],
			["https://x.dev/lib/yy/y.jsx", "./../x.jsx"], ["https://x.dev/lib/yy/y.jsx?v=1", "../../x.jsx"], ["https://x.dev/lib/y.jsx", "/x.jsx"]
		].map(x => Lilact.joinPaths(...x)), [
			"b.jsx", "b.jsx", "../b.jsx", "../../b.jsx", "../c/b.jsx", "a/b.jsx",
			"/a/b.jsx", "/b.jsx", "/b.jsx", "https://x.dev/b.jsx", "https://x.dev/b.jsx?v=1", "//x.dev/b.jsx",
			"https://x.dev/lib/x.jsx", "https://x.dev/x.jsx", "https://x.dev/x.jsx"
		]);
	},

	async "loading: lazy files"({ mount, root, settle, equal }) {
		const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
		globalThis.loaded = [];
		await mount(`import { ErrorBoundary, Suspense, lazy } from "lilact";
			const [A, B, C] = ["./files/app.jsx", "./files/app.jsx", "./files/none.jsx"].map(path => lazy(() => require(path)));
			const Failed = ({ error }) => <i>{error.message.split("\\n")[0]}</i>;
			export default () => <><Suspense fallback="wait" minDelay={0} minShowTime={0}><A label="a"/><B label="b"/></Suspense>
				<ErrorBoundary Fallback={Failed}><Suspense fallback="wait"><C/></Suspense></ErrorBoundary></>;`);
		await pause(500); await settle();
		equal([root.innerText.replace(/\s+/g, " ").trim(), loaded], ["a 1 b 1 Unable to load files/none.jsx: HTTP 404", ["count"]]);
	},

	async "loading: the scripts of a page"({ equal }) {
		const frame = document.createElement("iframe");
		frame.src = `files/scripts.html?lib=${encodeURIComponent(new URL(new URLSearchParams(location.search).get("lib") || "../dist/lilact.js", location.href))}`;
		document.body.append(frame);
		for(let i = 0; i < 100 && !(frame.contentWindow.list?.length > 3 && frame.contentDocument.querySelector("div")?.textContent); i++) await new Promise(resolve => setTimeout(resolve, 50));
		equal([frame.contentWindow.list, frame.contentWindow.loaded, frame.contentDocument.querySelector("div")?.textContent], [["jsx", "tag", true, "tsx 5"], ["count"], "inline 1"]);

		// its files are loaded together before the first of them runs, and only once
		const files = frame.contentWindow.performance.getEntriesByType("resource").filter(x => /\.(jsx|css)$/.test(x.name));
		equal(files.map(x => `${x.name.split("/").at(-1)} ${x.initiatorType}`).sort(), ["app.css fetch", "app.jsx fetch", "count.jsx fetch"]);
		frame.remove();
	},

	async "loading: the packages of an import map"({ equal }) {
		const frame = document.createElement("iframe");
		frame.src = `files/packages.html?lib=${encodeURIComponent(new URL(new URLSearchParams(location.search).get("lib") || "../dist/lilact.js", location.href))}`;
		document.body.append(frame);

		const pause = () => new Promise(resolve => setTimeout(resolve, 50));
		for(let i = 0; i < 100 && !(frame.contentWindow.failure && frame.contentDocument.querySelector("button")); i++) await pause();
		const { list, failure, document: page } = frame.contentWindow;
		page.querySelector("button").click();
		for(let i = 0; i < 100 && !(page.querySelector("i") && page.querySelector("button").textContent === "1"); i++) await pause();

		equal(list, [true, "true,true,false", false, false, "of the resolver", "given"]);
		equal([page.getElementById("react").innerHTML, page.getElementById("lilact").innerHTML], [`<button id="made">1</button><b>b</b>`, `<i title="later">later</i>`]);
		equal(/^Unable to load @some\/missing: HTTP 404\. It can't be imported as a package either: .*missing/.test(failure.message.split("\n")[0]), true);
		frame.remove();
	},

	async "errors: a boundary without a Fallback gives the error to the next one"({ mount, root, equal }) {
		await mount(`import { ErrorBoundary } from "lilact"; const Crash = () => { throw new Error("mine"); }; const Failed = ({ error }) => <i>{error.message}</i>;
			export default () => <ErrorBoundary Fallback={Failed}><ErrorBoundary><Crash/></ErrorBoundary></ErrorBoundary>;`);
		equal(root.textContent.startsWith("mine"), true);
	},

	async "transitions: switching, also before the last one is finished"({ mount, root, settle, equal }) {
		const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
		for(const [mode, keys, calls] of [
			["out-in", "b", "exit exited enter entered"], ["out-in", "bc", "exit exited enter entered"], ["out-in", "ba", "exit enter entered"],
			["in-out", "b", "enter entered exit exited"], ["in-out", "ba", "enter exit exited"]
		]) {
			globalThis.log = [];
			await mount(`import { SwitchTransition, useState } from "lilact"; const add = x => () => log.push(x);
				export default () => { const [active, setActive] = useState("a"); globalThis.setActive = setActive;
					return <SwitchTransition key="${mode}${keys}" activeKey={active} mode="${mode}" timeout={80} classNames="s" onEnter={add("enter")} onEntered={add("entered")} onExit={add("exit")} onExited={add("exited")}>
						{["a", "b", "c"].map(x => <b key={x}>{x}</b>)}</SwitchTransition>; };`);
			for(const key of keys) { setActive(key); await pause(30); }
			await pause(400); await settle();
			equal([log.join(" "), [...root.querySelectorAll("b")].filter(x => x.parentElement.className==="s-enter-done").map(x => x.textContent)], [calls, [keys.at(-1)]], `${mode} ${keys}`);
		}
	},

	"helpers: Children finds what is in the children"({ Lilact, equal }) {
		const { Children, createElement: h } = Lilact;
		const [a, b] = [h("a", { id: 1 }), h("b", { id: 2 })];
		const list = [a, null, [b, "text"], false];
		const seen = [];
		Children.forEach(list, (x, i) => seen.push([x.entity ?? x, i]));
		equal(seen.length, 3);
		equal([Children.first(list)===a, Children.last([a, b])===b, Children.last([]), Children.find(list, x => x.entity==="b")===b, Children.find(list, () => false)], [true, true, undefined, true, undefined]);
		equal([Children.pickOne(list, x => x.entity==="a")===a, Children.count(list)], [true, 3]);
		for(const test of [() => false, () => true]) {
			let error;
			try { Children.pickOne(list, test); } catch(e) { error = e; }
			equal(error instanceof Error, true);
		}
	},

	async "fields: what a select, a reset and the attributes do"({ mount, root, settle, equal }) {
		await mount(`import { useState } from "lilact";
			export default () => { const [value, setValue] = useState(2); globalThis.setValue = setValue; const [text, setText] = useState("typed");
				return <form><select id="number" value={value}>{[1, 2, 3].map(x => <option key={x} value={x}>{\`no. \${x}\`}</option>)}</select>
					<select id="group" defaultValue="b"><option>a</option><optgroup label="g"><option>b</option><option>c</option></optgroup></select>
					<select id="many" multiple defaultValue={["a", "c"]}><option>a</option><option>b</option><option>c</option></select>
					<input id="free" defaultValue="d"/><textarea id="area" defaultValue="t"/><input id="box" type="checkbox" defaultChecked/><input id="own" value={text} onChange={e => setText(e.target.value)}/>
					<iframe allowFullScreen/><p id="off" spellCheck={false} draggable={false} contentEditable={false} data-a={false}/><a id="file" download={true}/></form>; };`);
		const at = id => root.querySelector("#" + id);
		const chosen = id => [...at(id).selectedOptions].map(x => x.value).join();
		const values = () => [chosen("number"), chosen("group"), chosen("many"), at("free").value, at("area").value, at("box").checked, at("own").value];
		const first = ["2", "b", "a,c", "d", "t", true, "typed"];
		equal(values(), first);
		for(const id of ["group", "many"]) at(id).options[1].selected = true;
		at("free").value = "x"; at("area").value = "y"; at("box").checked = false; at("group").value = "a";
		root.firstChild.reset(); equal(values(), ["1", ...first.slice(1)], "after a reset. As in React, only the component knows the value of the first one");
		setValue(3); await settle(); equal(chosen("number"), "3");
		setValue("1"); await settle(); equal(chosen("number"), "1");
		equal(["spellcheck", "draggable", "contenteditable", "data-a"].map(x => at("off").getAttribute(x)), ["false", "false", "false", "false"]);
		equal([root.querySelector("iframe").allowFullscreen, at("file").getAttribute("download")], [true, ""]);
	},

	async "state: null changes nothing, but calls the callback"({ mount, settle, equal }) {
		globalThis.log = [];
		await mount(`import { Component } from "lilact"; export default class extends Component { state = { n: 1 }; render() { globalThis.self = this; log.push(this.state.n); return this.state.n; } }`);
		self.setState(null); self.setState(() => null); self.setState(() => undefined, () => log.push("called")); await settle();
		equal(log, [1, "called"]);
		self.setState({}); await settle(); equal(log, [1, "called", 1]);
	},

	"helpers: Children, shallowEqual and deepEqual"({ Lilact, equal }) {
		const { Children, createElement: h, shallowEqual, deepEqual } = Lilact;
		const props = h("p", {}, "a", 1, null, true, [h("b", {}), ["c"]], false).props;
		equal([Children.toArray(props.children).map(x => x.entity ?? x), Children.count(props.children)], [["a", 1, "b", "c"], 4]);
		equal([Children.toArray("text"), Children.toArray(undefined), Children.toArray(h("i", {})).length, Children.map(5, x => x + 1)], [["text"], [], 1, [6]]);
		equal(Children.map(props.children, x => Lilact.isValidElement(x)), [false, false, true, false]);
		equal([shallowEqual({ a: 1 }, { a: 1 }), shallowEqual({ a: 1 }, { a: 1, b: undefined }), shallowEqual([1, NaN], [1, NaN]), shallowEqual({ a: {} }, { a: {} }), shallowEqual(null, {})], [true, false, true, false, false]);
		equal([deepEqual({ a: [1, { b: 2 }] }, { a: [1, { b: 2 }] }), deepEqual({ a: [1] }, { a: [2] })], [true, false]);
	},

	async "PropTypes: texts are nodes"({ Lilact, mount, equal }) {
		Lilact.debug = true;
		const logs = [];
		const { error, warn } = console;
		console.error = console.warn = (...x) => logs.push(x.join(" "));
		try {
			await mount(`import { PropTypes } from "lilact"; const Box = ({ children }) => <p>{children}</p>; Box.propTypes = { children: PropTypes.node, size: PropTypes.number.isRequired };
				export default () => <Box size={1}>text{5}<b/></Box>;`);
			equal(logs, []);
			await mount(`import { PropTypes } from "lilact"; const Box2 = () => <p/>; Box2.propTypes = { size: PropTypes.number.isRequired }; export default () => <Box2/>;`, "other.jsx");
			equal([logs.length, logs[0]?.includes("size")], [1, true]);
		} finally { Object.assign(console, { error, warn }); }
	},

	"the differences from React that are in the README"({ Lilact, equal }) {
		equal(Lilact.createElement("p", { key: "k" }).props.key, "k", "the key in the props");
	},

	async "ErrorBoundary: a simple fallback, and the keys that try again"({ mount, root, settle, equal }) {
		await mount(`import { ErrorBoundary, useState } from "lilact";
			globalThis.fail = true; globalThis.tries = 0;
			const Bad = () => { tries++; if (fail) throw new Error("x"); return <b>fine</b>; };
			export default () => { const [n, setN] = useState(0); globalThis.setN = setN;
				return <ErrorBoundary Fallback={() => "outer"}><ErrorBoundary fallback={<i>simple</i>} resetKeys={[n > 1]}><Bad/></ErrorBoundary><ErrorBoundary fallback={null}><Bad/></ErrorBoundary></ErrorBoundary>; };`);
		equal(root.innerHTML, "<i>simple</i>");
		tries = 0; fail = false;
		setN(1); await settle(); equal([root.innerHTML, tries], ["<i>simple</i>", 0], "the same keys");
		fail = true; setN(2); await settle(); equal([root.innerHTML, tries], ["<i>simple</i>", 1], "it fails again");
		fail = false; setN(3); await settle(); equal([root.innerHTML, tries], ["<i>simple</i>", 1], "the same keys again");
		setN(0); await settle(); equal(root.innerHTML, "<b>fine</b>");
	},

	async "refs: a function component receives it, and can give something else"({ mount, root, equal }) {
		await mount(`import { Component, createRef, memo, lazy, useImperativeHandle, useRef } from "lilact";
			const Field = ({ ref, name }) => <input ref={ref} name={name}/>, Kept = memo(Field), Later = lazy(() => Field);
			const Handle = ({ ref }) => { useImperativeHandle(ref, () => ({ five: 5 }), []); return null; };
			const Second = (props, ref) => { useImperativeHandle(ref, () => ({ six: 6 }), []); return null; };
			const Unused = () => <b/>;
			class Old extends Component { constructor(props) { super(props); this.ref = createRef(); globalThis.old = this; } render() { return <p ref={this.ref}/>; } }
			export default () => { const refs = globalThis.refs = Array.from({ length: 7 }, () => useRef());
				return <><Field ref={refs[0]} name="a"/><Kept ref={refs[1]} name="b"/><Later ref={refs[2]} name="c"/><Handle ref={refs[3]}/><Second ref={refs[4]}/><Unused ref={refs[5]}/><Old ref={refs[6]}/></>; };`);
		equal([refs.slice(0, 3).map(x => x.current.name).join(), refs[3].current.five, refs[4].current.six, refs[5].current, refs[6].current === old, old.ref.current === root.querySelector("p")], ["a,b,c", 5, 6, undefined, true, true]);
	},

	async "import() in the page: files, styles, styles of a package, and their errors"({ mount, run, files, root, settle, equal, errors }) {
		Object.assign(files, {
			"parts/page.jsx": `import { word } from "./word.ts"; export default () => <b>{word}</b>; export const five = 5;`,
			"parts/word.ts": `export const word: string = "loaded";`,
			"parts/p.css": "b { color: rgb(1, 2, 3) }",
		});
		await mount(`import { lazy, Suspense } from "lilact";
			const Page = lazy(() => import("./parts/page.jsx"));
			export const load = async (name, x = { import(y) { return y; } }) => [x.import(1), await import("./parts/" + name)][1];
			export default () => <Suspense fallback="wait"><Page/></Suspense>;
			globalThis.load = load;`);
		await settle(); await new Promise(done => setTimeout(done, 100)); await settle();
		equal(root.innerHTML, "<b>loaded</b>");
		const page = await load("page.jsx");
		equal([page.five, typeof page.default, page === await load("page.jsx"), Object.keys(await load("p.css"))], [5, "function", true, []], "the whole module");
		equal(getComputedStyle(root.querySelector("b")).color, "rgb(1, 2, 3)");
		const { default: Lilact, useState } = await run(`export const all = import("lilact");`, "own.jsx").all;
		equal([typeof Lilact.render, typeof useState], ["function", "function"], "what is already there");
		equal((await load("none.jsx").catch(e => e.message)).includes("parts/none.jsx"), true, "a file that is missing");
	},

	async "imports: a name that isn't exported"({ mount, run, files, equal, errors }) {
		Object.assign(files, {
			"look.jsx": "export const look = 1, nothing = undefined; export function draw() {}",
			"old.jsx": "module.exports = { a: 1 };",
			"plain.jsx": "const x = 1;",
			"again.jsx": `export { lookk as other } from "./look.jsx";`,
			"p.css": "p { color: red }",
			"types.ts": "export interface Slot { a: number }\nexport type Name = string;\nexport const real = 1;",
			"only.ts": "export type Only = number;",
			"all.ts": "export { Slot, Name, real } from \"./types.ts\"; export { Only } from \"./only.ts\";",
		});
		const message = async code => (await errors(() => run(code, "main.jsx"))).map(x => [x.file, x.line, x.text.match(/"[^"]*" doesn't export "\w+"\.( It exports [^.]*\.)?/)?.[0]])[0];
		equal(await message(`const a = 1;\nimport { look, lookk } from "./look.jsx";`), ["main.jsx", 2, `"./look.jsx" doesn't export "lookk". It exports look, nothing, draw.`]);
		equal(await message(`import look from "./look.jsx";`), ["main.jsx", 1, `"./look.jsx" doesn't export "default". It exports look, nothing, draw.`]);
		equal(await message(`import { b } from "./old.jsx";`), ["main.jsx", 1, `"./old.jsx" doesn't export "b". It exports a.`]);
		equal(run(`import { Slot, Name, real } from "./types.ts"; import { Only } from "./only.ts"; import * as all from "./all.ts"; [all.real, real, all.Slot]`, "main.tsx"), [1, 1, undefined], "types without the word type");
		equal((await message(`import { Other } from "./types.ts";`))[2], `"./types.ts" doesn't export "Other". It exports real.`);
		equal(await message(`import { x } from "./plain.jsx";`), ["main.jsx", 1, `"./plain.jsx" doesn't export "x".`]);
		equal((await message(`import { other } from "./again.jsx";`)).slice(0, 2), ["again.jsx", 1]);
		equal((await message(`import { useStat } from "lilact";`))[2].startsWith(`"lilact" doesn't export "useStat". It exports `), true);
		equal(run(`import { nothing, look as x, draw } from "./look.jsx"; import * as all from "./look.jsx"; import { a } from "./old.jsx"; import "./p.css"; import React, { useState } from "lilact"; import { css } from "@emotion/css"; import redux, { createStore } from "redux";
			export const list = [nothing, x, typeof draw, all.lookk, a, typeof React.useState, typeof css, typeof redux.createStore].join();`).list, ",1,function,,1,function,function,function");
	},

	async "imports: files that import each other"({ run, files, equal, errors }) {
		Object.assign(files, {
			"a.jsx": `import * as b from "./b.jsx"; export const one = 1; export const sum = () => one + b.two;`,
			"b.jsx": `import * as a from "./a.jsx"; export const two = 2; export const sum = () => a.one + two;`,
			"c.jsx": `import { d } from "./d.jsx"; export const c = 1;`,
			"d.jsx": `import { c } from "./c.jsx"; export const d = 1;`,
		});
		const { list } = run(`import { sum } from "./a.jsx"; import * as b from "./b.jsx"; export const list = [sum(), b.sum()];`);
		equal(list, [3, 3]);
		const [error] = await errors(() => run(`import { c } from "./c.jsx";`, "main.jsx"));
		equal([error.file, error.line, error.text.includes(`"./c.jsx" and this file import each other, so its "c" isn't ready yet.`)], ["d.jsx", 1, true]);
	},

	async "hot reload: the component starts over when its hooks are changed"({ mount, run, root, settle, equal }) {
		globalThis.log = [];
		const app = (hooks, text, more = "") => `import React, { useState, useReducer, useEffect, useRef, useMemo } from "lilact"; ${more}
			const Child = () => { const [n, setN] = useState(0); return <i onClick={() => setN(n + 1)}>{n}</i>; };
			export default function App() { ${hooks} return <p><b onClick={() => setN(n + 1)}>{${text}}</b><Child/></p>; }`;
		const show = async (...x) => { run(app(...x)); await settle(); return root.textContent; };
		const add = async () => { root.querySelector("b").click(); await settle(); };
		const one = `const [n, setN] = useState(7);`;
		await mount(app(one, "n")); await add(); root.querySelector("i").click(); await settle();
		equal(root.textContent, "81");
		equal(await show(one, "n + '!'"), "8!1", "the same hooks");
		equal(await show(`const [name] = useState("Ada"); ${one}`, "name + n"), "Ada71", "one more, before it");
		await add();
		equal(await show(`\n\n${one}   const [name] = useState("Ada");`, "name + n"), "Ada71", "another order");
		await add();
		equal(await show(`${one} const [name] = useState("Bob (:");`, "name + n"), "Bob (:71", "another initial state");
		await add();
		equal(await show(`${one} const [name] = useState("Bob (:"); /* a comment */ const add = () => setN(1);`, "name + n"), "Bob (:81", "other changes");
		equal(await show(`const [n, setN] = React.useState(7);`, "n"), "71", "one less");
		const effect = n => `useEffect(() => { log.push("on${n}"); return () => log.push("off${n}"); }, []);`;
		await show(`${one} ${effect(1)}`, "n"); await add();
		await show(`${one} const x = useRef(5); ${effect(2)}`, "n + x.current");
		equal([root.textContent, log.splice(0)], ["121", ["on1", "off1", "on2"]], "the older effects are cleaned");
		const own = body => `const useOwn = () => { ${body} return [n, setN]; };`;
		await show(`const [n, setN] = useOwn();`, "n", own(one)); await add();
		equal(await show(`const [n, setN] = useOwn();`, "n", own(one + " const y = 1;")), "81", "a hook of the project");
		equal(await show(`const [n, setN] = useOwn();`, "n", own("const z = useRef(0); " + one)), "71", "the hooks in it");
		await add();
		equal(await show(`const [n, setN] = useReducer((n, x) => { return x; }, 3);`, "n"), "31");
		await add();
		equal(await show(`const [n, setN] = useReducer((n, x) => { return x * 2; }, 3);`, "n"), "41", "only the reducer");
		await add();
		equal(root.textContent, "101");
	},

	async "hot reload: a crash doesn't lose the state"({ mount, run, root, settle, equal, errors }) {
		const app = (more, text) => `import { useState } from "lilact"; export default () => { ${more} const [n, setN] = useState(7); return <p onClick={() => setN(n + 1)}>{${text}}</p>; };`;
		await mount(app("", "n")); root.firstChild.click(); await settle();
		await errors(() => run(app(`const [a] = useState(1);`, "nope()"), "main.jsx"));
		equal(root.textContent, "8", "it is still there");
		root.firstChild.click(); await errors(() => {});
		run(app("", "n + '!'")); await settle();
		equal(/^(8|9)!$/.test(root.textContent), true, root.textContent);
	},

	async "hot reload: the effects and the memoized values are made again"({ mount, run, root, settle, equal }) {
		globalThis.log = [];
		const app = n => `import { useEffect, useLayoutEffect, useMemo, useCallback, useState, useRef, useImperativeHandle, forwardRef, memo } from "lilact";
			const Field = memo(forwardRef((props, ref) => { useImperativeHandle(ref, () => ({ name: "handle${n}" }), []); return null; }));
			export default function App() {
				const [count, setCount] = useState(0); const field = useRef(null); globalThis.field = field;
				useEffect(() => { log.push("on${n}"); return () => log.push("off${n}"); }, []);
				useLayoutEffect(() => { log.push("layout${n}"); }, [1]);
				const value = useMemo(() => "m${n}", []); const get = useCallback(() => "c${n}", []);
				return <p onClick={() => setCount(count + 1)}>{count}{value}{get()}<Field ref={field}/></p>;
			}`;
		await mount(app(1)); root.firstChild.click(); await settle();
		equal([root.textContent, log.splice(0), field.current.name], ["1m1c1", ["layout1", "on1"], "handle1"]);
		run(app(2)); await settle();
		equal([root.textContent, log.splice(0), field.current.name], ["1m2c2", ["layout2", "off1", "on2"], "handle2"]);
		root.firstChild.click(); await settle();
		equal([root.textContent, log], ["2m2c2", []], "only once");
	},

	async "autoFocus: also when something else has the focus"({ mount, root, settle, equal }) {
		const other = document.createElement("input");
		document.body.append(other);
		other.focus();
		await mount(`import { useState } from "lilact"; export default () => { const [on, setOn] = useState(false); globalThis.setOn = setOn;
			return <div><input id="a" autoFocus={false}/>{on && <section><input id="b" autoFocus/></section>}<button onClick={() => {}}/></div>; };`);
		equal(document.activeElement === other, true, "nothing yet");
		setOn(true); await settle();
		equal(document.activeElement.id, "b", "added");
		other.focus(); setOn(1); await settle();
		equal(document.activeElement === other, true, "only when it is added");
		other.remove();
	},

	async "useActionState: the latest action"({ mount, root, settle, equal }) {
		await mount(`import { useActionState, useState } from "lilact"; export default () => { const [n, setN] = useState(1); globalThis.setN = setN;
			const [state, submit] = useActionState(async () => n, 0); return <form action={submit}>{state}</form>; };`);
		setN(5); await settle();
		root.firstChild.requestSubmit(); await settle();
		equal(root.textContent, "5");
	},

	async "effects: they don't need a frame, and run before the next render"({ Lilact, run, root, equal }) {
		const { requestAnimationFrame } = window;
		const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
		window.requestAnimationFrame = () => 0; // like a page that is in the background

		try {
			globalThis.log = [];
			const { default: App } = run(`import { useEffect, useState } from "lilact";
				export default () => { const [n, setN] = useState(0); globalThis.setN = setN; log.push("render " + n);
					useEffect(() => { log.push("effect " + n); }, [n]); return n; };`);
			Lilact.createRoot(root).render(Lilact.createElement(App, {}));
			await wait(250);
			equal(log.splice(0), ["render 0", "effect 0"], "no frames");
			setN(1); await wait(20);
			setN(2); await wait(20);
			equal(log, ["render 1", "effect 1", "render 2", "effect 2"], "the order");
		}
		finally { window.requestAnimationFrame = requestAnimationFrame; }
	},

	async "updates: only the changed component is rendered"({ mount, root, settle, equal }) {
		globalThis.log = [];
		await mount(`import { useState, Component, createContext, useContext } from "lilact";
			const Theme = createContext("a");
			const Part = ({ name, children }) => { const [n, setN] = useState(0); log.push(name); globalThis["set" + name] = setN; return <>{n}{children}</>; };
			const Themed = () => { log.push("Themed" + useContext(Theme)); return null; };
			class Old extends Component { static childContextTypes = {}; state = { n: 0 }; getChildContext() { return { n: this.state.n }; } render() { globalThis.old = this; return this.props.children; } }
			class Reader extends Component { static contextTypes = {}; render() { return "old" + this.context?.n; } }
			const Provider = ({ children }) => { const [theme, setTheme] = useState("a"); globalThis.setTheme = setTheme; return <Theme.Provider value={theme}>{children}</Theme.Provider>; };
			export default () => <div><Part name="A"/><Part name="B"><Part name="C"/></Part><Provider><Part name="D"/><Themed/></Provider><Old><Reader/></Old></div>;`);
		const step = async f => { log.length = 0; f(); await settle(); return [log.join(), root.textContent]; };
		equal(await step(() => {}), ["", "0000old0"]);
		equal(await step(() => setA(1)), ["A", "1000old0"], "a component");
		equal(await step(() => setC(1)), ["C", "1010old0"], "in another one");
		equal(await step(() => setB(1)), ["B", "1110old0"], "around another one");
		equal(await step(() => setTheme("b")), ["Themedb", "1110old0"], "a context");
		equal(await step(() => old.setState({ n: 1 })), ["", "1110old1"], "the older context");
	},

	async "updates: the same element is rendered again after a crash"({ mount, root, settle, equal, errors }) {
		globalThis.fail = false;
		await mount(`import { useState } from "lilact"; const Part = () => { if (fail) throw new Error("no"); return "part" + fail; };
			const Box = ({ children }) => { const [n, setN] = useState(0); globalThis.setN = setN; return <p>{n}{children}</p>; };
			const App = () => { const [n, setN] = useState(0); globalThis.setApp = setN; return <Box><Part n={n}/></Box>; }; export default App;`);
		fail = true;
		equal((await errors(() => setApp(1))).length, 1);
		fail = 0;
		setN(5); await settle();
		equal(root.textContent, "5part0");
	},

	async "Activity: hidden elements, texts, styles and portals"({ mount, root, settle, equal }) {
		const target = document.createElement("section");
		document.body.append(target);
		globalThis.target = target;
		await mount(`import { Activity, useState, createPortal, Fragment } from "lilact";
			const Inner = () => { const [n, setN] = useState(0); globalThis.setInner = setN; return n > 1 ? <u>new</u> : <i>{n}</i>; };
			export default () => { const [mode, setMode] = useState("visible"); globalThis.setMode = setMode;
				return <><Activity mode={mode}><p style={{ display: "flex", color: "red" }}><input/></p>text<Inner/><Activity mode="hidden"><s>never</s></Activity>{createPortal(<b>portal</b>, target)}</Activity><q>beside</q></>; };`);
		const shown = () => [...root.childNodes].map(x => x.nodeType === 3 ? x.data : getComputedStyle(x).display === "none" ? "-" : x.tagName).join() + " " + getComputedStyle(target.firstChild).display;
		equal(shown(), "P,text,I,-,Q inline");
		root.querySelector("input").value = "typed";
		setMode("hidden"); await settle();
		equal(shown(), "-,,-,-,Q none", "hidden");
		setInner(1); await settle();
		equal(shown(), "-,,-,-,Q none", "updated while it is hidden");
		setInner(2); await settle();
		equal(shown(), "-,,-,-,Q none", "a new element while it is hidden");
		setMode("visible"); await settle();
		equal([shown(), root.firstChild.style.display, root.querySelector("input").value], ["P,text,U,-,Q inline", "flex", "typed"], "shown again");
		target.remove();
	},

	async "Suspense: the state of its content is kept"({ mount, root, settle, equal }) {
		await mount(`import { Suspense, use, useState } from "lilact";
			const Part = () => { const [request, load] = useState(null); globalThis.load = load; return <b>{request ? use(request) : "none"}</b>; };
			const Count = () => { const [n, setN] = useState(0); return <button onClick={() => setN(n + 1)}>{n}</button>; };
			export default () => <Suspense fallback={<i>wait</i>} minDelay={0} minShowTime={0}><Count/><input/><Part/></Suspense>;`);
		root.querySelector("button").click(); root.querySelector("input").value = "typed"; await settle();
		load(new Promise(resolve => setTimeout(resolve, 250, "loaded"))); await settle(); await settle();
		equal([root.innerText.trim(), root.querySelectorAll("i").length], ["wait", 1], "waiting");
		await new Promise(resolve => setTimeout(resolve, 300)); await settle();
		equal([root.textContent, root.querySelector("input").value], ["1loaded", "typed"], "ready");
	},

	async "fields: they only show what they are given"({ Lilact, mount, root, settle, equal, type }) {
		await mount(`import { useState } from "lilact"; export default () => { const [n, setN] = useState("a"); const [last, setLast] = useState(1);
			return <form><input id="fixed" value="fixed"/><input id="short" value={n} onChange={e => setN(e.target.value.slice(0, 3))}/><input id="free" defaultValue="x"/><input id="null" value={null}/>
				<input id="number" type="number" value={last} onChange={e => setLast(Number(e.target.value))}/>
				<input id="box" type="checkbox" checked/><input type="radio" name="r" id="r1" checked={true}/><input type="radio" name="r" id="r2" checked={false}/>
				<select id="one" value="2"><option>1</option><option>2</option></select><select id="many" multiple value={["1"]}><option>1</option><option>2</option></select><textarea id="area" value="area" onInput={e => e.stopPropagation()}/></form>; };`);
		const get = id => root.querySelector("#" + id);
		type(get("fixed"), "fixed!"); type(get("free"), "xy"); type(get("null"), "z"); type(get("area"), "area!");
		equal(["fixed", "free", "null", "area"].map(x => get(x).value), ["fixed", "xy", "z", "area"]);
		type(get("short"), "abc"); type(get("short"), "abcd"); equal(get("short").value, "abc");
		type(get("number"), "1.0"); equal(get("number").value, "1.0", "another way of writing it");
		type(get("number"), "25"); equal(get("number").value, "25");
		get("box").click(); get("r2").click(); await settle();
		equal([get("box").checked, get("r1").checked, get("r2").checked], [true, true, false]);
		const pick = (id, i) => { get(id).options[i].selected = true; for (const x of ["input", "change"]) get(id).dispatchEvent(new Event(x, { bubbles: true })); };
		pick("one", 0); pick("many", 1);
		equal([get("one").value, [...get("many").selectedOptions].map(x => x.value)], ["2", ["1"]]);
		const resume = Lilact.pauseUpdates(root.firstChild);
		type(get("short"), "xyz"); equal(get("short").value, "xyz", "a paused component keeps what is typed");
		resume(); await settle();
		equal(get("short").value, "xyz");
	},

	async "forms: an onSubmit that stops the event, and one of a parent"({ mount, root, equal }) {
		globalThis.log = [];
		await mount(`const show = name => data => { log.push(name + " " + [...data].join()); };
			export default () => <><div onSubmit={e => { log.push("parent"); if (e.target.id === "b") e.preventDefault(); }}>
				<form id="a" action={show("a")}><input name="n" defaultValue="1"/></form><form id="b" action={show("b")}/>
				<form id="c" action={show("c")} onSubmit={e => { log.push("c"); e.stopPropagation(); }}/><form id="d" action={show("d")} onSubmit={e => { e.stopPropagation(); e.preventDefault(); }}/></div></>;`);
		for (const form of root.querySelectorAll("form")) form.requestSubmit();
		equal(log, ["parent", "a n,1", "parent", "c", "c "]);
	},

	async "forms: the status, and the optimistic state"({ mount, root, settle, equal }) {
		await mount(`import { useFormStatus, useOptimistic, useState, useActionState, memo } from "lilact";
			const later = ms => new Promise(resolve => setTimeout(resolve, ms));
			const Status = memo(() => { const { pending, data } = useFormStatus(); return <i>{pending ? "sending " + data.get("name") : "ready"}</i>; });
			const Second = () => { const [n, submit] = useActionState(async (n, data) => { await later(200); return n + data.get("name"); }, ""); return <form action={submit}><input name="name" defaultValue="z"/><Status/>{n}</form>; };
			export default () => { const [list, setList] = useState(["a"]); const [shown, add] = useOptimistic(list, (all, x) => [...all, x + "?"]);
				return <><form action={async data => { add(data.get("name").replace("y", "b")); await later(200); setList([...list, "b"]); }}><input name="name" defaultValue="y"/><Status/>{shown.join()}</form><Second/><Status/></>; };`);
		equal(root.textContent, "readyareadyready");
		for (const form of root.querySelectorAll("form")) form.requestSubmit();
		await settle();
		equal(root.textContent, "sending ya,b?sending zready");
		await new Promise(resolve => setTimeout(resolve, 300)); await settle();
		equal(root.textContent, "readya,breadyzready");
	},

	async "flushSync, act, useEffectEvent, Profiler, and the type of an element"({ Lilact, mount, root, equal }) {
		globalThis.log = [];
		await mount(`import { useState, useEffect, useEffectEvent, Profiler } from "lilact";
			export default () => { const [n, setN] = useState(0); globalThis.setN = setN; const show = useEffectEvent(x => { log.push(x + n); });
				useEffect(() => { show("mount"); globalThis.show = show; }, []); useEffect(() => { log.push("effect" + n); }, [n]); return <Profiler id="a">{n}</Profiler>; };`);
		equal([Lilact.flushSync(() => { setN(1); return "result"; }), root.textContent], ["result", "1"]);
		await new Promise(resolve => setTimeout(resolve, 150)); log.length = 0;
		const result = Lilact.act(async () => { setN(2); return 5; });
		equal([await result, root.textContent, log], [5, "2", ["effect2"]]);
		show("latest");
		equal(log.at(-1), "latest2");
		const App = () => null, Theme = Lilact.createContext(1), Kept = Lilact.memo(App);
		const h = Lilact.createElement;
		equal([h(App, {}).type === App, h(Theme, { value: 1 }).type === Theme, h(Kept, {}).type === Kept, h("p", { key: 5 }).key, h("p", {}).key, Lilact.cloneElement(h("p", { key: "a" }), { key: "b" }).key], [true, true, true, 5, null, "b"]);
	},

	async "act draws everything before it returns"({ Lilact, mount, root, equal }) {
		globalThis.log = [];
		await mount(`import { useState, useEffect } from "lilact";
			export default () => { const [n, setN] = useState(0); globalThis.setN = setN; useEffect(() => { log.push(n); if(n % 5) setN(n + 1); }, [n]); return n; };`);
		log.length = 0;
		const result = Lilact.act(() => { setN(3); Lilact.act(() => { setN(x => x + 5); }); log.push(root.textContent); return 7; });
		equal([root.textContent, log], ["10", ["0", 8, 9, 10]]); // the inner one leaves it to the outer one
		equal(await result, 7);

		let error;
		try { Lilact.act(() => { throw new Error("own"); }); } catch(e) { ({ message: error } = e); }
		equal(error, "own");
		Lilact.act(() => { setN(11); });
		equal(root.textContent, "15"); // it works after an error too

		await Lilact.act(async () => { await null; setN(16); });
		equal(root.textContent, "20");
	},

	async "effects that always change the state"({ mount, root, settle, equal }) {
		const errors = [];
		const keep = event => { event.preventDefault(); event.stopImmediatePropagation(); errors.push(event.reason.message.slice(0, 16)); };
		window.addEventListener("unhandledrejection", keep, true);
		await mount(`import { Component, useLayoutEffect, useState } from "lilact";
			class Quiet extends Component { static getDerivedStateFromError() { return { failed: true }; } render() { return this.state?.failed ? <i>caught</i> : this.props.children; } }
			const Endless = () => { const [n, setN] = useState(0); useLayoutEffect(() => setN(n + 1)); return <p>{n}</p>; };
			class Old extends Component { state = { n: 0 }; componentDidMount() { this.setState({ n: 1 }); } componentDidUpdate() { this.setState({ n: this.state.n + 1 }); } render() { return <p>{this.state.n}</p>; } }
			const Long = () => { const [n, setN] = useState(0); useLayoutEffect(() => { if (n % 40) setN(n + 1); }); return <button onClick={() => setN(n + 1)}>{n}</button>; };
			export default () => <><Quiet><Endless/></Quiet><Quiet><Old/></Quiet><section><Endless/></section><Long/></>;`);
		const until = async check => { for (let i = 0; i < 300 && !check(); i++) await new Promise(resolve => setTimeout(resolve, 20)); await settle(); };
		await until(() => errors.length);
		window.removeEventListener("unhandledrejection", keep, true);
		equal([root.querySelectorAll("i").length, errors], [2, ["Too many updates"]]);

		// the ones that end are not stopped, and what is stopped doesn't affect the others
		const text = root.querySelector("section").textContent;
		for (const n of [40, 80, 120]) {
			root.querySelector("button").click();
			await until(() => root.querySelector("button").textContent === String(n));
			equal([root.querySelector("button").textContent, root.querySelector("section").textContent], [String(n), text]);
		}
	},

	async "updates: the ones that never stop coming are drawn too"({ mount, root }) {
		await mount(`import { useState } from "lilact"; export default () => { const [n, setN] = useState(0); globalThis.setN = setN; return n; };`);
		const channel = new MessageChannel; // its events are quicker than the timers
		const end = performance.now() + 60;
		let count = 0, drawn = 0;
		await new Promise(resolve => {
			channel.port1.onmessage = () => {
				setN(++count);
				if (root.textContent !== "0") drawn++;
				performance.now() < end ? channel.port2.postMessage(0) : resolve();
			};
			channel.port2.postMessage(0);
		});
		if (!drawn) throw new Error(`nothing is drawn in ${count} updates`);
	},

	async "children: the texts and numbers are given as they are"({ mount, root, equal }) {
		globalThis.seen = [];
		await mount(`import { Children } from "lilact";
			const Box = ({ children }) => { seen.push(children.map(x => x === null ? "null" : typeof x), Children.toArray(children).length); return <p>{children}{children[0]}</p>; };
			export default () => <Box>a{5}{10n}{null}{["b", 6]}<b/></Box>;`);
		equal([seen, root.innerHTML], [[["string", "number", "bigint", "null", "object", "object"], 6], "<p>a510b6<b></b>a</p>"]);
	},

	async "findDOMNode: any component, and the ones that draw nothing"({ Lilact, mount, root, equal }) {
		await mount(`import { Component, Fragment, createPortal } from "lilact";
			class Any extends Component { componentDidMount() { (globalThis.found ??= []).push(this); } render() { return this.props.children; } }
			const Inner = () => <i/>;
			export default () => <><Any><Fragment><Inner/><b/></Fragment></Any><Any>text</Any><Any>{null}</Any><Any>{createPortal(<u/>, document.body)}<s/></Any></>;`);
		equal(found.map(x => Lilact.findDOMNode(x)).map(x => x && (x.tagName ?? x.data)), ["I", "text", null, "S"]);
	},

	async "memo: the texts in it"({ mount, root, settle, equal }) {
		globalThis.count = 0;
		await mount(`import { memo, useState } from "lilact"; const Label = memo(({ children }) => { count++; return <b>{children}</b>; });
			export default () => { const [n, setN] = useState(0); return <p onClick={() => setN(n + 1)}><Label>text {5}</Label></p>; };`);
		root.firstChild.click(); await settle();
		equal([count, root.textContent], [1, "text 5"]);
	},
};
