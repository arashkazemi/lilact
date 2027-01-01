/*
	Finds the parts of a code that are shown in another way. It returns a list of { text, kind }, so the templates can draw them, and
	make links of the names that are documented.
*/

const words = text => new Set(text.split(" "));
const JS = words("as async await break case catch class const continue debugger declare default delete do else enum export extends finally for from function get if implements import in infer instanceof interface is keyof let namespace new of private protected public readonly return satisfies set static super switch this throw try type typeof var void while with yield");
const VALUES = words("true false null undefined NaN Infinity None True False nil NULL");

const LANGUAGES = {
	js: { keywords: JS, comment: /\/\/.*|\/\*[^]*?(?:\*\/|$)/y, is_jsx: true },
	json: { keywords: words(""), comment: /\/\/.*|\/\*[^]*?(?:\*\/|$)/y },
	css: { keywords: words("@media @import @layer @keyframes @font-face @supports @container important"), comment: /\/\*[^]*?(?:\*\/|$)/y, name: /@?-?-?[a-zA-Z_][\w-]*/y },
	bash: { keywords: words("if then else elif fi for in do done case esac while function return export local set source sudo cd"), comment: /(?<=^|\s)#.*/my, name: /[\w@./:~+-]+/y, is_command: true },
	python: { keywords: words("and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield self"), comment: /#.*|"""[^]*?(?:"""|$)|'''[^]*?(?:'''|$)/y },
	php: { keywords: words("abstract and array as break case catch class clone const continue declare default do echo else elseif extends final finally fn for foreach function global if implements include instanceof interface isset list match namespace new or print private protected public readonly require require_once return static switch throw trait try unset use var while yield"), comment: /\/\/.*|#(?!\[).*|\/\*[^]*?(?:\*\/|$)/y, name: /\$?[a-zA-Z_]\w*|<\?(?:php|=)?|\?>/y },
	sql: { keywords: words("select from where insert into values update set delete create table drop alter join left right inner outer on group by order having limit and or not null as distinct union primary key references index SELECT FROM WHERE INSERT INTO VALUES UPDATE SET DELETE CREATE TABLE DROP ALTER JOIN LEFT RIGHT INNER OUTER ON GROUP BY ORDER HAVING LIMIT AND OR NOT AS DISTINCT UNION PRIMARY KEY REFERENCES INDEX"), comment: /--.*|\/\*[^]*?(?:\*\/|$)/y },
	other: { keywords: words("fn let mut pub impl struct enum match if else for while loop return use mod trait where func package import type interface var const def end class static void int float double bool string char public private new switch case break continue try catch throw"), comment: /\/\/.*|\/\*[^]*?(?:\*\/|$)|(?<=^|\s)#(?!\w).*/my },
};
const NAMES = { javascript: "js", mjs: "js", cjs: "js", jsx: "js", ts: "js", tsx: "js", typescript: "js", json5: "json", jsonc: "json", scss: "css", less: "css", sh: "bash", shell: "bash", zsh: "bash", console: "bash", yaml: "yaml", yml: "yaml", toml: "yaml", ini: "yaml", py: "python", xml: "html", svg: "html", vue: "html", htm: "html", patch: "diff", text: "", txt: "", plaintext: "", "": "" };

/** @returns {Array<{ text: string, kind?: string }>} */
function highlight(code, language = "") {
	const name = NAMES[language.toLowerCase()] ?? language.toLowerCase();
	if (!name) return [{ text: code }];
	if (name === "diff") return code.split(/(?<=\n)/).map(x => ({ text: x, kind: /^\+/.test(x) ? "added" : /^-/.test(x) ? "removed" : /^@@/.test(x) ? "comment" : undefined }));
	if (name === "yaml") return byPatterns(code, [["comment", /#.*/y], ["string", /"(?:[^"\\\n]|\\.)*"|'[^'\n]*'/y], ["property", /[\w.-]+(?=\s*[:=])/y], ["number", /\b\d[\d._]*\b|\b(?:true|false|null)\b/y]]);
	if (name === "html") return highlightHTML(code);
	return joined(tokenize(code, LANGUAGES[name] ?? LANGUAGES.other));
}

function byPatterns(code, patterns) {
	const result = [];
	for (let i = 0, plain = ""; i <= code.length; ) {
		const found = patterns.find(([, x]) => { x.lastIndex = i; return i < code.length && x.exec(code)?.[0]; });
		if (!found && i < code.length) { plain += code[i++]; continue; }
		if (plain) result.push({ text: plain });
		plain = "";
		if (i >= code.length) break;
		found[1].lastIndex = i;
		const [text] = found[1].exec(code);
		result.push({ text, kind: found[0] });
		i += text.length;
	}
	return result;
}

function highlightHTML(code) {
	const result = [];
	for (const part of code.split(/(<!--[^]*?-->|<(script|style)\b[^>]*>[^]*?<\/\2>|<\/?[a-zA-Z][^>]*>)/gi).filter((x, i) => i % 3 !== 2 && x)) {
		if (part.startsWith("<!--")) result.push({ text: part, kind: "comment" });
		else if (/^<(script|style)\b[^>]*>[^]*<\/\1>$/i.test(part)) {
			const [, open, inner, close] = part.match(/^(<[^>]*>)([^]*)(<\/[^>]*>)$/);
			result.push(...tagOf(open), ...highlight(inner, /^<style/i.test(open) ? "css" : /json|importmap/.test(open) ? "json" : "js"), ...tagOf(close));
		}
		else if (/^<\/?[a-zA-Z][\w:.-]*[^>]*>$/.test(part)) result.push(...tagOf(part));
		else result.push({ text: part });
	}
	return result;

	function tagOf(tag) {
		const [, open, name, rest, close] = tag.match(/^(<\/?)([\w:.-]+)([^]*?)(\/?>)$/);
		return [{ text: open, kind: "mark" }, { text: name, kind: "tag" }, ...byPatterns(rest, [["string", /"[^"]*"|'[^']*'/y], ["property", /[\w:@.-]+/y]]), { text: close, kind: "mark" }];
	}
}

const STRING = /"(?:[^"\\\n]|\\.)*"?|'(?:[^'\\\n]|\\.)*'?/y;
const NUMBER = /(?<![\w$])(?:0[xob][\da-f_]+|\d[\d_]*(?:\.\d+)?(?:e[+-]?\d+)?)n?(?:px|em|rem|%|ms|s|vh|vw|fr|deg)?\b/iy;
const NAME = /[a-zA-Z_$\u0080-\uffff][\w$\u0080-\uffff]*/y;
const REGEX = /\/(?![*/])(?:[^\\/[\n]|\\.|\[(?:[^\]\\\n]|\\.)*\])+\/[a-z]*/y;
const SPACE = /\s+/y;

function tokenize(code, { keywords, comment, name: own_name, is_jsx, is_command }) {
	const result = [];
	let i = 0;
	const read = x => { x.lastIndex = i; return x.exec(code)?.[0]; };
	const add = (text, kind) => { result.push({ text, kind }); i += text.length; };
	const last = () => { for (let j = result.length; j--; ) if (result[j].text.trim() && result[j].kind !== "comment") return result[j]; };
	// Whether a value ends before this, so < and / are operators
	const isAfterValue = () => { const x = last(); return Boolean(x) && (x.kind === "number" || x.kind === "string" || x.kind === "regex" || /[)\]}]$/.test(x.text) && x.kind !== "mark" || !x.kind && /[\w$]$/.test(x.text) || x.kind === "call" || x.kind === "value" || x.kind === "type"); };

	function script(end) {
		let depth = 0;
		while (i < code.length) {
			let text;
			if (text = read(SPACE)) add(text);
			else if (text = read(comment)) add(text, "comment");
			else if (code[i] === "`") template();
			else if (text = read(STRING)) add(text, "string");
			else if (text = read(NUMBER)) add(text, "number");
			else if (is_jsx && code[i] === "/" && !isAfterValue() && !/[)\]]$/.test(last()?.text) && (text = read(REGEX))) add(text, "regex");
			else if (is_jsx && /^<(?:[a-zA-Z][\w.:-]*(?:[\s/>]|$)|>)/.test(code.slice(i, i + 60)) && !isAfterValue() && !/^<\w+(?:,|\s+extends\b|>\s*\()/.test(code.slice(i, i + 60))) element();
			else if (text = read(own_name ?? NAME)) {
				const previous = last();
				const next = code.slice(i + text.length).match(/^\s*(.)/)?.[1];
				const is_property = previous?.text === "." || previous?.text === "?.";
				const kind = is_command ? (!previous || /[\n;|&]\s*$/.test(code.slice(0, i))) && !keywords.has(text) ? "call" : keywords.has(text) ? "keyword" : /^--?\w/.test(text) ? "property" : undefined
					: keywords.has(text) && !is_property && !(is_jsx && next === ":" && text !== "default") ? "keyword" : VALUES.has(text) ? "value" : next === "(" ? "call" : /^[A-Z]/.test(text) && is_jsx ? "type" : !is_jsx && next === ":" ? "property" : undefined;
				add(text, kind);
			}
			else {
				if (code[i] === "{") depth++;
				if (code[i] === "}" && depth-- === 0 && end) return;
				add(code[i] === "?" && code[i + 1] === "." ? "?." : code[i], "mark");
			}
		}
	}

	function template() {
		let begin = i++;
		const flush = () => { const text = code.slice(begin, i); i = begin; if (text) add(text, "string"); };
		while (i < code.length) {
			if (code[i] === "\\") i += 2;
			else if (code[i] === "`") { i++; break; }
			else if (code[i] === "$" && code[i + 1] === "{") {
				flush();
				add("${", "mark");
				script(true);
				if (i < code.length) add("}", "mark");
				begin = i;
			}
			else i++;
		}
		i = Math.min(i, code.length);
		flush();
	}

	function element() {
		add("<", "mark");
		let text = read(/[\w.:-]+/y);
		if (text) add(text, "tag");
		while (i < code.length) { // the attributes
			if (text = read(SPACE)) add(text);
			else if (text = read(/\/\*[^]*?\*\/|\/\/.*/y)) add(text, "comment");
			else if (code.startsWith("/>", i)) { add("/>", "mark"); return; }
			else if (code[i] === ">") { add(">", "mark"); break; }
			else if (code[i] === "{") { add("{", "mark"); script(true); if (i < code.length) add("}", "mark"); }
			else if (text = read(/"[^"]*"?|'[^']*'?/y)) add(text, "string");
			else if (text = read(/[\w:-]+/y)) add(text, "property");
			else add(code[i], "mark");
		}
		while (i < code.length) { // what is in it
			if (code.startsWith("</", i)) {
				add("</", "mark");
				if (text = read(/[\w.:-]+/y)) add(text, "tag");
				if (text = read(/\s*>/y)) add(text, "mark");
				return;
			}
			if (code[i] === "{") { add("{", "mark"); script(true); if (i < code.length) add("}", "mark"); }
			else if (code[i] === "<" && /[a-zA-Z>]/.test(code[i + 1] ?? "")) element();
			else add(read(/[^<{]+|</y), "content");
		}
	}

	script(false);
	return result;
}

// The neighbors of the same kind are one
function joined(tokens) {
	const result = [];
	for (const { text, kind } of tokens) {
		const last = result.at(-1);
		if (last && (last.kind === kind || !text.trim() && last.kind === "mark")) last.text += text;
		else result.push({ text, kind });
	}
	return result;
}

/*
	The live examples. Each one runs in its own frame, see live.html, and runs again while its code is changed. As it is a hot reload, the
	components keep their state. The code that is in the page is shown until this is loaded, and also when the page is opened from a disk.
*/

const page = new URL("live.html", import.meta.url).href;
const { imports, sources, name, entry, names, default_name } = {"imports":{"lilact":"./libraries/lilact.js","react":"./lilact/lilact.react.min.js","react-dom":"./lilact/lilact.react.min.js","react-dom/client":"./lilact/lilact.react.min.js","react/jsx-runtime":"./lilact/lilact.react.min.js"},"name":"lilact","sources":[],"names":["PureComponent","HTMLComponent","flushSync","act","createComponent","createRoot","createPortal","cloneComponent","cloneElement","render","pauseUpdates","resumeUpdates","memo","createElement","Component","RootComponent","hydrateRoot","useHook","useState","useCallback","useContext","useSyncExternalStore","useId","useTransition","useLocalStorage","useRef","useLayoutEffect","useEffect","useInsertionEffect","useMemo","useActionState","useReducer","useDeferredValue","useImperativeHandle","useDebugValue","useOptimistic","useFormStatus","useEffectEvent","createContext","use","startTransition","StrictMode","Profiler","Activity","Portal","isValidComponent","isValidElement","findDOMNode","Fragment","createRef","forwardRef","getComponentUnderPointer","isEmpty","shallowEqual","deepEqual","isClass","isAsync","isThenable","isError","toBool","Children","Spinner","ErrorBoundary","Suspense","DragHandle","SplitPane","Transition","CSSTransition","SwitchTransition","TransitionGroup","HashRouter","Navigate","Link","NavLink","Route","Routes","useLocation","useNavigate","useSearchParams","useMatch","useParams","Outlet","Provider","useStore","useDispatch","useSelector","connect","combineReducers","resetTimers","pauseTimers","resumeTimers","setTimeout","setInterval","clearTimeout","clearInterval","grabTimers","releaseTimers","timeoutPromise","animationFramePromise","require","run","lazy","runScripts","openInspector","asError","traceError","globalErrorHandler","error","checkTypes","typeErrorHandler","renderToString","renderToStaticMarkup","renderPage","server"],"default_name":"server"}; // only these files are given to a frame, whatever it asks for

const settings = { name, entry, default_name, has_libraries: Object.keys(imports).length > 5 };
async function textOf(path, times = 3) { // a connection can fail once
	try {
		const response = await fetch(new URL(path, import.meta.url));
		if (response.ok) return await response.text();
	}
	catch { /* it is told below */ }
	if (times === 1) throw new Error(`${path} can't be loaded.`);
	await new Promise(resolve => setTimeout(resolve, 400));
	return textOf(path, times - 1);
}
let loaded, package_sources;
const loadModules = () => loaded ??= Promise.all(Object.entries(imports).map(async ([x, url]) => [x, { url, text: /^https?:/.test(url) ? undefined : await textOf(url) }])).then(Object.fromEntries).catch(error => { loaded = undefined; throw error; }); // so the next example tries it again
const loadSources = code => entry && (code.includes(name) || names.some(x => code.includes(x))) ? package_sources ??= Promise.all(sources.map(async x => [x, await textOf(`source/${x}`)])).then(Object.fromEntries).catch(error => { package_sources = undefined; throw error; }) : undefined;

/**
 * Makes a frame for an example. Where the page can be edited, the frame is closed: what runs in it can't read what the page keeps, and
 * can't ask the server for anything.
 */
function makeFrame(id, title) {
	const view = Object.assign(document.createElement("iframe"), { title, name: String(id), src: page });
	if (document.documentElement.dataset.edit !== undefined) view.setAttribute("sandbox", "allow-scripts allow-forms allow-modals allow-popups");
	return view;
}
// Safari takes the window whose function is still running for the sender. So nothing can come after "return" here, as such a call ends the function first.
function tell(target, message) { target?.postMessage(message, "*"); }
const showProblem = ({ problem }, text) => { problem.textContent = text; problem.hidden = !text; };
async function run(view, code, is_changed = false) {
	const sources = await loadSources(code);
	tell(view.contentWindow, { scheme: schemeNow(), code, sources, is_changed });
}

const runIn = (box, is_changed) => run(box.view, box.input.value, is_changed).catch(error => showProblem(box, error.message));

const boxes = new Map;
const schemeNow = () => document.documentElement.dataset.theme || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
new MutationObserver(() => { for (const x of boxes.values()) tell(x.view.contentWindow, { scheme: schemeNow() }); }).observe(document.documentElement, { attributeFilter: ["data-theme"] });

addEventListener("message", ({ data, source }) => {
	const box = boxes.get(data?.lilactDoc);
	if (!box || source !== box.view.contentWindow) return;
	if (data.begins) loadModules().then(modules => tell(source, { modules, settings }), error => showProblem(box, error.message));
	if (data.ready) runIn(box);
	if (data.height !== undefined) box.view.style.height = `${Math.min(1200, data.height)}px`;
	if (data.error !== undefined) showProblem(box, data.error ? `${data.error.message}${data.error.line !== undefined ? ` (line ${data.error.line + 1})` : ""}` : "");
});

const escape = text => text.replace(/[&<>]/g, x => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[x]);
const colored = (code, language) => highlight(code, language).map(({ text, kind }) => kind ? `<span class="${kind}">${escape(text)}</span>` : escape(text)).join("");

function start(element) {
	const id = boxes.size + 1;
	const { language, options = "" } = element.dataset;
	const own_code = element.querySelector(".code");
	const shown = own_code.querySelector("pre code");
	const code = shown.textContent.replace(/\n$/, "");

	const view = makeFrame(id, "The result of the example");
	const problem = Object.assign(document.createElement("p"), { className: "problem", hidden: true });
	problem.setAttribute("role", "status");
	const input = Object.assign(document.createElement("textarea"), { value: code, rows: 1, spellcheck: false, autocapitalize: "off", autocomplete: "off", readOnly: options.includes("fixed") });
	input.setAttribute("aria-label", "The code of the example. Press Escape and then Tab to leave it.");
	const box = { view, input, problem };
	boxes.set(id, box);

	element.prepend(view);
	element.append(problem);
	element.classList.add("is-running");
	if (options.includes("hide")) { own_code.hidden = true; return; }
	if (input.readOnly) return;

	own_code.classList.add("editable");
	own_code.querySelector("pre").append(input);
	let timeout, is_leaving = false;
	input.addEventListener("input", () => {
		shown.innerHTML = `${colored(input.value, language)}\n`;
		clearTimeout(timeout);
		timeout = setTimeout(() => runIn(box), 250);
	});
	input.addEventListener("keydown", event => {
		if (event.key === "Escape") { is_leaving = true; return; }
		if (event.key === "Tab" && !event.shiftKey && !is_leaving && !event.ctrlKey && !event.altKey) { event.preventDefault(); document.execCommand("insertText", false, "  "); }
		else if (event.key === "Enter" && !event.isComposing) {
			event.preventDefault();
			const line = input.value.slice(0, input.selectionStart).split("\n").at(-1);
			document.execCommand("insertText", false, `\n${line.match(/^\s*/)[0]}${/[({[>]$/.test(line.trimEnd()) && /[({[]$/.test(line.trimEnd()) ? "  " : ""}`);
		}
		else if (event.key !== "Shift") is_leaving = false;
	});
	input.addEventListener("blur", () => { is_leaving = false; });
}

const observer = new IntersectionObserver(entries => {
	for (const x of entries) if (x.isIntersecting) { observer.unobserve(x.target); start(x.target); }
}, { rootMargin: "400px" });
const watch = from => { for (const x of from.querySelectorAll("[data-live]:not(.is-running)")) observer.observe(x); };
watch(document);

/**
 * Runs an example without showing it, for the editor. Gives its text, or what is wrong.
 *
 * The example can come from an assistant, so it can't send anything away: its frame loads only what the options `imports` have, and as
 * it is inside of a second frame, whose policy allows only live.html, it can't leave for another address either.
 */
function tryExample(code, { signal, time = 15000 } = {}) {
	return new Promise(resolve => {
		const from = [...new Set(Object.values(imports).filter(x => /^https?:/.test(x)).map(x => new URL(x).origin))];
		const outer = Object.assign(document.createElement("iframe"), { title: "", tabIndex: -1, srcdoc: `<!doctype html><meta http-equiv="Content-Security-Policy" content="default-src 'none'; frame-src ${page.replace(/[;,"'&<\s]/g, encodeURIComponent)}">` });
		Object.assign(outer.style, { position: "fixed", left: "-2000px", top: 0, width: "800px", height: "600px", border: 0, visibility: "hidden" });
		outer.setAttribute("aria-hidden", "true");
		let view;
		const finish = result => { clearTimeout(timeout); outer.remove(); resolve(result); };
		const listen = ({ data, source }) => {
			if (!view || source !== view.contentWindow || !data) return;
			if (data.begins) loadModules().then(modules => tell(source, { modules, settings }), error => finish({ error: { message: error.message } }));
			if (data.ready) run(view, code).catch(error => finish({ error: { message: error.message } }));
			if (data.error) finish({ error: { message: String(data.error.message).slice(0, 500), line: Number.isInteger(data.error.line) ? data.error.line : undefined } });
			else if (data.error === null) setTimeout(finish, 150, { text: String(data.text ?? "") }); // an effect can still fail
		};
		const timeout = setTimeout(finish, time, { error: { message: "It didn't finish." } });
		signal?.addEventListener("abort", () => finish({ error: { message: "It was stopped." } }));
		outer.addEventListener("load", () => {
			if (view) return;
			outer.contentWindow.addEventListener("message", listen);
			view = outer.contentDocument.createElement("iframe");
			view.setAttribute("sandbox", "allow-scripts");
			Object.assign(view, { name: `try-${crypto.randomUUID()}`, width: 800, height: 600, src: `${page}#${encodeURIComponent(JSON.stringify({ from }))}` });
			outer.contentDocument.body.append(view);
		});
		document.body.append(outer);
	});
}
/** Runs the examples again with the changed code of the package. The components keep their state, if their hooks are the same. */
function refresh() {
	package_sources = undefined;
	for (const box of boxes.values()) if (box.view.isConnected) runIn(box, true);
}
globalThis.lilactDocLive = { watch, tryExample, refresh }; // for the editor
