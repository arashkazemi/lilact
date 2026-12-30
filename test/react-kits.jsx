/*
	Large collections of components that are made for React, used by the mouse and the keyboard. See react.mjs. Each one has a
	component, and what is done with it.
*/
import React, { Component, Suspense, createContext, use, useContext, useEffect, useReducer, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { createRoot } from "react-dom/client";
import * as Dialog from "@radix-ui/react-dialog";
import * as Menu from "@radix-ui/react-dropdown-menu";
import { Listbox, ListboxButton, ListboxOption, ListboxOptions } from "@headlessui/react";
import Autocomplete from "@mui/material/Autocomplete";
import MuiDialog from "@mui/material/Dialog";
import Tab from "@mui/material/Tab";
import Tabs from "@mui/material/Tabs";
import TextField from "@mui/material/TextField";
import Markdown from "react-markdown";
import { Link, MemoryRouter, Route, Routes, useParams } from "react-router";
import Select from "react-select";
import { AnimatePresence, motion } from "framer-motion";
import { CSSTransition, TransitionGroup } from "react-transition-group";
import { FiberProvider } from "its-fine";
import { Layer, Rect, Stage, Text } from "react-konva";

const fruits = ["Apple", "Banana", "Cherry"];
const options = fruits.map(x => ({ value: x, label: x }));

const Color = createContext("none");

const Counter = ({ n }) => {
	const [count, add] = useReducer(x => x + 1, 0);
	const [is_ready, setReady] = useState(false);
	const color = useContext(Color);
	useEffect(() => { setReady(true); return () => {}; }, []);
	return <><Rect width={10} height={10} onClick={add}/><Text text={`${n} ${count} ${is_ready}`} fill={color}/></>;
};

class OldText extends Component {
	state = { count: 0 };
	componentDidMount() { this.setState({ count: 1 }); }
	render() { return <Text text={`class ${this.state.count} ${this.props.n}`}/>; }
}

const loading = new Promise(resolve => setTimeout(resolve, 50, "loaded"));
const Loaded = () => <Text text={use(loading)}/>;

const kits = {
	"Radix: a dialog": [() => (
		<Dialog.Root>
			<Dialog.Trigger>open</Dialog.Trigger>
			<Dialog.Portal><Dialog.Overlay/><Dialog.Content aria-describedby={undefined}><Dialog.Title>title</Dialog.Title><Dialog.Close>close</Dialog.Close></Dialog.Content></Dialog.Portal>
		</Dialog.Root>
	), [["click", "text=open"], ["press", "Escape"], ["click", "text=open"], ["click", "text=close"]]],

	"Radix: a menu": [() => {
		const [picked, setPicked] = useState("nothing");
		return <>
			<Menu.Root><Menu.Trigger>open</Menu.Trigger><Menu.Portal><Menu.Content>{fruits.map(x => <Menu.Item key={x} onSelect={() => setPicked(x)}>{x}</Menu.Item>)}</Menu.Content></Menu.Portal></Menu.Root>
			<p>{picked}</p>
		</>;
	}, [["click", "text=open"], ["press", "ArrowDown"], ["press", "Enter"]]],

	"Headless UI: a list": [() => {
		const [value, setValue] = useState("Apple");
		return <Listbox value={value} onChange={setValue}><ListboxButton>{value}</ListboxButton><ListboxOptions>{fruits.map(x => <ListboxOption key={x} value={x}>{x}</ListboxOption>)}</ListboxOptions></Listbox>;
	}, [["click", "button"], ["press", "ArrowDown"], ["press", "Enter"]]],

	"MUI: a field with suggestions": [() => <Autocomplete options={fruits} renderInput={props => <TextField {...props} label="Fruit"/>}/>,
		[["click", "input"], ["type", "che"], ["press", "ArrowDown"], ["press", "Enter"]]],

	"MUI: tabs and a dialog": [() => {
		const [tab, setTab] = useState(0);
		const [isOpen, setOpen] = useState(false);
		return <>
			<Tabs value={tab} onChange={(event, value) => setTab(value)}>{fruits.map(x => <Tab key={x} label={x}/>)}</Tabs><p>{fruits[tab]}</p>
			<button id="open" onClick={() => setOpen(true)}>open</button><MuiDialog open={isOpen} onClose={() => setOpen(false)}><p>inside</p></MuiDialog>
		</>;
	}, [["click", "text=Cherry"], ["press", "ArrowLeft"], ["press", "Enter"], ["click", "#open"], ["press", "Escape"]]],

	"react-select": [() => <Select options={options} isMulti/>, [["click", "input"], ["type", "ban"], ["press", "Enter"], ["press", "Enter"], ["press", "Backspace"]]],

	"react-markdown and react-router": [() => {
		const Page = () => <Markdown>{`# Page *${useParams().id}*\n\n- a\n- b`}</Markdown>;
		return <MemoryRouter><Link to="/page/5">go</Link><Routes><Route path="/" element="home"/><Route path="/page/:id" element={<Page/>}/></Routes></MemoryRouter>;
	}, [["click", "text=go"]]],

	// It has a renderer of its own, that is made with react-reconciler. What it draws in the canvas is written in the page.
	"react-konva: the components of another renderer": [() => {
		const [n, setN] = useState(1);
		const [drawn, setDrawn] = useState("");
		const stage = useRef(null);
		const show = () => setDrawn(stage.current.find("Text").map(x => `${x.text()} ${x.fill()}`).join(", "));
		return <Color.Provider value={n % 2 ? "red" : "blue"}>
			<button id="next" onClick={() => setN(n + 1)}>{n}</button><button id="show" onClick={show}>{drawn}</button>
			<button id="press" onClick={() => stage.current.findOne("Rect").fire("click")}>press</button>
			<FiberProvider><Stage ref={stage} width={100} height={50}><Layer>
				<Counter n={n}/><OldText n={n}/>{n < 3 && <Text text="first"/>}
				<Suspense fallback={<Text text="wait"/>}><Loaded/></Suspense>
			</Layer></Stage></FiberProvider>
		</Color.Provider>;
	}, [["click", "#show"], ["click", "#press"], ["click", "#show"], ["click", "#next"], ["click", "#show"], ["click", "#next"], ["click", "#show"]]],

	"framer-motion and react-transition-group": [() => {
		const [list, setList] = useState(fruits);
		return <>
			<button id="turn" onClick={() => setList(x => [...x.slice(1), x[0]])}>turn</button><button id="cut" onClick={() => setList(x => x.slice(1))}>cut</button>
			<ul><AnimatePresence mode="popLayout">{list.map(x => <motion.li key={x} layout exit={{ opacity: 0 }} transition={{ duration: .05 }}>{x}</motion.li>)}</AnimatePresence></ul>
			<TransitionGroup>{list.map(x => <Fading key={x}>{x}</Fading>)}</TransitionGroup>
		</>;
	}, [["click", "#turn"], ["click", "#cut"]]],

	"events: what listens to the document sees the new page": [() => {
		const [count, setCount] = useState(0);
		const [seen, see] = useState("");
		useEffect(() => {
			const tell = event => { if (event.target.closest("section")) see(x => `${x} ${count}`); };
			document.addEventListener("click", tell);
			return () => document.removeEventListener("click", tell);
		}, [count]);
		return <section onClick={() => see(x => `${x} parent ${count}`)}><button id="more" onClick={() => setCount(x => x + 1)}>more</button><p>{seen}</p></section>;
	}, [["click", "#more"], ["click", "#more"], ["click", "p"]]],

	"events: a click that changes a state, before the change of a checkbox or a radio": [() => {
		const [value, choose] = useState("a"), [is_on, turn] = useState(false), [rating, rate] = useState(2);
		const [log, setLog] = useState([]);
		const say = x => setLog(list => [...list, x]);
		return <div onClick={() => say("parent")}>
			{["a", "b"].map(x => <label key={x} id={x}><input type="radio" name="one" checked={value === x} onClick={() => say(`click ${value}`)} onChange={() => { say(`change ${value}`); choose(x); }}/>{x}</label>)}
			<label id="on"><input type="checkbox" checked={is_on} onClick={event => { event.stopPropagation(); say("on"); }} onChange={event => { say(event.target.checked); turn(event.target.checked); }}/></label>
			<label id="kept"><input type="checkbox" checked={false} onClick={() => say("kept")} onChange={() => {}}/></label>
			<label id="free"><input type="checkbox" onClick={() => say("free")} onChange={event => say(event.target.checked)}/></label>
			{[1, 2, 3].map(x => <label key={x} id={`star${x}`}><input type="radio" name="star" checked={rating === x} onClick={() => { if (rating === x) rate(null); }} onChange={() => rate(x)}/></label>)}
			<p>{log.join(" ")}. {value} {String(is_on)} {rating}</p>
			<button id="state" onClick={() => say([...document.querySelectorAll("input")].map(x => Number(x.checked)).join(""))}/>
		</div>;
	}, ["#b", "#state", "#b", "#a", "#on", "#state", "#on", "#kept", "#state", "#free", "#free", "#star3", "#state", "#star3", "#state", "#star1", "#state"].map(x => ["click", x])],

	"events: a parent of a portal can stop them before the document": [() => {
		const [log, setLog] = useState([]), [inner, setInner] = useState(null);
		const say = x => setLog(list => [...list, x]);
		useEffect(() => {
			const tell = event => { if (event.target.closest("[data-far]")) say(`document ${event.type}`); };
			for (const x of ["click", "keydown"]) document.addEventListener(x, tell);
			return () => { for (const x of ["click", "keydown"]) document.removeEventListener(x, tell); };
		}, []);
		return <section onClick={() => say("outer")} onKeyDown={event => { say("key"); event.stopPropagation(); }}>
			{createPortal(<div data-far="" onClick={() => say("far")}>
				<button id="far">far</button><div ref={setInner}/>
				<div onClick={event => { say("stopped"); event.stopPropagation(); }}>{inner && createPortal(<button id="inner" onClick={() => say("inner")}>inner</button>, inner)}</div>
			</div>, document.body)}
			<p>{log.join(" ")}</p>
		</section>;
	}, [["click", "#far"], ["press", "k"], ["click", "#inner"], ["press", "k"]]],

	"fields: where the caret begins": [() => {
		const [log, setLog] = useState("");
		return <>
			<textarea defaultValue={"one\ntwo"}/><textarea value="abc" readOnly/><input defaultValue="abc"/><input value="abc" readOnly/>
			<button id="go" onClick={() => setLog([...document.querySelectorAll("input, textarea")].map(x => { x.focus(); return x.selectionStart; }).join())}>{log}</button>
		</>;
	}, [["click", "#go"]]],
};

function Fading({ children, ...props })
{
	const ref = React.useRef(null);
	return <CSSTransition {...props} nodeRef={ref} timeout={60} classNames="fade"><b ref={ref}>{children}</b></CSSTransition>;
}

window.names = Object.keys(kits);

// It draws the component and returns the steps.
window.run = name => {
	const [Kit, steps] = kits[name];
	const root = document.createElement("div");
	document.body.append(root);
	createRoot(root).render(<Kit/>);
	return new Promise(resolve => setTimeout(resolve, 200, steps));
};
