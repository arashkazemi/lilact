/*
	The same components, drawn by React and by Lilact. See react.mjs, which compares what they draw and log.

	Each case receives `draw(element)`, which draws in the same root and waits, `root`, `log`, `wait`, `pages`, `click(selector)` and
	`type(selector, text)`. After each of them, what is in the page is kept to be compared.
*/
import React, {
	Children, Component, Fragment, PureComponent, StrictMode, Suspense, cloneElement, createContext, createElement, createRef, forwardRef,
	isValidElement, lazy, memo, startTransition, use, useActionState, useCallback, useContext, useDeferredValue, useEffect, useImperativeHandle,
	useInsertionEffect, useLayoutEffect, useMemo, useOptimistic, useReducer, useRef, useState, useSyncExternalStore, useTransition
} from "react";
import { createPortal, useFormStatus } from "react-dom";

class Boundary extends Component {
	state = { error: null };
	static getDerivedStateFromError(error) { return { error }; }
	render() { return this.state.error ? <i>caught {this.state.error.message}</i> : this.props.children; }
}

const makeStore = value => {
	const listeners = new Set;
	return {
		listeners,
		get: () => value,
		set(next) { value = next; listeners.forEach(x => x()); },
		subscribe(f) { listeners.add(f); return () => listeners.delete(f); }
	};
};

// Lilact waits a little before it shows the fallback, and React does the same after it
const short = { minDelay: 0, minShowTime: 0 };

const later = (value, ms = 150) => new Promise(resolve => setTimeout(resolve, ms, value));

// The same numbers are given for the same seed, so both of the libraries draw the same things.
function makeRandom(seed)
{
	const random = n => {
		seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
		return (seed >>> 8) % n;
	};

	const shuffle = list => {
		for (let i = list.length - 1; i > 0; i--) {
			const j = random(i + 1);
			[list[i], list[j]] = [list[j], list[i]];
		}
		return list;
	};
	return { random, shuffle };
}

// Makes a form of random fields and attributes. The user changes them, and some of the changes are refused by the component.
function makeRandomForm(seed)
{
	const { random } = makeRandom(seed);
	const one = (...list) => list[random(list.length)];
	const attributes = () => Object.fromEntries([
		["disabled", [true, false, undefined]], ["readOnly", [true, false]], ["required", [true, false, null]], ["title", ["", "a", 0, undefined, null]],
		["spellCheck", [true, false, "false", undefined]], ["draggable", [true, false, undefined]], ["contentEditable", [false, undefined]], ["hidden", [true, false]],
		["tabIndex", [0, -1, undefined]], ["autoComplete", ["off", undefined]], ["aria-label", ["x", false, true, undefined]], ["data-x", [1, false, true, null]],
		["inert", [true, false]], ["maxLength", [20, undefined]], ["className", ["a b", undefined]], ["id", ["i", undefined]]
	].filter(() => !random(5)).map(([name, values]) => [name, one(...values)]));

	const Option = ({ value }) => <option value={value}>{value}</option>;
	const options = shape => {
		const list = [1, 2, "3", "d", "e"].filter(() => random(5)).map(x => one(<option key={x} value={x}>{`v${x}`}</option>, <option key={x}>{x}</option>, <Option key={x} value={x}/>, <option key={x} value={x} disabled>{x}</option>));
		const at = random(list.length + 1);
		return [list, [...list.slice(0, at), <optgroup key="group" label="g">{list.slice(at)}</optgroup>], <>{list}</>][shape];
	};
	const choice = () => one(1, 2, "2", "3", "d", "e", "none");
	const text = () => one("", "a", "b", "long text", "5", "1.5");

	// what a field is doesn't change, only its props
	const kinds = Array.from({ length: 5 }, () => [one("text", "number", "area", "checkbox", "one", "many"), random(2), random(3)]);
	const fixed = kinds.map(([, , shape]) => options(shape)); // if nobody controls a select, the browser decides what follows a removed option
	const Field = ({ kind, isControlled, props }) => {
		const { value, is_refused, ...others } = props;
		const [own, setOwn] = useState();
		const given = own ?? value;
		const onChange = isControlled ? e => { if (!is_refused) setOwn(kind === "checkbox" ? e.target.checked : kind === "many" ? [...e.target.selectedOptions].map(x => x.value) : e.target.value); } : undefined;
		if (kind === "checkbox") return <input type="checkbox" {...others} {...{ [isControlled ? "checked" : "defaultChecked"]: Boolean(given) }} onChange={onChange}/>;

		const all = { ...others, [isControlled ? "value" : "defaultValue"]: given, onChange };
		if (kind === "one" || kind === "many") return <select {...all} multiple={kind === "many"}/>;
		return kind === "area" ? <textarea {...all}/> : <input type={kind} {...all}/>;
	};

	const draw = () => <form>{kinds.map(([kind, isControlled, shape], i) => {
		const props = { ...attributes(), is_refused: !random(3) };
		if (kind === "one" || kind === "many") Object.assign(props, { value: kind === "one" ? choice() : [choice(), choice()], children: isControlled || kind === "many" ? options(shape) : fixed[i] });
		else props.value = kind === "number" ? one("", 0, 1, 2.5, "3") : text();
		return <Field key={i} {...{ kind, isControlled, props }}/>;
	})}</form>;

	const change = form => {
		const field = form.elements[random(form.elements.length)];
		const events = ["input"];
		if (!random(6)) return form.reset();
		if (field.disabled) return;
		if (field.type === "checkbox") return field.click();
		if (field.tagName === "SELECT") {
			const list = [...field.options].filter(x => !x.disabled && !x.parentNode.disabled);
			for (const x of field.multiple ? list : list.slice(random(list.length || 1)).slice(0, 1)) x.selected = field.multiple ? Boolean(random(2)) : true;
			events.push("change");
		}
		else Object.getOwnPropertyDescriptor(Object.getPrototypeOf(field), "value").set.call(field, String(one(7, 8.5, 12)));
		for (const type of events) field.dispatchEvent(new Event(type, { bubbles: true }));
	};

	const valuesOf = form => [...form.elements].map(x => x.options ? [...x.options].map(o => `${o.value}${o.selected ? "+" : ""}`).join(",") : [x.value, x.defaultValue, x.checked, x.defaultChecked].join("|")).join("  ");
	return { draw, change, valuesOf, random };
}

