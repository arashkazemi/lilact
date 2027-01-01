/* What is drawn on a server by React and by Lilact, and is taken over in the browser. See server.mjs. */
import React, {
	Activity, Component, Fragment, Suspense, StrictMode, createContext, forwardRef, lazy, memo, use, useContext, useDeferredValue, useEffect, useId, useInsertionEffect,
	useLayoutEffect, useMemo, useReducer, useRef, useState, useSyncExternalStore, useTransition,
} from "react";
import { createPortal } from "react-dom";

const Theme = createContext("light");
const Price = ({ n }) => <b className={useContext(Theme)}>{n} CHF &amp; more</b>;
const Row = memo(({ item, i }) => {
	const [n, set] = useState(i);
	useEffect(() => { set(99); }, []);
	return <tr data-i={i} onClick={() => set(n + 1)}><td>{item}</td><td style={{ color: "red", marginTop: 4, opacity: .5 }}><Price n={n}/></td><td>{n} of {i}</td></tr>;
});
class Old extends Component {
	static defaultProps = { title: "Old" };
	static getDerivedStateFromProps = ({ title }) => ({ title });
	state = { open: true };
	componentDidMount() { this.setState({ open: false }); }
	render() { return <details open={this.state.open}><summary>{this.state.title}</summary>{this.props.children}</details>; }
}
const Field = forwardRef(({ label, ...x }, ref) => { const id = useId(); return <><label htmlFor={id}>{label}</label><input id={id} ref={ref} {...x}/></>; });
const Hooks = () => {
	const [a] = useReducer(x => x + 1, 1, x => x * 2), [pending] = useTransition(), later = useDeferredValue("later"), made = useMemo(() => [1, 2], []), ref = useRef("ref");
	const online = useSyncExternalStore(() => () => {}, () => "browser", () => "server");
	useLayoutEffect(() => {}); useInsertionEffect(() => {});
	return <p>{a} {String(pending)} {later} {made} {ref.current} {online}</p>;
};
const Twice = () => { const [n, set] = useState(0); if (n < 3) set(n + 1); return <i>{n}</i>; };
class Safe extends Component { state = {}; static getDerivedStateFromError = error => ({ error }); render() { return this.state.error ? <b>{this.state.error.message}</b> : this.props.children; } }
const Broken = () => { throw new Error("only in the browser"); };
const evil = { onbegin: "alert(1)", onwhatever: "alert(1)", "data-fine": `"'<>&` };

export const same = {
	"elements and texts": () => <main className="a b" aria-hidden={false} tabIndex={0}><h1>{"<Hello> & \"you\""}</h1>{null}{false}{undefined}{""}{[1, 2].map(x => <Fragment key={x}>{x}, </Fragment>)}{3n}<br/>{"a"}{"b"}<hr/></main>,
	"only a text": () => "one & two",
	"nothing": () => null,
	"several things": () => <>{"a"}<b/>{"c"}{["d", <i key="1"/>, "e"]}</>,
	"a context, memo and effects": () => <Theme.Provider value="dark"><table><tbody>{["x", "y"].map((x, i) => <Row key={x} item={x} i={i}/>)}</tbody></table><Price n={1}/></Theme.Provider>,
	"a class": () => <Old>{"text"}</Old>,
	"the hooks": () => <Hooks/>,
	"a state that is set while rendering": () => <Twice/>,
	"fields": () => <form action="/send"><input defaultValue="Ann" disabled maxLength={5}/><input type="checkbox" defaultChecked readOnly/><input type="checkbox" checked={false} readOnly/><input type="radio" name="r" value="1" checked readOnly/><input type="number" value={0} readOnly/><input value="a&quot;b" readOnly/></form>,
	"a select": () => <><select defaultValue="b"><option value="a">A</option><option value="b">B</option></select><select value="Two words" onChange={() => {}}><option>One</option><optgroup label="More"><option>Two words</option></optgroup></select><select multiple defaultValue={["1", "3"]}>{[1, 2, 3].map(x => <option key={x}>{x}</option>)}</select></>,
	"line breaks": () => <><textarea defaultValue={"\none\n  two <b>"}/><textarea value={"x\n"} readOnly/><pre>{"\n\nfirst"}</pre><pre>{"a\n"}<b>b</b></pre></>,
	"HTML that is given": () => <p title="x" dangerouslySetInnerHTML={{ __html: "<i>raw</i> &amp; <b>more</b>" }}/>,
	"a drawing": () => <svg viewBox="0 0 2 2"><defs><linearGradient id="g" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="red"/></linearGradient></defs><path strokeWidth={2} d="M0 0" fill="url(#g)"/><foreignObject><p>in</p></foreignObject></svg>,
	"styles": () => <p style={{ width: 5, lineHeight: 2, "--own": "1 2", WebkitLineClamp: 2, backgroundImage: "url(\"a.png\")", color: null, display: undefined }}>a</p>,
	"attributes": () => <><a href="/x?a=1&b=2" title={'say "hi"'} hidden draggable={false} data-x={false} aria-label="é">link</a><button disabled type="submit" autoFocus>b</button><video muted loop controls/><a download>d</a><img src="data:," alt=""/><label htmlFor="q">l</label><iframe allowFullScreen/></>,
	"names that come from data": () => <p {...evil}>safe</p>,
	"a custom element": () => <my-box size="2" open><b slot="a">in</b></my-box>,
	"a portal": () => <div>{globalThis.document && !globalThis.is_first ? createPortal(<b/>, document.body) : null}in</div>,
	"a strict tree": () => <StrictMode><p>in</p></StrictMode>,
	"styles and scripts": () => <><style>{"p > b { content: \"</style>\" }"}</style><script type="text/plain">{"1 < 2 </script> && '"}</script></>,
};

