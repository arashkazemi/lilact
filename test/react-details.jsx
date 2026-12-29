/*
	The rules of React that are easy to miss: the effects of what is hidden, the order in separate updates, the older methods of the
	classes, and the events that don't bubble in the browser. They are compared as the ones in react-cases.jsx.
*/
import {
	Activity, Component, Fragment, Suspense, cloneElement, createContext, createElement, createRef, forwardRef, memo, use, useCallback, useContext,
	useEffect, useImperativeHandle, useLayoutEffect, useReducer, useRef, useState, useSyncExternalStore
} from "react";
import { createPortal, flushSync } from "react-dom";

const later = (value, ms) => new Promise(resolve => setTimeout(resolve, ms, value));

// These log all that happens to a component.
function makeParts(log)
{
	const Part = ({ name, value, children }) => {
		useLayoutEffect(() => { log("layout", name); return () => log("- layout", name); }, [value]);
		useEffect(() => { log("effect", name); return () => log("- effect", name); }, [value]);
		return <p ref={useCallback(x => log("ref", name, Boolean(x)), [])}>{children}</p>;
	};
	class Old extends Component {
		componentDidMount() { log("mount", this.props.name); }
		componentDidUpdate() { log("update", this.props.name); }
		componentWillUnmount() { log("unmount", this.props.name); }
		render() { return this.props.children ?? null; }
	}
	return { Part, Old };
}

class Boundary extends Component {
	state = {};
	static getDerivedStateFromError(error) { return { error }; }
	render() { return this.state.error?.message ?? this.props.children; }
}

const dispatch = (element, event) => element.dispatchEvent(event);