// Makes an app of random components, that are changed in random ways: by drawing other ones, or by setting their states.
function makeRandomApp(seed, log)
{
	const { random, shuffle } = makeRandom(seed);
	const [A, B] = [createContext("a"), createContext(0)];
	const setters = new Map;
	let count = 0;

	const useSetter = set => useEffect(() => {
		const name = `${log.length}${++count}`.padStart(9, "0"); // in the order that they are mounted
		setters.set(name, set); log("+");
		return () => { setters.delete(name); log("-"); };
	}, []);
	const Count = ({ children }) => { const [n, setN] = useState(0); useSetter(() => setN(x => x + 1)); return <span>{n}{useContext(A)}{children}</span>; };
	const Half = ({ children }) => { const [on, turn] = useReducer(x => !x, true); useSetter(turn); return on ? <><i>on</i>{children}</> : children; };
	const Kept = memo(({ value, children }) => <em>{value}{useContext(B)}{children}</em>);
	class Old extends Component { componentDidMount() { log("mount"); } componentWillUnmount() { log("unmount"); } render() { return <u>{this.props.children}</u>; } }

	const make = depth => {
		const kind = random(depth > 4 ? 4 : 15);
		const some = () => Array.from({ length: random(4) }, () => make(depth + 1));
		if (kind < 2) return kind ? false : null;
		if (kind < 4) return `t${random(5)}`;
		if (kind < 6) return createElement(["p", "b", "div"][random(3)], { className: random(2) ? `c${random(3)}` : undefined }, ...some());
		if (kind < 8) return createElement(Count, null, ...some());
		if (kind < 9) return createElement(Kept, { value: random(3) }, ...some());
		if (kind < 10) return createElement(Half, null, ...some());
		if (kind < 11) return createElement(Old, null, ...some());
		if (kind < 12) return createElement(A.Provider, { value: `v${random(3)}` }, ...some());
		if (kind < 13) return createElement(B.Provider, { value: random(3) }, ...some());
		const keys = shuffle([..."abcdefgh"].filter(() => random(3)));
		return keys.map(key => createElement([Count, "li", Old, Fragment][random(4)], { key }, key, random(3) ? make(depth + 1) : null));
	};

	const step = i => {
		if (!i || !random(3)) return createElement("main", null, make(0), make(0), make(0));
		const names = [...setters.keys()];
		for (let j = 0; j <= random(3); j++) setters.get(names[random(names.length || 1)])?.();
	};
	return { step, setters };
}

