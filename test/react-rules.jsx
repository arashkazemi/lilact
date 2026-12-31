/* The rules that the libraries depend on. Lilact itself also follows most of them, see other_rules in react.mjs. */
import { createRoot } from "react-dom/client";
import React, {
	Activity, Children, Component, Fragment, PureComponent, Suspense, cloneElement, createContext, createElement, createRef, forwardRef,
	isValidElement, memo, useActionState, useContext, useEffect, useEffectEvent, useLayoutEffect, useOptimistic, useRef, useState, useTransition
} from "react";
import { createPortal, flushSync, useFormStatus } from "react-dom";
import { renderToStaticMarkup } from "react-dom/server";
import { jsx } from "react/jsx-runtime";

const later = (value, ms = 100) => new Promise(resolve => setTimeout(resolve, ms, value));

export const rules = {

	async "children are given as they are written"({ draw, log }) {
		const Show = ({ children }) => { log(Array.isArray(children) ? `array ${children.length}` : typeof children, String(children?.key), typeof children === "string" ? children : ""); return null; };
		await draw(<><Show/><Show>text</Show><Show>{5}</Show><Show><b key="k"/></Show><Show>{() => 1}</Show><Show>a{1}</Show><Show>{null}</Show><Show>{[1, 2]}</Show></>);
	},

	async "Children: the keys, and what draws nothing"({ draw, log }) {
		const list = [<b key="a"/>, null, "x", [<i key="b:c"/>, <u key="1/2"/>, [3]], false, <p/>];
		log(Children.toArray(list).map(x => x.key ?? x).join(" "));
		log(Children.map(list, (x, i) => isValidElement(x) ? cloneElement(x, { key: x.type === "b" ? "new" : undefined }) : <s>{String(x)}{i}</s>).map(x => x.key).join(" "));
		log(Children.map(list.slice(0, 1), x => [x, <em key="e"/>, <em/>]).map(x => x.key).join(" "));
		log(Children.count(list), Children.count(undefined), Children.count("a"), Children.map(null, x => x), Children.toArray(null).length);
		await draw(<div>{Children.map(list, x => x)}</div>);
	},

	async "elements: their type, key and props"({ log, draw }) {
		const Box = ({ a = 1, ...props }) => <p>{a}{Object.keys(props).join()}</p>;
		class Old extends Component { static defaultProps = { a: 5, b: 6 }; render() { return Object.entries(this.props).join(" "); } }
		const element = <Box key="k" ref={null} b={2}/>;
		log(element.type === Box, element.key, Object.keys(element.props).join(), "key" in element.props, <b/>.key);
		log(<Old a={undefined} b={null}/>.props.a, (<></>).type === Fragment, isValidElement({}), jsx("i", { a: 1 }, 7).key);
		const copy = cloneElement(element, { c: 3, key: undefined }, "x", "y");
		log(copy.key, Object.keys(copy.props).join(), copy.props.children.length);
		await draw(<>{element}{copy}<Old ref={createRef()} key="o" b={null}/></>);
	},

	async "a component isn't drawn again for the same element"({ draw, log, click }) {
		const Child = ({ name }) => { log(name); useEffect(() => { log(`effect ${name}`); }); return <b>{name}</b>; };
		const Parent = ({ children }) => { const [n, setN] = useState(0); return <div onClick={() => setN(n + 1)}>{n}{children}<Child name="own"/></div>; };
		await draw(<Parent><Child name="given"/><p><Child name="inside"/></p></Parent>);
		await click("b"); await click("b");
	},

	async "classes: updates, snapshots and contextType"({ draw, log, click }) {
		const Theme = createContext("light");
		class Old extends Component {
			static contextType = Theme;
			constructor(props, context) { super(props, context); log("constructor", context); this.ref = createRef(); this.state = { n: 0 }; }
			getSnapshotBeforeUpdate(props, state) { log("snapshot", props.a, state.n, this.ref.current.textContent); return this.ref.current.textContent; }
			componentDidMount() { log("mount"); }
			componentDidUpdate(props, state, snapshot) { log("did update", props.a, state.n, snapshot, this.ref.current.textContent); }
			render() { return <p ref={this.ref} onClick={() => this.setState({ n: this.state.n + 1 })}>{this.context}{this.props.a}{this.state.n}</p>; }
		}
		await draw(<Old a={1}/>);
		await draw(<Theme.Provider value="dark"><Old a={1}/></Theme.Provider>);
		await draw(<Theme.Provider value="blue"><Old a={2}/></Theme.Provider>);
		await click("p");
		await draw(<Theme value={undefined}><Old a={3}/></Theme>);
		class Older extends Component {
			state = { n: 0 };
			UNSAFE_componentWillMount() { log("will mount"); }
			UNSAFE_componentWillReceiveProps(next) { log("receive", this.props.a, next.a); this.setState({ n: next.a * 10 }); }
			UNSAFE_componentWillUpdate(props, state) { log("will update", props.a, state.n); }
			componentDidUpdate(props, state) { log("did update", props.a, state.n); }
			render() { return <b onClick={() => this.setState({ n: 1 })}>{this.props.a}{this.state.n}</b>; }
		}
		await draw(<Older a={1}/>); await draw(<Older a={2}/>); await click("b");
	},

	async "classes: the older ones, made by functions"({ draw, log, click }) {
		function Old(props) { Component.call(this, props); this.props = props; this.state = { n: 1 }; this.add = this.add.bind(this); }
		Old.prototype = Object.create(Component.prototype, { constructor: { value: Old } });
		Object.setPrototypeOf(Old, Component);
		Old.prototype.add = function() { this.setState({ n: this.state.n + 1 }, () => { log("added", this.state.n); }); };
		Old.prototype.render = function() { return createElement("button", { onClick: this.add }, this.state.n, this.props.a); };
		class Pure extends PureComponent { render() { log("pure"); return this.props.children; } }
		const child = <Old a="x"/>;
		await draw(<Pure>{child}</Pure>); await click("button");
		await draw(<Pure>{child}</Pure>);
		await draw(<Pure><Old a="y"/></Pure>);
		log(new Old({}) instanceof Component, Boolean(Component.prototype.isReactComponent));
	},

	async "refs: in the props of the functions, and cleanups"({ draw, log }) {
		const Input = ({ ref, ...props }) => <input ref={ref} {...props}/>;
		const Forwarded = forwardRef((props, ref) => { log(ref === null, "ref" in props); return <b ref={ref}/>; });
		const [a, b, c] = [createRef(), createRef(), createRef()];
		class Old extends Component { render() { return <i {...this.props}/>; } }
		await draw(<><Input ref={a} title="t"/><Forwarded ref={b}/><Forwarded/><Old ref={c} title="o"/></>);
		log(a.current.tagName, b.current.tagName, c.current instanceof Old);
		await draw(<b ref={x => { log("set", x.tagName); return () => log("clean"); }}/>);
		await draw(null);
		log(String(a.current), String(c.current));
	},

	async "events: the focus reaches the parents, and the updates are made before the next event"({ draw, log, root }) {
		const App = () => {
			const [isDown, setDown] = useState(false);
			return <div onFocus={e => log(e.type, e.target.id, isDown)} onBlur={e => log(e.type, e.target.id)} onMouseDown={() => setDown(true)}><input id="a"/><input id="b" autoFocus/></div>;
		};
		await draw(<App/>);
		log(document.activeElement.id);
		root.querySelector("#a").dispatchEvent(new MouseEvent("mousedown", { bubbles: true }));
		await null;
		root.querySelector("#a").focus();
	},

	async "forms: actions, their status, and the optimistic state"({ draw, log, root, wait, pages }) {
		const Status = () => { const { pending, data } = useFormStatus(); return <i>{pending ? `sending ${data.get("name")}` : "ready"}</i>; };
		const App = () => {
			const [list, setList] = useState(["a"]);
			const [shown, add] = useOptimistic(list, (all, x) => [...all, `${x}?`]);
			return <form action={async data => { const name = data.get("name"); add(name); await later(null, 250); setList(x => [...x, name]); }}><input name="name" defaultValue="b"/><Status/><p>{shown.join()}</p></form>;
		};
		await draw(<App/>);
		root.querySelector("form").requestSubmit(); await wait(60);
		await wait(500);
		const Counter = () => { const [n, change, isPending] = useActionState(async (n, by) => { await later(null, 150); return n + by; }, 1); const [, start] = useTransition(); return <button onClick={() => start(() => { change(5); change(2); })}>{n}{String(isPending)}</button>; };
		await draw(<Counter/>);
		root.querySelector("button").click(); await wait(60); await wait(700);
		pages.keep(0, 1, 2, 3, 4, 5);
	},

	async "forms: a function in the formAction of a button"({ draw, log, click }) {
		const show = name => data => log(name, data.get("n"), data.get("k"));
		const Form = ({ action }) => <form action={action}><input name="n" defaultValue="1"/><button id="a" formAction={show("own")} name="k" value="v"/><button id="b"/><input type="submit" id="c" formAction={show("input")}/></form>;
		await draw(<Form action={show("form")}/>);
		for (const id of ["#a", "#b", "#c"]) await click(id);
		await draw(<Form/>);
		await click("#a");
	},

	async "forms: a boundary receives the errors of an action"({ draw, root, log, wait, pages }) {
		class Quiet extends Component { state = {}; static getDerivedStateFromError(error) { return { error }; } render() { return this.state.error ? <i>{this.state.error.message}</i> : this.props.children; } }
		const fail = async name => { await later(); throw new Error(name); };
		const Plain = ({ action }) => { const { pending } = useFormStatus(); return <form action={action}><input name="a" defaultValue="1"/>{String(pending)}</form>; };
		const Kept = () => { const [state, submit] = useActionState(() => fail("kept"), "s"); return <Plain action={submit}/>; };
		for (const [name, page] of [["now", <Plain action={() => { throw new Error("now"); }}/>], ["late", <Plain action={() => fail("late")}/>], ["kept", <Kept/>]]) {
			await draw(<Quiet key={name}>{page}</Quiet>);
			root.querySelector("form").requestSubmit(); await wait(400); log(root.textContent);
		}
		pages.keep(1, 3, 5);
	},

	async "createRoot: the functions for the errors"({ log, wait }) {
		class Quiet extends Component { state = {}; static getDerivedStateFromError() { return { failed: true }; } componentDidCatch() { log("didCatch"); } render() { return this.state.failed ? "caught" : this.props.children; } }
		const Bad = ({ at }) => {
			useEffect(() => { if (at === "effect") throw new Error(at); });
			useLayoutEffect(() => { if (at === "layout") throw new Error(at); });
			if (at === "render") throw new Error(at);
			return null;
		};
		const element = document.createElement("div");
		const page = createRoot(element, {
			onCaughtError: (error, info) => log("caught", error.message, typeof info.componentStack, info.errorBoundary instanceof Quiet),
			onUncaughtError: (error, info) => log("uncaught", error.message, typeof info.componentStack),
		});
		for (const at of ["render", "effect", "layout"]) {
			page.render(<Quiet key={at}><Bad at={at}/></Quiet>); await wait(50); log(element.textContent);
			page.render(<Bad key={`${at} alone`} at={at}/>); await wait(50);
			page.render(<p>next</p>); await wait(50); log(element.textContent);
		}
		page.unmount();
	},

	async "transitions: a boundary receives their errors"({ draw, log, click, wait, pages }) {
		class Quiet extends Component { state = {}; static getDerivedStateFromError(error) { return { error }; } render() { return this.state.error ? <i>{this.state.error.message}</i> : this.props.children; } }
		const App = ({ is_async }) => { const [, start] = useTransition(); return <button onClick={() => start(() => { log("start"); if (is_async) return later().then(() => { throw new Error("late"); }); throw new Error("now"); })}/>; };
		for (const is_async of [true, false]) { await draw(<Quiet key={String(is_async)}><App is_async={is_async}/></Quiet>); await click("button"); await wait(300); }
		pages.keep(2, 5);
	},

	async "react-dom: flushSync and portals in the body"({ draw, log, root }) {
		let set;
		const App = () => { const [n, setN] = useState(0); set = setN; return <p>{n}{createPortal(<section>{n}</section>, document.body)}{createPortal(<section>second</section>, document.body)}</p>; };
		await draw(<App/>);
		flushSync(() => { set(1); set(x => x + 1); });
		log(root.textContent, [...document.body.children].map(x => x.tagName + (x === root ? "" : x.textContent)).slice(-3).join());
	},

	async "portals: the events reach the parents of the component"({ draw, log, wait }) {
		const target = document.createElement("section");
		document.body.append(target);
		const show = (name, stop) => e => { log(name, e.type, e.target.id, e.currentTarget.tagName); if (stop) e.stopPropagation(); };
		const App = ({ stop }) => { const [n, setN] = useState(0); return <main onClick={show("main")} onClickCapture={show("main capture")} onFocus={show("main")} onChange={show("main")}>
			<article onClick={() => setN(n + 1)}>{n}{createPortal(<div onClick={show("div", stop)} onClickCapture={show("div capture")}><button id="in" onClick={show("button")}/><input id="field" onChange={() => {}}/></div>, target)}</article><button id="out"/>
		</main>; };
		const send = async (id, event) => { document.getElementById(id).dispatchEvent(event); await wait(); };
		await draw(<App/>);
		await send("in", new MouseEvent("click", { bubbles: true }));
		await send("out", new MouseEvent("click", { bubbles: true }));
		document.getElementById("field").focus(); await wait();
		await draw(<App stop/>);
		await send("in", new MouseEvent("click", { bubbles: true }));
		await draw(null);
		target.remove();
	},

	async "portals: the mouse enters and leaves the parents of the component"({ draw, log }) {
		const kinds = ["onMouseEnter", "onMouseLeave", "onPointerEnter", "onPointerLeave"];
		const all = name => Object.fromEntries(kinds.map(kind => [kind, event => log(name, event.type, event.target === event.currentTarget)]));
		await draw(<section id="outer" {...all("outer")}><p id="beside" {...all("beside")}/><div id="inner" {...all("inner")}>
			{createPortal(<article id="portal" {...all("portal")}><b id="deep" {...all("deep")}/></article>, document.body)}
		</div></section>);
		const find = id => document.getElementById(id);
		// what the browser sends when the mouse goes from one to another
		const move = (from, to) => {
			log("|", from, to);
			const [a, b] = [from, to].map(x => x === "page" ? document.body : find(x));
			for (const [Kind, name] of [[PointerEvent, "pointer"], [MouseEvent, "mouse"]]) {
				a.dispatchEvent(new Kind(`${name}out`, { bubbles: true, relatedTarget: b }));
				for (let x = a; x && !x.contains(b); x = x.parentElement) x.dispatchEvent(new Kind(`${name}leave`, { relatedTarget: b }));
				b.dispatchEvent(new Kind(`${name}over`, { bubbles: true, relatedTarget: a }));
				const entered = [];
				for (let x = b; x && !x.contains(a); x = x.parentElement) entered.unshift(x);
				for (const x of entered) x.dispatchEvent(new Kind(`${name}enter`, { relatedTarget: a }));
			}
		};
		const path = ["page", "outer", "beside", "inner", "portal", "deep", "beside", "deep", "outer", "portal", "page", "deep", "page"];
		for (let i = 1; i < path.length; i++) move(path[i - 1], path[i]);
	},

	async "portals: the events of another document"({ draw, log, wait }) {
		const frame = document.createElement("iframe");
		document.body.append(frame);
		const { body } = frame.contentDocument;
		await draw(<main onClick={event => log("main", event.target.tagName)}>{createPortal(<b onClick={() => log("b")}/>, body)}</main>);
		body.firstChild.dispatchEvent(new frame.contentWindow.MouseEvent("click", { bubbles: true }));
		await wait();
		frame.remove();
	},

	async "events: the capture listeners of a parent stop the ones that are added to the element"({ draw, log, root }) {
		const App = () => {
			const ref = useRef();
			useEffect(() => { for (const phase of [true, false]) ref.current.addEventListener("click", () => log("added", phase), phase); }, []);
			return <div onClickCapture={event => { log("capture"); event.stopPropagation(); }} ref={ref}><b onClick={() => log("b")}/></div>;
		};
		await draw(<App/>);
		root.querySelector("b").click();
	},

	async "the other hooks and components"({ draw, log }) {
		const App = ({ a }) => {
			const event = useEffectEvent(() => { log("event", a); });
			useEffect(() => { event(); }, [a > 1]);
			return <Activity mode="visible">{String(useRef().current)}{a}</Activity>;
		};
		await draw(<App a={1}/>); await draw(<App a={2}/>); await draw(<App a={3}/>);
		const Kept = memo(({ list }) => { log("kept"); return list.length; });
		Kept.Provider = "nothing to do with a context";
		const list = [1];
		await draw(<Kept list={list}/>); await draw(<Kept list={list}/>); await draw(<Kept list={[1]}/>);
		class Boundary extends Component { state = {}; static getDerivedStateFromError(error) { return { error }; } componentDidCatch(error, info) { log(error === failure, typeof info.componentStack); } render() { return this.state.error === failure ? "caught" : this.props.children; } }
		const failure = { code: 5 };
		const Bad = () => { throw failure; };
		await draw(<Boundary><Suspense fallback="wait"><Bad/></Suspense></Boundary>);
	},

	async "events: entering an element from the root"({ draw, log, root }) {
		const place = document.createElement("div");
		await draw(<div onMouseEnter={() => log("enter")} onPointerEnter={() => log("pointer enter")} onMouseLeave={() => log("leave")}>{createPortal(<b/>, place)}</div>);
		const box = root.querySelector("div");
		const send = (type, from, to) => from.dispatchEvent(new MouseEvent(type, { bubbles: true, relatedTarget: to }));
		for (const kind of ["pointer", "mouse"]) { send(kind + "out", root, box); send(kind + "over", box, root); }
		send("mouseover", box, root);
		send("mouseout", box, root);
		send("mouseover", root, box);
	},

	async "elements: scripts don't run"({ draw, log }) {
		window.has_run = 0;
		await draw(<><script>{"window.has_run++"}</script><script dangerouslySetInnerHTML={{ __html: "window.has_run++" }}/></>);
		log(window.has_run);
	},

	async "server: the elements as text, in the browser"({ draw, log, root }) {
		const Theme = createContext("light");
		const Part = () => {
			const [n, set] = useState(3);
			if (n === 3) set(4);
			useLayoutEffect(() => log("layout"), []);
			useEffect(() => log("effect"), []);
			return <li ref={x => log("ref", x)} className={useContext(Theme)} data-n={n}>{n} &lt; 5</li>;
		};
		const html = renderToStaticMarkup(<ul><Theme value="dark"><Part/></Theme><Part/></ul>);
		await draw(<div dangerouslySetInnerHTML={{ __html: html }}/>);
		log(renderToStaticMarkup("a & b"), renderToStaticMarkup(null));

		const App = ({ children }) => {
			const [n, set] = useState(0);
			const icon = renderToStaticMarkup(<Part/>);
			useEffect(() => set(1), []);
			return <div title={icon.length}>{n}{children}</div>;
		};
		await draw(<App><Part/></App>);
	},

	async "elements: a library puts one of them into its own element"({ draw, log, root }) {
		class Field extends Component {
			componentDidMount() {
				const box = document.createElement("section");
				this.input.before(box);
				box.append(this.input, this.props.n);
			}
			render() { return <input ref={x => { this.input = x; }} title={this.props.title}/>; }
		}
		await draw(<>{"a"}<Field key="1" n="1"/><Field key="2" n="2"/><p/></>);
		await draw(<>{"b"}<Field key="1" n="1" title="x"/><Field key="2" n="2"/><i/><p/></>);
		log(root.querySelectorAll("section input").length);
	},

	async "classes: one that only has a copy of the members of Component"({ draw, log }) {
		class Own { constructor(props) { log("made", props.n); } render() { this.renders = (this.renders ?? 0) + 1; return <p>{this.props.n} {this.renders}</p>; } }
		for (const name of Object.getOwnPropertyNames(Component.prototype)) if (name !== "constructor") Own.prototype[name] = Component.prototype[name];
		let own;
		await draw(<Own n={1} ref={x => { own = x; }}/>);
		await draw(<Own n={2} ref={x => { own = x; }}/>);
		own.forceUpdate();
		await draw(<Own n={3} ref={x => { own = x; }}/>);
	},

	async "elements: the default props, and the attributes that are taken away"({ draw, log }) {
		const Box = ({ size }) => <b>{size}</b>;
		Box.defaultProps = { size: 3 };
		log(JSON.stringify(createElement(Box, { a: 1 }).props), JSON.stringify(createElement(Box, { size: null }).props));

		let input;
		const field = title => <input ref={x => { input = x ?? input; }} title={title}/>;
		await draw(field("a"));
		input.type = "number";
		input.name = "n";
		await draw(field("b"));
		log(input.outerHTML);
	},

	async "elements: the flags of a custom element, and what is for the browsers without scripts"({ draw, log }) {
		await draw(<><x-flag is-open={false} loud/><noscript><b>1</b></noscript></>);
		await draw(<><x-flag is-open={true} loud={false}/><noscript><b>2</b></noscript></>);
		log(renderToStaticMarkup(<noscript><b>1</b></noscript>));
	},

	async "portals: what is in them starts over in another element"({ draw, log }) {
		const [a, b] = [document.createElement("div"), document.createElement("div")];
		const Inner = () => { useEffect(() => { log("begin"); return () => log("end"); }, []); return <i>x</i>; };
		const App = ({ place }) => <div>{createPortal(<Inner/>, place)}</div>;
		await draw(<App place={a}/>);
		await draw(<App place={a}/>);
		log(a.innerHTML, b.innerHTML);
		await draw(<App place={b}/>);
		log(a.innerHTML, b.innerHTML);
	},

	async "events: onSelect tells about every change of the selection"({ draw, log, root, wait }) {
		const tell = name => x => log(name, x.type, x.target.localName, x.currentTarget.localName);
		await draw(<section onSelect={tell("parent")} onSelectCapture={tell("capture")}>
			<input defaultValue="hello" onSelect={x => { tell("input")(x); log(x.target.selectionStart, x.target.selectionEnd); }}/>
			<p contentEditable suppressContentEditableWarning onSelect={x => { tell("text")(x); if (getSelection().focusOffset === 2) x.stopPropagation(); }}>hello</p><button>b</button>
		</section>);
		const [input, text, button] = root.querySelectorAll("input, p, button");
		const send = (element, type) => element.dispatchEvent(new Event(type, { bubbles: true }));
		input.focus();
		input.setSelectionRange(1, 3);
		await wait(50);
		send(input, "keyup"); send(input, "mousedown");
		input.setSelectionRange(2, 2);
		await wait(50);
		send(input, "mouseup");
		text.focus();
		for (const x of [1, 2, 2]) { getSelection().collapse(text.firstChild, x); await wait(50); }
		button.focus();
		send(button, "keyup");
	},

	// react-select finds out by this if it is drawn by its parent
	async "classes: the props are a new object in every render only with defaultProps"({ draw, log }) {
		let own;
		const make = defaultProps => class extends Component {
			static defaultProps = defaultProps;
			state = { seen: undefined };
			static getDerivedStateFromProps(props, { seen }) { log("same", props === seen, props.b); return { seen: props }; }
			componentDidUpdate(previous) { log("previous", previous === this.props); }
			render() { own = this; return this.props.a; }
		};
		for (const Part of [make(undefined), make({ b: 1 })]) {
			const element = <Part a="x"/>;
			await draw(element);
			own.setState({ n: 1 });
			await draw(element);
			await draw(<Part a="x"/>);
		}
	},
};