export const details = {
	async "Activity: the effects, refs and classes in what is hidden"({ draw, log, wait }) {
		const { Part, Old } = makeParts(log);
		const Handle = forwardRef(({ value }, ref) => { useImperativeHandle(ref, () => ({ value }), [value]); return null; });
		const handle = createRef();
		const App = ({ mode, value }) => <Activity mode={mode}><Part name="a" value={value}><Old name="old"><Part name="b"/></Old></Part><Handle ref={handle} value={value}/></Activity>;

		for (const [mode, value] of [["visible", 1], ["hidden", 1], ["hidden", 2], ["visible", 2], ["visible", 3], ["hidden", 3], ["visible", 4], ["hidden", 4]]) {
			log("|", mode, value);
			await draw(<App mode={mode} value={value}/>);
			await wait(150); // the hidden ones are updated later
			log(handle.current?.value);
		}
		await draw(null);

		log("| hidden from the beginning");
		await draw(<App mode="hidden" value={1}/>); await wait(150);
		await draw(<App mode="visible" value={1}/>);
		await draw(null);
	},

	async "Activity: inside each other"({ draw, log, wait }) {
		const { Part } = makeParts(log);
		const modes = ["visible", "hidden"];
		for (const [outer, inner] of ["00", "10", "11", "01", "00", "11", "00", "01", "11", "10", "00"]) {
			log("|", outer, inner);
			await draw(<Activity mode={modes[outer]}><Part name="outer"/><Activity mode={modes[inner]}><Part name="inner"/></Activity></Activity>);
			await wait(150);
		}
	},

	async "Activity: states, stores and children that change while they are hidden"({ draw, log, wait, root }) {
		const { Part } = makeParts(log);
		const listeners = new Set;
		let value = 0, setCount;
		const change = next => { value = next; for (const f of listeners) f(); };
		const subscribe = f => { listeners.add(f); log("subscribe"); return () => { listeners.delete(f); log("unsubscribe"); }; };
		const Counter = () => {
			const [count, set] = useState(0);
			setCount = set;
			useEffect(() => { log("on", count); return () => log("off", count); }, [count]);
			return <b>{count}{useSyncExternalStore(subscribe, () => value)}</b>;
		};
		const App = ({ mode, list }) => <Activity mode={mode}><Counter/>{[...list].map(x => <Part key={x} name={x}/>)}</Activity>;

		await draw(<App mode="visible" list="ab"/>);
		await draw(<App mode="hidden" list="ab"/>);
		setCount(5); change(3); await wait(200);
		await draw(<App mode="hidden" list="bc"/>); await wait(200);
		await draw(<App mode="visible" list="cbd"/>);
		log(root.textContent);
		change(4); await wait();
	},

	async "Suspense: the effects, refs and classes beside what is waiting"({ draw, log, wait, pages, root }) {
		const { Part, Old } = makeParts(log);
		const Wait = ({ children, name }) => <Suspense minDelay={0} minShowTime={0} fallback={<Part name={`fallback ${name}`}/>}>{children}</Suspense>;
		const loaded = {};
		let setPage;
		const Page = () => {
			const [page, set] = useState(0);
			setPage = set;
			return <Part name="page" value={page}>{page ? use(loaded[page] ??= later(`page ${page}`, 80)) : "none"}</Part>;
		};
		await draw(<Wait name="one"><Part name="before"/><Old name="old"><Page/></Old><Part name="after"/></Wait>);
		log("| again");
		setPage(1); await wait(800);
		log(root.textContent);

		log("| from the beginning");
		await draw(null);
		const first = later("first", 80);
		const First = () => <Part name="first">{use(first)}</Part>;
		await draw(<Wait key="two" name="two"><Wait name="three"><Part name="a"/><Old name="b"/><First/></Wait></Wait>);
		await wait(800);
		log(root.textContent);

		log("| removed while it waits");
		await draw(null);
		const Never = () => use(later(0, 1e6));
		await draw(<Wait key="four" name="four"><Part name="c"/><Old name="d"/><Never/></Wait>); await wait(400);
		await draw(null);
		pages.keep(0);
	},

	async "Suspense: without one, the page stays as it is until it is ready"({ draw, log, wait, root }) {
		const { Part } = makeParts(log);
		const loaded = [];
		let setPage;
		const Page = () => {
			const [page, set] = useState(0);
			setPage = set;
			return <Part name="page" value={page}>{page ? use(loaded[page] ??= page < 3 ? later(`page ${page}`, 60) : Promise.reject(new Error("refused"))) : "none"}</Part>;
		};
		await draw(<main><Part name="before"/><Page/></main>);
		for (const page of [1, 2, 3]) {
			setPage(page); await wait(20);
			log("|", page, root.textContent);
			await wait(150);
			log(root.textContent);
			if (page === 2) await draw(<Boundary><Page/></Boundary>);
		}
	},

	async "effects: the children are first, also when they are updated separately"({ draw, log, wait }) {
		const setters = [];
		const Node = ({ name, children }) => {
			const [value, set] = useState(0);
			setters[name] = set;
			useLayoutEffect(() => { log("layout", name); return () => log("- layout", name); }, [value]);
			useEffect(() => { log("effect", name); return () => log("- effect", name); }, [value]);
			return <p>{value}{children}</p>;
		};
		await draw(<Node name={0}><Node name={1}><Node name={2}/></Node><Node name={3}/></Node>);
		for (const order of ["02", "20", "13", "31", "3210", "0123"]) {
			log("|", order);
			setTimeout(() => { for (const x of order) setters[x](n => n + 1); });
			await wait(30);
		}
	},

	async "effects: a timer of a layout effect is before the effects of the next update"({ draw, log, wait }) {
		let set;
		const App = () => {
			const [n, setN] = useState(0);
			set = setN;
			useLayoutEffect(() => () => { setTimeout(() => log("timer", n)); }, [n]);
			useEffect(() => { log("effect", n); }, [n]);
			return n;
		};
		await draw(<App/>); await wait(100);
		for (const n of [1, 2, 3]) { set(n); await wait(50); }
	},

	async "effects: what a layout effect changes is never drawn before it"({ draw, log, root }) {
		const App = () => {
			const [width, set] = useState(null);
			const ref = useRef();
			useLayoutEffect(() => { set(ref.current.offsetWidth); }, []);
			return <p ref={ref}>{width === null ? "not measured" : "measured"}</p>;
		};
		const seen = [];
		const observer = new MutationObserver(() => seen.push(root.textContent));
		observer.observe(root, { childList: true, subtree: true, characterData: true });
		await draw(<App/>);
		observer.disconnect();
		log(seen[0]);
	},

	async "refs: a replaced function receives null, and a function that sets a state"({ draw, log, click }) {
		for (const name of ["a", "b"]) await draw(<p ref={x => { log(name, x?.tagName); }}/>);
		await draw(<p/>);
		const App = () => {
			const [element, set] = useState(null);
			const [n, setN] = useState(0);
			return <b ref={x => { set(x); }} onClick={() => setN(n + 1)}>{element?.tagName}{n}</b>;
		};
		await draw(<App/>);
		await click("b");
	},

	async "refs: they are given with the layout effects, before the ones of the parents"({ draw, log }) {
		const { Part, Old } = makeParts(log);
		const tag = name => x => { log("ref", name, x?.constructor.name.length > 0); };
		const one = tag("one"), two = tag("two");
		const App = ({ order }) => <Part name="top"><Old ref={one} name="one"><i ref={two}/></Old>{[...order].map(x => <Part key={x} name={x}/>)}</Part>;
		for (const order of ["ab", "bca", "a"]) { log("|", order); await draw(<App order={order}/>); }
		await draw(null);
	},

	async "state: set back to the same value isn't an update"({ draw, log, wait }) {
		let set, send;
		const Child = () => { log("child"); return null; };
		const App = () => {
			const [n, setN] = useState(0);
			const [m, sendM] = useReducer((_, next) => next, 0);
			set = setN; send = sendM;
			return <><Child/>{n}{m}</>;
		};
		await draw(<App/>);
		log("| same"); set(1); set(0); await wait(); send(1); send(0); await wait();
		log("| new"); set(1); send(2); await wait();
	},

	async "reducer: the one of the next render, and its errors"({ draw, log, wait }) {
		let send;
		const App = ({ step }) => {
			const [sum, dispatch] = useReducer((x, action) => { if (action === "fail") throw new Error("refused"); return x + step; }, 0);
			send = dispatch;
			return sum;
		};
		await draw(<Boundary><App step={1}/></Boundary>);
		send(); await draw(<Boundary><App step={10}/></Boundary>);
		send(); send(); await wait();
		try { send("fail"); } catch { log("thrown"); }
		await wait();
	},

	async "classes: the older methods"({ draw, log, wait }) {
		class Old extends Component {
			state = { n: 0 };
			UNSAFE_componentWillMount() { log("will mount"); }
			componentDidMount() { log("did mount"); }
			UNSAFE_componentWillReceiveProps(next) { log("will receive", this.props.x, next.x); if (next.x === 3) this.setState({ n: 9 }); }
			UNSAFE_componentWillUpdate(props, state) { log("will update", props.x, state.n); }
			componentDidUpdate(props, state) { log("did update", props.x, state.n); }
			componentWillUnmount() { log("will unmount"); }
			render() { log("render", this.state.n); return this.props.x; }
		}
		const ref = createRef();
		for (const x of [1, 2, 3]) await draw(<Old x={x} ref={ref}/>);
		ref.current.setState({ n: 1 }, () => log("callback")); await wait();
		await draw(null);
	},

	async "classes: snapshots, and the callbacks of setState"({ draw, log, wait, root }) {
		class Old extends Component {
			state = { n: 0 };
			getSnapshotBeforeUpdate() { return root.textContent; }
			componentDidUpdate(props, state, snapshot) { log("update", this.props.name, state.n, snapshot); }
			render() { return <p>{this.state.n}{this.props.children}</p>; }
		}
		const outer = createRef(), inner = createRef();
		const App = ({ text }) => <Old name="outer" ref={outer}>{text}<Old name="inner" ref={inner}/></Old>;
		await draw(<App text="a"/>); await draw(<App text="b"/>);
		outer.current.setState({ n: 1 }); outer.current.setState({ n: 2 }); await wait();
		outer.current.setState({ n: 3 }, () => log("callback of outer"));
		inner.current.setState({ n: 1 }, () => log("callback of inner"));
		await wait();
	},

	async "places: a fragment around everything keeps the state"({ draw }) {
		let count = 0;
		const Kept = ({ n }) => <b>{useState(n)[0]}</b>;
		const shapes = [
			n => <Kept n={n}/>, n => <><Kept n={n}/></>, n => [<Kept key="x" n={n}/>], n => <><><Kept n={n}/></></>,
			n => <Fragment key="q"><Kept n={n}/></Fragment>, n => <><Kept n={n}/><i/></>, n => <><i/><Kept n={n}/></>,
		];
		const App = ({ shape, n }) => shapes[shape](n);
		for (const [from, to] of ["01", "10", "12", "03", "31", "04", "41", "15", "56", "05"]) {
			await draw(null);
			await draw(<main><App shape={from} n={++count}/></main>);
			await draw(<main><App shape={to} n={++count}/></main>);
		}
		for (const [from, to] of ["01", "10", "30", "15"]) {
			await draw(null);
			await draw(<p>{shapes[from](++count)}</p>);
			await draw(<p>{shapes[to](++count)}</p>);
		}
	},

	async "events: the ones that don't bubble in the browser reach the parents"({ draw, log, root }) {
		const kinds = { img: ["Load", "Error"], input: ["Invalid"], details: ["Toggle"], dialog: ["Close", "Cancel"], video: ["Play", "TimeUpdate", "Resize", "Error"] };
		const all = name => Object.fromEntries(Object.values(kinds).flat().flatMap(kind => ["", "Capture"].map(phase => [`on${kind}${phase}`, event => {
			log(name, kind, phase, event.target.tagName, event.currentTarget.tagName);
			if (name === "middle" && kind === "Close" && !phase) event.stopPropagation();
		}])));
		for (const [Tag, list] of Object.entries(kinds)) {
			await draw(<section {...all("outer")}><div {...all("middle")}><Tag {...all("inner")}/></div></section>);
			for (const kind of list) { log("|", kind); dispatch(root.querySelector(Tag), new Event(kind.toLowerCase())); }
		}
	},

	async "events: one that is stopped on its way"({ draw, log, root }) {
		const App = ({ stop }) => <div onClickCapture={event => { log("capture"); if (stop) event.stopPropagation(); }} onClick={() => log("bubble")}>
			<button onClick={() => log("button")}/>
		</div>;
		for (const stop of [false, true]) { log("|", stop); await draw(<App stop={stop}/>); root.querySelector("button").click(); }
	},

	async "places: what others add to an element stays in its place"({ draw, root }) {
		const App = ({ list, children }) => <><ul>{[...list].map(x => <li key={x}>{x}</li>)}{children}</ul></>;
		await draw(<App list=""/>);
		const add = () => { const node = document.createElement("u"); root.querySelector("ul").append(node); };
		add();
		for (const list of ["ab", "abc", "xabc", "xaybc", "c", "", "ab"]) { await draw(<App list={list}/>); if (list === "abc" || list === "c") add(); }
		await draw(<App list="b">text</App>); add(); await draw(<App list="b">other text</App>);
		await draw(<App list="">{createPortal(<b/>, root.querySelector("ul"))}<i/></App>);
		await draw(<App list="a">{createPortal(<b/>, root.querySelector("ul"))}<i/></App>);
	},

	async "places: a list in any order"({ draw, root }) {
		const Pair = ({ x }) => <>{x}<i>{x}</i></>;
		const App = ({ list }) => <ul>{[...list].map((x, i) => x === "b" || x === "e" ? <Pair key={x} x={x}/> : x === "-" ? "text" : <li key={x}><input defaultValue={x}/></li>)}</ul>;
		let seed = 7;
		const random = n => (seed = seed * 16807 % 2147483647) % n;
		for (let i = 0; i < 40; i++) {
			const list = [..."abcdefgh-"].sort(() => random(3) - 1).slice(0, 2 + random(8)).join("");
			await draw(<App list={list}/>);
		}
		await draw(<App list="abcdefgh"/>);
		root.querySelectorAll("input")[2].focus();
		await draw(<App list="hgfedcba"/>);
	},

	async "hooks: they can't be called in an event or an effect"({ draw, log, click }) {
		const Theme = createContext("a");
		const calls = { useState, useContext: () => useContext(Theme), use: () => use(Theme), useEffect: () => useEffect(() => {}) };
		const attempt = where => { for (const [name, call] of Object.entries(calls)) try { call(); log(where, name); } catch { log(where, name, "error"); } };
		const App = () => { useEffect(() => attempt("effect"), []); return <button onClick={() => attempt("event")}/>; };
		await draw(<App/>);
		await click("button");
	},

	async "elements: flags that the browser doesn't know, or that belong to other elements"({ draw }) {
		await draw(<><p hidden download draggable selected checked multiple muted data-a aria-hidden contentEditable/><option selected/><video muted loop/></>);
		await draw(<><p hidden={false} download={false} draggable={false} data-a={false} aria-hidden={false}/><option selected={false}/><video muted={false} loop={false}/></>);
	},

	async "elements: cloneElement with what isn't given"({ draw, log }) {
		const ref = createRef();
		await draw(cloneElement(<p ref={ref} title="a"/>, { ref: undefined, title: undefined }));
		log(ref.current?.tagName);
		await draw(cloneElement(<p ref={ref} title="a"/>, { ref: null }));
		log(ref.current);
	},

	async "elements: the classes and the attributes are written as they are given"({ draw, log, root }) {
		await draw(<><p className=" a  b a "/><p className=""/><input/><input type="text"/><input type={undefined}/></>);
		log([...root.querySelectorAll("p")].map(x => JSON.stringify(x.className)), [...root.querySelectorAll("input")].map(x => x.hasAttribute("type")));
	},

	async "context: a Provider that is replaced by a component"({ draw }) {
		const Theme = createContext("default");
		const { Provider } = Theme;
		const Named = ({ value, children }) => createElement(Provider, { value: `${value}!` }, children);
		const Show = () => <b>{useContext(Theme)}</b>;
		await draw(<Provider value="one"><Show/><Named value="two"><Show/></Named></Provider>);
		await draw(<Provider value="three"><Show/><Named value="four"><Show/></Named></Provider>);
	},

	async "portals: into another document"({ draw, log, click, root }) {
		const frame = document.createElement("iframe");
		document.body.append(frame);
		const { body } = frame.contentDocument;
		const App = () => {
			const [n, set] = useState(0);
			return <div><button onClick={() => set(n + 1)}>{n}</button>{createPortal(<><b onClick={() => set(9)}>{n}</b><svg><path/></svg></>, body)}</div>;
		};
		await draw(<App/>);
		await click("button");
		log(body.innerHTML, body.firstChild.ownerDocument === frame.contentDocument);
		dispatch(body.firstChild, new frame.contentWindow.MouseEvent("click", { bubbles: true }));
		await draw(<App/>);
		log(body.innerHTML);
		await draw(null);
		log(body.innerHTML, root.innerHTML);
		frame.remove();
	},

	async "updates: the ones that are requested together are drawn in the order of the page"({ draw, log, wait }) {
		const place = document.createElement("div");
		const Part = ({ name }) => {
			const [node, set] = useState(null);
			useLayoutEffect(() => set(place), []);
			log(name, Boolean(node));
			return node && createPortal(<i>{name}</i>, node);
		};
		const Box = memo(({ children }) => <div>{children}</div>);
		await draw(<><Part name="a"/><Box><Box><Part name="b"/></Box><Part name="c"/></Box><Part name="d"/></>);
		await wait();
		log(place.textContent);
	},

	async "events: the listeners that are changed while an event is on its way"({ draw, log, click }) {
		const App = () => {
			const [n, set] = useState(0);
			const next = name => () => { log(name, n); flushSync(() => set(x => x + 1)); };
			return <section onClickCapture={next("capture")} onClick={() => log("section", n)}>
				<div onClick={n ? () => log("new one", n) : undefined}><button onClick={next("button")}>{n}</button></div>
			</section>;
		};
		await draw(<App/>);
		await click("button");
		await click("button");
	},

	async "elements: styles that are given or removed later"({ draw }) {
		for (const style of [null, { color: "red" }, null, { height: 1 }, undefined, { color: "blue" }]) await draw(<p style={style}/>);
	},

	async "fields: the default value of a number"({ draw, root, log }) {
		const App = ({ value }) => <input type="number" value={value} onChange={() => {}}/>;
		await draw(<App value=""/>);
		const input = root.querySelector("input");
		input.focus();
		for (const [typed, value] of [["5", 5], ["5.0", 5], ["7", 5], ["", ""]]) {
			input.value = typed;
			await draw(<App value={value}/>);
			log(input.value, input.defaultValue);
		}
	},
};