export const cases = {

	async "values that draw nothing, numbers and text"({ draw }) {
		const Empty = () => null;
		await draw(<p>{0}{null}{undefined}{false}{true}{""}{NaN}{12n}a {"b"}{["c", ["d", 1]]}<Empty/></p>);
		await draw(<><></><Empty/>text<b/>{[]}</>);
		await draw(null);
		await draw("only text");
		await draw([<b key="1">1</b>, <i key="2">2</i>]);
	},

	async "attributes and styles"({ draw }) {
		const props = { "data-a": 1, "aria-hidden": false, title: "t", tabIndex: 3, hidden: true };
		await draw(<div {...props} className="a b" style={{ width: 10, opacity: .5, "--x": 3, lineHeight: 2, marginTop: "1em" }}/>);
		await draw(<div className={undefined} style={{ width: 20, zIndex: 4 }} data-a={null} data-b={false} data-c=""/>);
		await draw(<label htmlFor="x">a<img alt="" src="data:," width={5}/><button disabled={false}>b</button><button disabled>c</button></label>);
		await draw(<svg viewBox="0 0 1 1"><path strokeWidth={2} d="M0 0" fillOpacity=".5"/><g className="g"/></svg>);
		await draw(<table><tbody><tr><td colSpan={2} rowSpan="1">x</td></tr></tbody></table>);
		await draw(<div dangerouslySetInnerHTML={{ __html: "<b>x</b>" }}/>);
	},

	async "state: batches, functions and lazy initial values"({ draw, click, log }) {
		const App = () => {
			const [a, setA] = useState(() => { log("init"); return 1; });
			const [b, setB] = useState("x");
			log("render");
			return <button onClick={() => { setA(a + 1); setA(x => x + 1); setB(x => x + "y"); setA(x => x * 10); }}>{a}{b}</button>;
		};
		await draw(<App/>);
		await click("button");
		await click("button");
	},

	async "state: the same value"({ draw, log, wait }) {
		const App = () => {
			const [n, setN] = useState(0);
			const [list, setList] = useState([1]);
			useLayoutEffect(() => { setN(5); setList(x => x); }); // before the page is looked at
			useEffect(() => { log(`effect ${n}`); });
			return <p>{n}{list}</p>;
		};
		await draw(<App/>); await wait(100);
	},

	async "state: set while rendering"({ draw, log, click, root }) {
		const Child = ({ name }) => { const [first] = useState(name); useEffect(() => { log("mount", name); return () => log("unmount", name); }, []); return <b>{first}</b>; };
		const App = ({ value }) => {
			const [last, setLast] = useState(value);
			const [changes, count] = useReducer(n => n + 1, 0);
			useEffect(() => { log("effect", last); }, [last]);
			useLayoutEffect(() => { log("layout", value, changes); });
			if (value !== last) { setLast(value); count(); return null; }
			return <p>{last}{changes}<Child name="child"/></p>;
		};
		await draw(<App value={1}/>);
		const { firstChild } = root;
		await draw(<App value={2}/>);
		await draw(<App value={2}/>);
		log(root.firstChild === firstChild);
		const Endless = () => { const [n, setN] = useState(0); setN(n + 1); return n; };
		class Stop extends Component { state = {}; static getDerivedStateFromError() { return { failed: true }; } render() { return this.state.failed ? "stopped" : this.props.children; } }
		await draw(<Stop><Endless/></Stop>);
		log.take().filter(x => x !== "").forEach(x => log(x));
	},

	async "state: set outside of the events"({ draw, wait }) {
		let set;
		const App = () => { const [n, setN] = useState(0); set = setN; return <p>{n}</p>; };
		await draw(<App/>);
		set(1); set(n => n + 1);
		await wait();
		setTimeout(() => { set(5); set(6); }, 5);
		await wait();
	},

	async "state: set while an effect runs"({ draw, log, wait, pages }) {
		const App = ({ to }) => {
			const [n, setN] = useState(0);
			useEffect(() => { if (n < to) setN(n + 1); });
			useLayoutEffect(() => { log(`shown ${n}`); }, [n]);
			return <p>{n}</p>;
		};
		await draw(<App to={3}/>); await wait(150);
		await draw(<App to={5}/>); await wait(150);
		pages.keep(1, 3);
	},

	async "reducer"({ draw, click }) {
		const reduce = (state, action) => action === "same" ? state : { n: state.n + action };
		const App = () => {
			const [{ n }, dispatch] = useReducer(reduce, 5, n => ({ n }));
			return <><b>{n}</b><button id="a" onClick={() => { dispatch(2); dispatch(3); }}/><button id="b" onClick={() => dispatch("same")}/></>;
		};
		await draw(<App/>);
		await click("#a");
		await click("#b");
	},

	async "effects: their order in mounts, updates and unmounts"({ draw, log }) {
		const Item = ({ name, value, children }) => {
			for (const [kind, hook] of [["insertion", useInsertionEffect], ["layout", useLayoutEffect], ["passive", useEffect]]) {
				hook(() => { log(`${kind} ${name} ${value}`); return () => log(`clean ${kind} ${name} ${value}`); }, [value]);
			}
			return <div>{name}{children}</div>;
		};
		const App = ({ value, both = true }) => <Item name="outer" value={value}><Item name="a" value={value}/>{both && <Item name="b" value="fixed"/>}</Item>;
		await draw(<App value={1}/>);
		const mounted = log.take();
		await draw(<App value={2}/>);
		const updated = log.take();
		await draw(<App value={2} both={false}/>);
		const removed = log.take();
		await draw(null);
		// Lilact runs the insertion effects after all of their cleanups
		for (const [step, list] of Object.entries({ mounted, updated, removed, unmounted: log.take() })) {
			for (const kind of ["insertion", "layout", "passive"]) {
				const found = list.filter(x => x.includes(kind));
				log(step, (kind === "insertion" ? found.sort() : found).join());
			}
		}
	},

	async "effects: dependencies"({ draw, log }) {
		const App = ({ a, b }) => {
			useEffect(() => { log(`none`); });
			useEffect(() => { log(`empty`); }, []);
			useEffect(() => { log(`a ${a}`); }, [a]);
			useEffect(() => { log(`both ${a} ${b}`); }, [a, b]);
			return null;
		};
		await draw(<App a={1} b={NaN}/>);
		await draw(<App a={1} b={NaN}/>);
		await draw(<App a={2} b={NaN}/>);
		await draw(<App a={2} b={0}/>);
	},

	async "memo hooks keep what they return"({ draw, log }) {
		const seen = [];
		const App = ({ a }) => {
			seen.push([useMemo(() => ({ a }), [a]), useCallback(() => a, [a]), useRef({ a })]);
			const [x, y] = [seen.at(-2), seen.at(-1)];
			if (x) log(x.map((v, i) => v === y[i]).join());
			return <p>{y[0].a}{y[1]()}{y[2].current.a}</p>;
		};
		await draw(<App a={1}/>);
		await draw(<App a={1}/>);
		await draw(<App a={2}/>);
	},

	async "keys: the elements are kept when they are moved"({ draw, root, log }) {
		const Item = ({ id }) => { const [first] = useState(id); useEffect(() => { log(`+${id}`); return () => log(`-${id}`); }, []); return <li>{first}</li>; };
		const lists = ["abcd", "dcba", "bxda", "x", "", "axb", "bacdefg", "gfedcab", "ga"];
		for (const list of lists) {
			const before = new Map([...root.querySelectorAll("li")].map(x => [x.textContent, x]));
			await draw(<ul>{[...list].map(x => <Item key={x} id={x}/>)}</ul>);
			log([...root.querySelectorAll("li")].map(x => before.get(x.textContent) === x ? "kept" : "new").join());
			log.push(log.take().sort().join());
		}
	},

	async "keys: lists that are beside each other"({ draw, root }) {
		const Field = ({ name }) => { const [first] = useState(name); return <i>{first}<input/></i>; };
		const list = (names, keyOf = (x, i) => i) => names.map((x, i) => <Field key={keyOf(x, i)} name={x}/>);
		await draw(<div>{list(["a1", "a2"])}{list(["b1", "b2"])}</div>);
		await draw(<div>{list(["a1"])}{list(["b1", "b2"])}</div>);
		await draw(<div>{list([])}{list(["b1", "b2", "b3"])}<Field key="1" name="alone"/></div>);
		await draw(<div>{list(["c", "d"], x => x)}{list(["d", "c"], x => x)}</div>);
		await draw(<div>{list(["d", "c"], x => x)}{list(["c"], x => x)}</div>);
		await draw(<div>{[list(["d", "c"], x => x), <p key="p"/>, list(["c"], x => x)]}</div>);
	},

	async "places: the type and the place decide what is kept"({ draw, click }) {
		const Count = ({ name }) => { const [n, setN] = useState(0); return <button className={name} onClick={() => setN(n + 1)}>{name}{n}</button>; };
		const Other = () => <Count name="other"/>;
		await draw(<div><Count name="a"/>{false}<Count name="b"/></div>);
		await click(".a"); await click(".b"); await click(".b");
		await draw(<div><Count name="a"/><hr/><Count name="b"/></div>);
		await draw(<div>{null}<hr/><Count name="b"/></div>);
		await draw(<div><Other/><hr/><p><Count name="b"/></p></div>);
		await draw(<section><Other/><hr/></section>);
		await draw(<section><Other key="k"/><hr/></section>);
	},

	async "places: fragments and lists"({ draw, click }) {
		const Count = ({ name }) => { const [n, setN] = useState(0); return <button className={name} onClick={() => setN(n + 1)}>{name}{n}</button>; };
		await draw(<><Fragment key="1"><Count name="a"/></Fragment><Fragment key="2"><Count name="b"/></Fragment></>);
		await click(".a"); await click(".b"); await click(".b");
		await draw(<><Fragment key="2"><Count name="b"/></Fragment><Fragment key="1"><Count name="a"/></Fragment></>);
		await draw(<>{[0, 1].map(x => <Fragment key={x}><i>{x}</i>{x > 0 && <Count name="c"/>}</Fragment>)}</>);
		await click(".c");
		await draw(<>{[0, 1, 2].map(x => <Fragment key={x}><i>{x}</i>{x > 0 && <Count name={"c" + x}/>}</Fragment>)}</>);
	},

	async "context: providers, defaults, and components that don't render"({ draw, log }) {
		const [A, B] = [createContext("a0"), createContext("b0")];
		const Leaf = () => { log("leaf"); return <b>{useContext(A)}{useContext(B)}</b>; };
		const Middle = memo(() => <Leaf/>);
		await draw(<Middle/>);
		const App = ({ a, b, c }) => <A.Provider value={a}><Middle/><B.Provider value={b}><Middle/><A.Provider value={c}><Leaf/></A.Provider></B.Provider></A.Provider>;
		await draw(<App a={1} b={2} c={3}/>); log.push(log.take().sort().join());
		await draw(<App a={1} b={2} c={4}/>); log.push(log.take().sort().join());
		await draw(<App a={5} b={2} c={4}/>);
		await draw(<App a={null} b={0} c=""/>);
	},

	async "context: Consumer"({ draw }) {
		const Theme = createContext("light");
		class Label extends Component { shouldComponentUpdate() { return false; } render() { return <Theme.Consumer>{x => <b>{x}</b>}</Theme.Consumer>; } }
		await draw(<Label/>);
		const App = ({ value }) => <Theme.Provider value={value}><Label/><Theme.Consumer>{x => [x, "!"].join("")}</Theme.Consumer></Theme.Provider>;
		await draw(<App value="dark"/>);
		await draw(<App value="blue"/>);
	},

	async "memo and PureComponent"({ draw, log }) {
		const Plain = memo(({ a }) => { log("memo"); return <b>{a}</b>; });
		const Custom = memo(({ a, b }) => { log("custom"); return <b>{a}{b}</b>; }, (x, y) => x.a === y.a);
		class Pure extends PureComponent { render() { log("pure"); return <i>{this.props.a}{this.props.style?.color}</i>; } }
		const style = { color: "red" };
		const App = ({ a, b }) => <><Plain a={a} style={style}/><Custom a={a} b={b}/><Pure a={a} style={style}/></>;
		await draw(<App a={1} b={1}/>);
		await draw(<App a={1} b={2}/>);
		await draw(<App a={2} b={3}/>);
	},

	async "PureComponent: its state"({ draw, log, wait }) {
		let app;
		class App extends PureComponent {
			state = { a: 1, b: { c: 2 } };
			render() { app = this; log("render"); return <p>{this.state.a}{this.state.b.c}</p>; }
		}
		await draw(<App/>);
		app.setState({ a: 1 }); await wait();
		app.setState({ a: 2 }); await wait();
		app.setState({ b: { c: 2 } }); await wait();
		app.forceUpdate(); await wait();
	},

	async "refs: objects, functions, createRef, and their order"({ draw, log }) {
		const object = createRef();
		log(object.current);
		class Field extends Component { input = createRef(); componentDidMount() { log(this.input.current.tagName); } render() { return <input ref={this.input}/>; } }
		const field = createRef();
		const App = ({ on }) => {
			useLayoutEffect(() => { log(`layout ${object.current?.tagName}`); });
			return <>{on && <p ref={object}>x</p>}<Field ref={field}/></>;
		};
		await draw(<App on/>);
		log(field.current instanceof Field);
		await draw(<App on={false}/>);
		log(object.current);
		const keep = node => { log(node ? `set ${node.tagName}` : "unset"); };
		await draw(<b ref={keep}/>);
		await draw(<b ref={keep}>1</b>);
		await draw(null);
	},

	async "refs: the element is already in the page"({ draw, log }) {
		const Field = forwardRef((props, ref) => { const own = useRef(null); useImperativeHandle(ref, () => ({ isReady: own.current?.isConnected })); return <i><b ref={own}/></i>; });
		class Old extends Component { componentDidMount() { log("mount", this.props.field.current.isReady); } render() { return this.props.children; } }
		const field = createRef();
		await draw(<div><p ref={x => { if (x) log("p", x.isConnected); }}><b ref={x => { if (x) log("b", x.isConnected); }}/></p><Old field={field}><Field ref={field}/></Old></div>);
	},

	async "refs: forwardRef and useImperativeHandle"({ draw, log }) {
		const Input = forwardRef((props, ref) => <input {...props} ref={ref}/>);
		const Handle = forwardRef(({ value }, ref) => { useImperativeHandle(ref, () => ({ read: () => value }), [value]); return <i/>; });
		const [a, b] = [createRef(), createRef()];
		const App = ({ value }) => { useEffect(() => { log(`${a.current.tagName} ${b.current.read()}`); }); return <><Input ref={a} title="t"/><Handle ref={b} value={value}/></>; };
		await draw(<App value={1}/>);
		await draw(<App value={2}/>);
		await draw(null);
		log([a.current, b.current].join());
	},

	async "class components: the lifecycle"({ draw, log, wait }) {
		let app;
		class App extends Component {
			static defaultProps = { b: "default" };
			static getDerivedStateFromProps(props, state) { return props.a !== state.last ? { last: props.a, changes: (state.changes ?? 0) + 1 } : null; }
			constructor(props) { super(props); this.state = { n: 0 }; log("constructor"); }
			componentDidMount() { log("mount"); }
			componentWillUnmount() { log("unmount"); }
			shouldComponentUpdate(props, state) { return state.n !== 2 || props.a !== this.props.a; }
			render() { app = this; return <p>{this.props.a}{this.props.b}{this.state.n}{this.state.changes}</p>; }
		}
		await draw(<App a={1}/>);
		await draw(<App a={2} b="given"/>);
		app.setState({ n: 1 }, () => log(`set ${app.state.n}`)); await wait();
		app.setState(s => ({ n: s.n + 1 })); await wait();
		app.setState((s, props) => ({ n: s.n + props.a })); await wait();
		app.setState(null); await wait();
		await draw(null);
	},

	async "error boundaries"({ draw, wait, log }) {
		let fail;
		const Bad = ({ on }) => { if (on) throw new Error("bad"); return <b>fine</b>; };
		const Late = () => { const [on, set] = useState(false); fail = set; useEffect(() => { if (on) throw new Error("late"); }); return <u>ok</u>; };
		await draw(<div><Boundary key="1"><Bad/></Boundary><Boundary key="2"><Bad on/></Boundary></div>);
		await draw(<div><Boundary key="1"><Bad on/></Boundary><Boundary key="3"><Boundary><Late/></Boundary></Boundary></div>);
		fail(true); await wait();
		const Fallback = () => { throw new Error("fallback"); };
		class Weak extends Component { state = {}; static getDerivedStateFromError() { return { failed: true }; } render() { return this.state.failed ? <Fallback/> : this.props.children; } }
		await draw(<Boundary key="4"><Weak><Bad on/></Weak></Boundary>);
	},

	async "Suspense, lazy and use"({ draw, wait, pages }) {
		const Late = lazy(async () => { await later(); return { default: ({ name }) => <b>late {name}</b> }; });
		await draw(<Suspense fallback="wait" {...short}><Late name="a"/></Suspense>);
		await wait(500);
		const [a, b] = [later("one"), later("two", 200)];
		const Reader = ({ from, name }) => { const [n] = useState(name); return <i>{n}{use(from)}</i>; };
		const Middle = memo(({ from }) => <Reader from={from} name="x"/>);
		await draw(<Suspense fallback="wait" {...short}><Middle from={a}/><Reader from={b} name="y"/></Suspense>);
		await wait(700);
		await draw(<Suspense fallback="wait" {...short}><Middle from={b}/></Suspense>);
		pages.keep(0, 1, 3, 4); // the content is replaced while it waits. React still keeps the older one, but hides it
	},

	async "use: contexts in conditions, and rejected promises"({ draw, wait }) {
		const Theme = createContext("light");
		const Reader = ({ on }) => <b>{on ? use(Theme) : "off"}</b>;
		await draw(<Theme.Provider value="dark"><Reader/><Reader on/></Theme.Provider>);
		await draw(<Theme.Provider value="blue"><Reader on/><Reader/></Theme.Provider>);
		const failed = later().then(() => { throw new Error("no"); });
		failed.catch(() => {});
		const Broken = () => <b>{use(failed)}</b>;
		await draw(<Boundary><Suspense fallback="wait" {...short}><Broken/></Suspense></Boundary>);
		await wait(500);
	},

	async "useSyncExternalStore"({ draw, wait, log }) {
		const [a, b] = [makeStore({ n: 1, other: 0 }), makeStore({ n: 7 })];
		const Reader = ({ store, id }) => { const n = useSyncExternalStore(store.subscribe, () => store.get().n); log(`render ${id}`); return <b>{id}{n}</b>; };
		const Child = ({ store }) => { useLayoutEffect(() => { store.set({ ...store.get(), n: 2 }); }, []); return null; };
		const App = ({ store }) => <><Reader store={store} id="x"/><Reader store={store} id="y"/></>;
		await draw(<App store={a}/>);
		a.set({ ...a.get(), n: 5 }); await wait();
		a.set({ ...a.get(), other: 1 }); await wait();
		await draw(<App store={b}/>);
		a.set({ n: 100 }); await wait();
		b.set({ n: 8 }); b.set({ n: 9 }); await wait();
		log([a, b].map(x => x.listeners.size).join());
		await draw(<><Reader store={b} id="z"/><Child store={b}/></>); // it changes before the reader subscribes
		await draw(null);
		log([a, b].map(x => x.listeners.size).join());
	},

	async "StrictMode"({ draw, click }) {
		const Count = () => { const [n, setN] = useState(0); return <button onClick={() => setN(n + 1)}>{n}</button>; };
		await draw(<StrictMode><Count/><p>x</p></StrictMode>);
		await click("button");
	},

	async "fields"({ draw, type, click, root, log }) {
		const App = () => {
			const [text, setText] = useState("a");
			const [on, setOn] = useState(false);
			const [choice, setChoice] = useState("2");
			log([text, on, choice].join());
			return <form>
				<input id="text" value={text} onChange={e => setText(e.target.value.toUpperCase())}/>
				<input id="box" type="checkbox" checked={on} onChange={e => setOn(e.target.checked)}/>
				<textarea id="area" defaultValue="free"/>
				<select id="select" value={choice} onChange={e => setChoice(e.target.value)}><option value="1">1</option><option value="2">2</option></select>
			</form>;
		};
		const values = () => log([...root.querySelectorAll("input,textarea,select")].map(x => x.type === "checkbox" ? x.checked : x.value).join());
		await draw(<App/>); values();
		await type("#text", "abc"); values();
		await click("#box"); values();
		await type("#select", "1"); values();
		await type("#area", "changed"); values();
	},

	async "events: their order, and stopping them"({ draw, click, log }) {
		const add = (name, stop) => e => { log(`${name} ${e.type} ${e.currentTarget.id} ${e.target.id}`); if (stop) e.stopPropagation(); };
		const App = ({ stop }) => <div id="a" onClick={add("bubble")} onClickCapture={add("capture")}>
			<div id="b" onClick={add("bubble", stop)}><button id="c" onClick={add("bubble")}><i id="d">x</i></button></div>
		</div>;
		await draw(<App/>);
		await click("#d");
		await draw(<App stop/>);
		await click("#d");
	},

	async "elements: cloneElement, createElement, Children and isValidElement"({ draw, log }) {
		const Box = ({ children, ...props }) => <div title={Object.keys(props).filter(x => x !== "key").join()}>{Children.map(children, (x, i) => isValidElement(x) ? cloneElement(x, { id: `n${i}` }) : <u>{x}</u>)}</div>;
		await draw(<Box a="1"><b className="k">1</b>{"text"}{[<i key="x">2</i>, 3]}</Box>);
		await draw(createElement("p", { title: "a" }, "x", createElement("b", null, "y")));
		await draw(cloneElement(<p title="a">old</p>, { lang: "en" }, "new", <b/>));
		log(Children.toArray([1, null, [2, "3"], false]).length, isValidElement("x"), isValidElement(<b/>), isValidElement({}));
		log(Children.only(<b title="only"/>).props.title);
	},

	async "elements: the props keep their identity"({ draw, log }) {
		const [style, list] = [{ color: "red" }, [1]];
		const seen = [];
		const Box = ({ style, list }) => { useEffect(() => { log("changed"); }, [style, list]); seen.push(style); return <p style={style}>{list}</p>; };
		await draw(<Box style={style} list={list}/>);
		await draw(<Box style={style} list={list}/>);
		log(seen.every(x => x === style));
	},

	async "portals"({ draw, click, log }) {
		const target = document.createElement("section");
		document.body.append(target);
		const App = ({ on }) => { const [n, setN] = useState(0); return <div>{on && createPortal(<b onClick={() => setN(n + 1)}>{n}</b>, target)}<button onClick={() => setN(n + 10)}>{n}</button></div>; };
		await draw(<App on/>); log(target.innerHTML);
		target.firstChild.click(); await click("button"); log(target.innerHTML);
		await draw(<App/>); log(target.innerHTML);
		await draw(<App on/>); log(target.innerHTML);
		await draw(null); log(target.innerHTML);
		target.remove();
	},

	async "transitions and deferred values end with the last value"({ draw, wait, click, pages }) {
		const App = () => {
			const [n, setN] = useState(0);
			const deferred = useDeferredValue(n);
			const [isPending, start] = useTransition();
			return <button onClick={() => { start(async () => { await later(); }); startTransition(() => setN(x => x + 1)); }}>{n}{deferred}{String(isPending)}</button>;
		};
		await draw(<App/>);
		await click("button"); await wait(300);
		pages.keep(0, 2);
	},

	async "removal: the order in classes and effects"({ draw, log, root }) {
		class Old extends Component { componentWillUnmount() { log(`old ${this.props.name}`, Boolean(root.querySelector("s"))); } render() { return <p ref={x => { if (!x) log(`ref ${this.props.name}`); }}>{this.props.children}</p>; } }
		const Item = ({ name, children }) => { useEffect(() => () => log(`passive ${name}`), []); useLayoutEffect(() => () => log(`layout ${name}`, Boolean(root.querySelector("s"))), []); return children ?? null; };
		await draw(<section><Item name="a"><Old name="b"><Item name="c"><s/></Item></Old><Item name="d"/></Item></section>);
		await draw(<section/>);
	},

	async "events: the focus, and fields that don't change"({ draw, type, click, root, log }) {
		const show = name => e => log(name, e.type, e.target.id, e.currentTarget.tagName);
		await draw(<div onFocus={show("parent")} onBlur={show("parent")} onFocusCapture={show("capture")}><input id="a" value="fixed" onChange={show("change")} onFocus={show("own")}/><input id="b" type="checkbox" checked={false} onChange={() => {}}/><button id="c"/></div>);
		root.querySelector("#a").focus(); root.querySelector("#c").focus();
		await type("#a", "other"); await click("#b");
		log(root.querySelector("#a").value, root.querySelector("#b").checked);
	},

	...Object.fromEntries([1, 2, 3, 4].map(part => [`random apps ${part}`, async ({ draw, log, wait }) => {
		for (let seed = part * 10; seed < part * 10 + 7; seed++) {
			const { step, setters } = makeRandomApp(seed, log);
			for (let i = 0; i < 12; i++) { const element = step(i); if (element) await draw(element); else await wait(); log.push(log.take().sort().join()); }
			await draw(null); log.take(); setters.clear();
		}
	}])),

	...Object.fromEntries([1, 2, 3].map(part => [`random forms ${part}`, async ({ draw, log, wait, root }) => {
		for (let seed = part * 10; seed < part * 10 + 8; seed++) {
			const form = makeRandomForm(seed);
			for (let i = 0; i < 9; i++) {
				if (!i || !form.random(3)) await draw(form.draw());
				else { form.change(root.firstChild); await wait(); }
				log(seed, i, form.valuesOf(root.firstChild));
			}
			await draw(null);
		}
	}])),

	async "elements that are not HTML"({ draw, log, root }) {
		const Icon = ({ to }) => createPortal(<g><circle r="1"/><foreignObject><p/><svg/></foreignObject></g>, to);
		await draw(<main><math display="block"><mi>x</mi><mfrac><mn>1</mn><mn>2</mn></mfrac></math><svg><title>a</title><foreignObject><div><math/></div></foreignObject></svg><a/></main>);
		const svg = root.querySelector("svg");
		await draw(<main><math display="inline"><mi>y</mi><msqrt/></math><svg><path/></svg><a><Icon to={svg}/></a></main>);
		for (const x of root.querySelectorAll("*")) log(x.localName, x.namespaceURI);
	},

	async "custom elements"({ draw, log, root }) {
		if (!customElements.get("x-item")) customElements.define("x-item", class extends HTMLElement {
			set data(value) { this.own = value; log("data", typeof value, value?.a); }
			get data() { return this.own; }
		});
		const handler = name => event => log(name, event.type, event.detail, event instanceof CustomEvent);
		const Item = props => <x-item {...props}><b/></x-item>;
		const send = () => { for (const type of ["ping", "myEvent", "click"]) root.firstChild.dispatchEvent(new CustomEvent(type, { detail: 5, bubbles: true })); };
		const data = { a: 1 };
		await draw(<Item data={data} other={3} style={{ color: "red" }} onping={handler("ping")} onmyEvent={handler("own")} onmyEventCapture={handler("capture")} onClick={e => log("click", e.type)}/>); send();
		await draw(<Item data={data} other="4" className="d" off={false} onping={handler("second")}/>); send();
		await draw(<Item data={{ a: 2 }} className="e" other={null} onping={null}/>); send();
		await draw(<x-unknown data-a="1" value="2" list={[1, 2]}/>);
	},

	async "memo: only the ref is changed"({ draw, log }) {
		class Klass extends Component { render() { return this.props.x; } }
		const same = (a, b) => a.x === b.x;
		const kinds = [memo(forwardRef(({ x }, ref) => <b ref={ref}>{x}</b>), same), memo(forwardRef(({ x }, ref) => <b ref={ref}>{x}</b>)), memo(Klass, same)];
		const refs = [createRef(), createRef()];
		const show = () => log(refs.map(x => x.current && (x.current.tagName ?? "component")));
		for (const Kind of kinds) {
			for (const ref of [refs[0], refs[1], refs[1], undefined, refs[0]]) { await draw(<Kind x="1" ref={ref}/>); show(); }
			await draw(null); show();
		}
	},

	async "forms: onInvalid also receives the ones of the fields"({ draw, log, root }) {
		const show = name => event => { event.preventDefault(); log(name, event.type, event.target.name); };
		await draw(<form onInvalid={show("form")}><fieldset><input name="a" required/><input name="b" required onInvalid={show("own")}/></fieldset></form>);
		root.firstChild.checkValidity(); log(log.take().sort());
	},

	async "styles: numbers, for every property"({ draw, log, root }) {
		const names = [...`inset insetInlineStart rowGap borderSpacing outlineOffset strokeWidth strokeDashoffset fillOpacity flexBasis flexGrow scrollMarginTop textUnderlineOffset
			marginInline paddingBlockStart blockSize maxInlineSize perspective columnWidth columnRuleWidth borderInlineStartWidth borderEndEndRadius backgroundPositionX gridAutoRows
			gridTemplateColumns objectPosition WebkitTextStrokeWidth WebkitLineClamp textDecorationThickness verticalAlign wordSpacing translate rotate orphans shapeMargin offsetDistance
			zoom gridColumnStart gridArea borderImageSlice flex order zIndex opacity lineHeight fontWeight tabSize columnCount aspectRatio animationIterationCount scale width --own`.split(/\s+/)];
		for (const value of [7, 0, "", null]) {
			await draw(<main>{names.map(x => <p key={x} style={{ [x]: value }}/>)}</main>);
			names.forEach((x, i) => log(x, value, root.firstChild.children[i].style.cssText));
		}
	},

	async "keys: a field that is moved keeps the focus"({ draw, log, root }) {
		const List = ({ items }) => <ul onFocus={() => log("focus")} onBlur={() => log("blur")}>{[...items].map(x => <li key={x}><input id={x} defaultValue="hello"/></li>)}</ul>;
		await draw(<List items="abcd"/>);
		const field = root.querySelector("#b");
		field.focus(); field.setSelectionRange(1, 3);
		for (const items of ["bacd", "acdb", "dbac", "xb", "bxyz"]) {
			await draw(<List items={items}/>);
			log(document.activeElement === field, field.selectionStart, field.selectionEnd);
		}
		await draw(<List items="x"/>);
		log(document.activeElement.tagName);
	},

	async "events: a disabled button"({ draw, log, root }) {
		const show = name => e => log(name, e.type);
		const Page = ({ disabled }) => <div onClick={show("parent")} onMouseDown={show("parent")}><button disabled={disabled} onClick={show("button")} onMouseDown={show("button")} onKeyDown={show("button")}><i/></button></div>;
		for (const disabled of [true, false]) {
			await draw(<Page disabled={disabled}/>);
			for (const event of [new MouseEvent("click", { bubbles: true }), new MouseEvent("mousedown", { bubbles: true }), new KeyboardEvent("keydown", { bubbles: true })]) root.querySelector("i").dispatchEvent(event);
		}
	},

	async "useDeferredValue: an initial value, functions, and quick changes"({ draw, log, wait }) {
		const App = ({ value }) => { const shown = useDeferredValue(value, "first"); useEffect(() => { log(typeof shown === "function" ? shown() : shown); }, [shown]); return null; };
		for (const value of ["a", "b", () => "from a function", undefined, "c"]) { await draw(<App value={value}/>); await wait(); }
	},

	async "hooks: null as the dependencies"({ draw, log }) {
		const App = ({ n }) => {
			useEffect(() => { log("effect", n); }, null); useLayoutEffect(() => { log("layout", n); }, null);
			useMemo(() => log("memo", n), null);
			return n;
		};
		for (const n of [1, 1, 2]) await draw(<App n={n}/>);
	},

	async "refs: what a function returns to useImperativeHandle"({ draw, log }) {
		const Field = forwardRef(({ n }, ref) => { useImperativeHandle(ref, () => ({ n }), [n]); return null; });
		const withCleanup = x => { log("set", x?.n); return () => log("cleaned"); }, without = x => { log("set", x === null ? "null" : x.n); };
		for (const ref of [withCleanup, without]) {
			for (const n of [1, 1, 2]) await draw(<Field n={n} ref={ref}/>);
			await draw(null);
		}
	},

	async "Suspense: promises as children"({ draw, wait, pages }) {
		const [text, element] = [later("text"), later(<b>element</b>)];
		await draw(<Suspense fallback="wait" {...short}><p>{text}</p>{element}</Suspense>);
		await wait(600);
		pages.keep(1);
	},

	async "texts: they replace the elements, and are replaced by them"({ draw, log, root }) {
		const kinds = ["a", 0, "", null, <b/>, ["x", "y"], ["z"], [null, "n"], <>f</>];
		const Page = ({ children }) => <section><p>{children}</p><p><Text>{children}</Text></p></section>;
		const Text = ({ children }) => children ?? null;
		await draw(<p>start</p>);
		const element = root.firstChild;
		for (const kind of [5, 10n, true, [], [<i key="1"/>]]) await draw(<p>{kind}</p>);
		log(element === root.firstChild);
		for (const a of kinds) for (const b of kinds) { await draw(<Page>{a}</Page>); await draw(<Page>{b}</Page>); }
		await draw(<p dangerouslySetInnerHTML={{ __html: "<u>html</u>" }}/>); await draw(<p>text</p>); await draw(<p dangerouslySetInnerHTML={{ __html: "more" }}/>);
	},

	async "texts: a render that fails doesn't change them"({ draw, click }) {
		const Bad = ({ is_bad }) => { if (is_bad) throw new Error("bad"); return "good"; };
		const App = () => { const [n, setN] = useState(0); return <section onClick={() => setN(n + 1)}><Boundary key={n > 1 ? "b" : "a"}><p>{n}</p><Bad is_bad={n === 1}/></Boundary><i>{n}</i></section>; };
		await draw(<App/>);
		for (let i = 0; i < 3; i++) await click("section");
	},

	async "state: the order of the updates, and values that are the same"({ draw, wait, log }) {
		let set;
		const App = () => { const [n, setN] = useState(0); set = setN; useEffect(() => { log(n); }, [n]); return n; };
		await draw(<App/>);
		for (const list of [[5, x => x + 1, x => x * 2], [12], [x => x], [NaN], [NaN], [-0], [0]]) { list.forEach(x => set(x)); await wait(); }
	},

	async "classes: setState, defaults and snapshots"({ draw, wait, log }) {
		class Box extends Component {
			static defaultProps = { x: "default", y: null };
			state = { a: 1, b: 1 };
			shouldComponentUpdate(props, state) { return state.a !== 3; }
			render() { return JSON.stringify([this.state, this.props.x, this.props.y]); }
		}
		const ref = createRef();
		await draw(<Box ref={ref} x={undefined}/>); await draw(<Box ref={ref} x={null} y="1"/>); await draw(<Box ref={ref} x="p"/>);
		ref.current.setState({ a: 2 }); ref.current.setState((state, props) => ({ b: state.a + props.x }), () => log("done", ref.current.state.b)); await wait();
		ref.current.setState({ a: 3 }, () => log("skipped", ref.current.state.a)); await wait();
		ref.current.forceUpdate(() => log("forced")); await wait();
	},

	async "errors: in effects and cleanups, and values that are not errors"({ draw }) {
		class Any extends Component { state = {}; static getDerivedStateFromError(error) { return { failed: true, error }; } render() { return this.state.failed ? <i>{String(this.state.error?.message ?? this.state.error)}</i> : this.props.children; } }
		const Item = ({ at }) => {
			useEffect(() => { if (at === "passive") throw new Error("passive"); }, [at]);
			useLayoutEffect(() => { if (at === "layout") throw new Error("layout"); return () => { if (at === "cleanup") throw new Error("cleanup"); }; }, [at]);
			return "fine";
		};
		for (const at of ["passive", "layout", "cleanup"]) { await draw(<Any key={at}><Item at={at}/></Any>); await draw(<Any key={at}><Item at="none"/></Any>); }
		const Bad = ({ value }) => { throw value; };
		for (const value of ["text", null, 0, { a: 1 }]) await draw(<Any key={String(value)}><Bad value={value}/></Any>);
	},

	async "elements: iterables, and what a component returns"({ draw }) {
		function* items() { yield <i key="1">1</i>; yield <i key="2">2</i>; }
		await draw(<p>{new Map([[1, 2]]).values()}{items()}{new Set(["a", "b"])}</p>);
		for (const value of [undefined, null, true, 0, "", NaN, 5n, [1, [2, "3"]], new Set([1, 2])]) { const App = () => value; await draw(<App/>); }
	},

	async "context: the nearest provider, contextType and Consumer"({ draw }) {
		const Outer = createContext("x"), Inner = createContext("y");
		class Old extends Component { static contextType = Outer; render() { return <b>{this.context}</b>; } }
		const App = ({ n }) => <Outer.Provider value={n}><Inner.Provider value="2"><Old/><Outer value={n + 1}><Old/><Inner.Consumer>{x => <i>{x}</i>}</Inner.Consumer></Outer></Inner.Provider><Outer.Consumer>{x => x}</Outer.Consumer></Outer.Provider>;
		for (const n of [1, 2, 2]) await draw(<App n={n}/>);
	},

	async "attributes: more of them, and their changes"({ draw }) {
		await draw(<main>
			<label htmlFor="q" accessKey="k"/><div aria-label="x" aria-hidden={false} data-n={0} data-u={undefined} data-t hidden={0} inert popover="auto" enterKeyHint="go" lang="de" dir="rtl" slot="s" part="p" itemProp="i" title=""/>
			<img srcSet="a 1x" sizes="1" crossOrigin="anonymous" loading="lazy" decoding="async" fetchPriority="high" referrerPolicy="origin" alt="" width={5} height="6"/><a href="" target="_blank" rel="x" download/>
			<video playsInline muted loop autoPlay={false} controls poster="p" preload="none" disablePictureInPicture/><iframe allow="x" sandbox="" srcDoc="" frameBorder={0}/><ol start={3} reversed><li value={4}/></ol>
			<progress value={0} max={5}/><meter value={0.5} low={0}/><button type="submit" formNoValidate disabled="" value=""/><textarea rows={2} cols={3} wrap="off" readOnly/>
			<input autoComplete="off" inputMode="numeric" minLength={0} maxLength={5} pattern="a" size={3} step={0.1} list="l"/>
		</main>);
		for (const props of [{ id: "a", title: "t", tabIndex: 1, hidden: true, "data-x": "1", className: "c", style: { color: "red" } }, { id: null, title: undefined, hidden: false, "data-x": false, className: null, style: null }, { "data-x": NaN, className: "", unknown: "u" }, {}]) await draw(<div {...props}/>);
	},

	async "elements that are moved to the head of the page"({ draw, log, root }) {
		const page = document.createElement("title");
		page.textContent = "page"; document.head.prepend(page);
		const heads = () => log(document.title, [...document.head.children].filter(x => x.matches("title, meta[name^=t-], link[rel=canonical]")).map(x => x.outerHTML));
		const Article = ({ name, two }) => <article>
			<title>{name}</title><meta name="t-description" content={name}/><meta itemProp="x" content="stays"/><link rel="canonical" href={`https://a.b/${name}`}/>
			<b>{name}</b>{two && <title>{`${name} two`}</title>}<svg><title>svg</title></svg>
		</article>;
		const List = ({ items }) => items.map(x => <meta key={x} name={`t-${x}`} content={x}/>);

		for (const page of [<Article name="1"/>, <Article name="2" two/>, <Article name="3"/>, <div><section><Article key="new" name="4"/></section></div>, <div/>, <List items={["a", "b", "c"]}/>, <List items={["c", "a", "d"]}/>, null]) {
			await draw(page); heads();
		}
		page.remove();
	},

	async "classes: a condition that is false"({ draw, wait }) {
		const App = ({ on }) => <p className={on && "on"}><b className={!on && "off"}>a</b></p>;
		for (const on of [false, true, false]) {
			draw(<App on={on} />);
			await wait(50);
		}
	},

	async "forms: what an action receives, and what is left of the form"({ draw, log, root, click }) {
		const show = name => (...list) => log(name, list.length, list[0] instanceof FormData, [...list[0]].map(x => x.join("=")).join("&"));
		const values = () => log([...root.querySelectorAll("input, textarea")].map(x => x.type === "checkbox" ? x.checked : x.value).join("|"));
		const Page = ({ action, onSubmit, own }) => {
			const [kept, setKept] = useState("k");
			return <form action={action} onSubmit={onSubmit}>
				<input name="a" defaultValue="1"/><input name="b" value={kept} onChange={e => setKept(e.target.value)}/><input name="c" type="checkbox" defaultChecked/><textarea name="d" defaultValue="t"/>
				<button id="x" name="by" value="x"/><button id="y" name="by" value="y" formAction={own}/><input id="z" type="submit" name="by" value="z" formAction={own}/>
			</form>;
		};
		const change = () => { root.querySelector("[name=a]").value = "changed"; root.querySelector("[name=c]").checked = false; root.querySelector("textarea").value = "changed"; };

		await draw(<Page action={show("form")} own={show("own")}/>);
		for (const id of ["#x", "#y", "#z"]) { change(); await click(id); values(); }
		root.querySelector("form").requestSubmit(); values();
		// onSubmit is before it, and can stop it
		await draw(<Page action={show("second")} onSubmit={e => log(e.type, e.defaultPrevented)}/>);
		change(); await click("#x"); values();
		await draw(<Page action={show("never")} onSubmit={e => { log("stopped"); e.preventDefault(); }}/>);
		change(); await click("#x"); values();
		await draw(<Page onSubmit={e => e.preventDefault()} own={show("never")}/>);
		await click("#y");
	},

	async "forms: the status, the optimistic state, and useActionState"({ draw, log, root, click, wait, pages }) {
		const Status = () => { const { pending, data, method, action } = useFormStatus(); return <i>{pending ? `sending ${data.get("name")} ${method} ${typeof action}` : "ready"}</i>; };
		const First = () => {
			const [list, setList] = useState(["a"]);
			const [shown, add] = useOptimistic(list, (all, x) => [...all, `${x}?`]);
			return <form action={async data => { const name = data.get("name"); add(name); await later(null, 250); setList(x => [...x, name]); }}><input name="name" defaultValue="b"/><Status/><p>{shown.join()}</p></form>;
		};
		const Second = () => {
			const [state, submit, isPending] = useActionState(async (previous, data) => { log(previous, data instanceof FormData); await later(null, 250); return previous + data.get("name"); }, "s");
			return <form action={submit}><input name="name" defaultValue="c"/><Status/><p>{state}{String(isPending)}</p><button formAction={submit}/></form>;
		};
		for (const Page of [First, Second]) {
			await draw(<Page/>);
			root.querySelector("input").value = "new";
			root.querySelector("form").requestSubmit(); await wait(60); log(root.querySelector("input").value);
			await wait(500); log(root.querySelector("input").value);
		}
		await click("button"); await wait(60); await wait(500);

		// what was typed stays, if it is given back
		const Again = () => {
			const [state, submit] = useActionState(async (previous, data) => { await later(); return { error: "no", name: data.get("name"), n: (previous.n ?? 0) + 1 }; }, {});
			return <form action={submit}><input name="name" defaultValue={state.name}/><input name="other"/><select name="s" defaultValue="b"><option>a</option><option>b</option></select>{state.error}{state.n}</form>;
		};
		await draw(<Again/>);
		for (const text of ["one", "two"]) {
			for (const x of root.querySelectorAll("input")) x.value = text;
			root.querySelector("select").value = "a";
			root.querySelector("form").requestSubmit(); await wait(300); log([...root.querySelectorAll("input, select")].map(x => x.value).join("|"), root.textContent);
		}

		const Counter = () => {
			const [n, change, isPending] = useActionState((n, by) => { log("run", n, by); return n + by; }, 1), [f, setF] = useActionState((old, x) => x, () => "function");
			return <button onClick={() => startTransition(() => { log(typeof change(5), typeof change(2)); setF(() => "other"); })}>{n}{String(isPending)}{f()}</button>;
		};
		await draw(<Counter/>); await click("button"); await wait(200);
		pages.keep(0, 1, 2, 3, 4, 5, 7, 8, 9, 10, 11, 12, 14);
	},

	async "random trees"({ draw, log }) {
		const { random, shuffle } = makeRandom(7);
		const Box = ({ children, name }) => { const [first] = useState(name); return <span title={first}>{children}</span>; };
		const make = depth => {
			const kind = random(depth > 3 ? 3 : 9);
			const list = () => Array.from({ length: random(4) }, () => make(depth + 1));
			if (kind === 0) return null;
			if (kind < 3) return `t${random(9)}`;
			if (kind < 5) return createElement(["p", "b", "div"][random(3)], { className: random(2) ? `c${random(3)}` : undefined }, ...list());
			if (kind < 7) return createElement(Box, { name: `n${random(99)}` }, ...list());
			if (kind < 8) return createElement(Fragment, null, ...list());
			const keys = shuffle([..."abcdef"].filter(() => random(2)));
			return keys.map(key => createElement(random(2) ? Box : "i", { key, name: undefined, title: key }, make(depth + 1)));
		};
		for (let i = 0; i < 150; i++) await draw(createElement("main", null, make(0), make(0)));
	},
};
