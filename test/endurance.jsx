/*
	What a page does for a long time. Each part draws something in the root, and returns a function that uses it once and leaves it
	as it was. See endurance.mjs, which repeats it, and checks that nothing is left behind and that it doesn't become slower.
*/
import Lilact, {
	Activity, CSSTransition, Component, HashRouter, NavLink, Route, Routes, Suspense, createContext, createPortal, createRoot, flushSync, memo, use,
	useContext, useDeferredValue, useEffect, useId, useImperativeHandle, useLayoutEffect, useOptimistic, useParams, useReducer, useRef, useState,
	useSyncExternalStore, useTransition
} from "lilact";

const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
const Theme = createContext("light");

class Boundary extends Component {
	state = {};
	static getDerivedStateFromError(error) { return { error }; }
	render() { return this.state.error ? <i>{this.state.error.message}</i> : this.props.children; }
}

const listeners = new Set;
let value = 0;
const subscribe = f => { listeners.add(f); return () => listeners.delete(f); };
const change = next => { value = next; for (const f of listeners) f(); };

const Row = memo(({ id, isSelected }) => {
	const ref = useRef(null);
	const name = useId();
	const theme = useContext(Theme);
	const stored = useSyncExternalStore(subscribe, () => value);
	const [n, setN] = useState(0);
	useLayoutEffect(() => { ref.current.dataset.n = n; }, [n]);
	useEffect(() => { const f = () => {}; window.addEventListener("resize", f); return () => window.removeEventListener("resize", f); }, []);
	return <li ref={ref} className={`${theme} ${isSelected}`} style={{ order: id }} onClick={() => setN(n + 1)}><b id={name}>{id}</b>{stored} of {n}<input value={n} onChange={() => {}}/></li>;
});

const parts = {
	"lists: rows are added, moved, changed and removed"(root) {
		let send;
		const App = () => {
			const [{ rows, selected, theme }, dispatch] = useReducer((x, y) => ({ ...x, ...y }), { rows: [], selected: 0, theme: "light" });
			send = x => flushSync(() => dispatch(x));
			return <Theme.Provider value={theme}><ul>{rows.map(x => <Row key={x} id={x} isSelected={x === selected}/>)}</ul></Theme.Provider>;
		};
		root.render(<App/>);
		const rows = Array.from({ length: 60 }, (_, i) => i);
		return i => {
			send({ rows }); send({ selected: i % 60 }); send({ theme: "dark" }); change(i);
			send({ rows: [...rows].reverse() }); send({ rows: rows.filter(x => x % 3) });
			document.querySelector("li").click();
			send({ rows: [], theme: "light" });
		};
	},

	"roots: they are made and unmounted"() {
		return () => {
			const element = document.createElement("div");
			const root = createRoot(element);
			document.body.append(element);
			flushSync(() => root.render(<Theme value="dark">{[1, 2, 3].map(x => <Row key={x} id={x}/>)}{createPortal(<p>portal</p>, document.body)}</Theme>));
			root.unmount();
			element.remove();
		};
	},

	"Suspense, errors, portals and hidden parts"(root) {
		let set;
		const Wait = ({ promise }) => use(promise);
		const Bad = ({ is_bad }) => { if (is_bad) throw new Error("bad"); return "good"; };
		const Handle = ({ ref }) => { useImperativeHandle(ref, () => ({}), []); return null; };
		const App = () => {
			const [{ step, promise }, setStep] = useState({ step: 0 });
			set = setStep;
			return <>
				<Suspense minDelay={0} minShowTime={0} fallback={<b>wait</b>}>{promise && <Wait promise={promise}/>}</Suspense>
				<Boundary key={step}><Bad is_bad={step === 1}/></Boundary>
				<Activity mode={step === 1 ? "hidden" : "visible"}><Row id={1}/><Handle/></Activity>
				{step === 1 && createPortal(<Row id={2}/>, document.body)}
			</>;
		};
		root.render(<App/>);
		return async () => {
			set({ step: 1, promise: pause(1).then(() => "ready") });
			await pause(12);
			set({ step: 0 });
			await pause(1);
		};
	},

	"the router, transitions and optimistic states"(root) {
		let turn;
		const Page = () => {
			const { id } = useParams();
			const deferred = useDeferredValue(id);
			const [isPending, start] = useTransition();
			const [shown, add] = useOptimistic(id, (x, y) => x + y);
			const [is_in, setIn] = useState(true);
			turn = () => { setIn(!is_in); start(async () => { add("?"); await pause(1); }); };
			return <p>{id}{deferred}{String(isPending)}{shown}<CSSTransition in={is_in} timeout={1} classNames="x" unmountOnExit><b>in</b></CSSTransition></p>;
		};
		root.render(<HashRouter><NavLink to="/page/1">1</NavLink><Routes><Route path="/page/:id" element={<Page/>}/><Route path="*" element="home"/></Routes></HashRouter>);
		return async i => {
			history.replaceState(null, "", `#/page/${i % 5}`); window.dispatchEvent(new PopStateEvent("popstate")); window.dispatchEvent(new HashChangeEvent("hashchange"));
			await pause(2);
			turn?.(); await pause(8);
			history.replaceState(null, "", "#/"); window.dispatchEvent(new PopStateEvent("popstate")); window.dispatchEvent(new HashChangeEvent("hashchange"));
			await pause(2);
		};
	},

	"timers"() {
		return async () => {
			for (let i = 0; i < 50; i++) { clearTimeout(Lilact.setTimeout(() => {}, 1e5)); Lilact.setTimeout(() => {}, 0); }
			const id = Lilact.setInterval(() => {}, 1);
			await pause(3);
			Lilact.clearInterval(id);
		};
	},

	async "hot reload"(root) {
		const reload = i => Lilact.run(`import { useState } from "lilact"; const Inner = () => { const [n] = useState(5); return <i>{n}</i>; };
			export default function App() { const [n] = useState(5); return <p>${i}{n}<Inner/></p>; }`, "main.jsx");
		const { default: App } = reload(0);
		root.render(<App/>);
		await pause(20);
		return async i => {
			reload(i);
			await pause(1);
			const text = document.getElementById("root").textContent;
			if (text !== `${i}55`) throw new Error(`${text} instead of ${i}55`);
		};
	},
};

window.names = Object.keys(parts);

window.open_part = async name => {
	document.body.innerHTML = `<div id="root"></div>`;
	const step = await parts[name](createRoot("#root"));
	let count = 1;

	// Returns how long the quickest quarter of them take, as the others may wait for something else.
	window.repeat = async times => {
		const list = [];
		for (let i = 0; i < times; i++) {
			const start = performance.now();
			const result = step(count++);
			list.push(performance.now() - start);
			await result;
			if (i % 10 === 9) await pause(1); // the passive effects
		}
		await pause(150);
		return list.sort((a, b) => a - b)[times >> 2];
	};
};