// These have other ids than in React, or are finished in the browser
export const own = {
	"ids": () => <div><Field label="Name" name="a"/><Field label="Email" name="b"/>{["x", "y"].map(x => <Field key={x} label={x}/>)}</div>,
	"a Suspense that is ready": () => <div>a<Suspense fallback="wait">b<i>c</i></Suspense>d<Suspense><Suspense>e</Suspense></Suspense>f</div>,
	"an error boundary": () => <div><Safe><Broken/></Safe><p>after</p></div>,
	"a hidden part": () => <div><Activity mode="hidden"><p style={{ color: "red" }}>hidden</p></Activity><p>shown</p></div>,
	"the head": () => <><title>{"The title & more"}</title><meta name="description" content="It is about"/><link rel="canonical" href="/page"/><p>the page</p></>,
};

export const Counter = ({ start = 0 }) => { const [n, set] = useState(start); return <button onClick={() => set(n + 1)}>{n} times</button>; };
export const Lines = ({ count = 1000 }) => <Theme.Provider value="dark"><table><tbody>{Array.from({ length: count }, (_, i) => <Row key={i} item={`Item ${i}`} i={i}/>)}</tbody></table></Theme.Provider>;

const User = ({ request, children }) => <b>{use(request).name}{children}</b>;
const Later = lazy(() => new Promise(resolve => setTimeout(resolve, 60, { default: () => <p>loaded <Counter/></p> })));
const Keeps = ({ load }) => { const [request] = useState(load); return <Suspense fallback={<i>user...</i>}><User request={request}/></Suspense>; };
export const Waiting = ({ load }) => <main><Counter start={5}/><Keeps load={load}/><Suspense fallback={<i>code...</i>}>before<Later/></Suspense><footer onClick={() => { globalThis.clicked = true; }}>end</footer></main>;
export const Alone = ({ request }) => <main><User request={request}/></main>;
export const Partly = () => <main><Suspense fallback={<i>fallback</i>}><OnlyBrowser/></Suspense><p>rest</p></main>;
const OnlyBrowser = () => { if (!globalThis.document || globalThis.is_server) throw new Error("only in the browser"); return <b>browser</b>; };
export const Page = ({ title = "A page", children = <Counter/> }) => <html lang="en"><head><meta charSet="utf-8"/><title>{title}</title></head><body className="all"><div>{children}</div></body></html>;
export const Form = () => {
	const [name, setName] = useState("Ann"), [is_on, setOn] = useState(false), [size, setSize] = useState("m");
	return <form><input name="name" value={name} onChange={e => setName(e.target.value)}/><input name="free" defaultValue="x"/><input type="checkbox" checked={is_on} onChange={e => setOn(e.target.checked)}/>
		<select value={size} onChange={e => setSize(e.target.value)}><option value="m">M</option><option value="l">L</option></select><input type="color" name="color" onChange={() => { globalThis.told = true; }}/><textarea defaultValue="t"/><output>{name} {String(is_on)} {size}</output></form>;
};
export const Different = ({ where, changed }) => <section className={where} title={where} ref={changed}><p>{where}</p>{where === "browser" ? <b>more</b> : <><i>less</i><u/></>}<Counter/>text of {where}<em>{where === "browser" && "x"}</em></section>;
