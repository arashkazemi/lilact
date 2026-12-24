/*
	Large collections of components that are made for React, used by the mouse and the keyboard. See react.mjs. Each one has a
	component, and what is done with it.
*/
import React, { useState } from "react";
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

const fruits = ["Apple", "Banana", "Cherry"];
const options = fruits.map(x => ({ value: x, label: x }));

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

	"framer-motion and react-transition-group": [() => {
		const [list, setList] = useState(fruits);
		return <>
			<button id="turn" onClick={() => setList(x => [...x.slice(1), x[0]])}>turn</button><button id="cut" onClick={() => setList(x => x.slice(1))}>cut</button>
			<ul><AnimatePresence mode="popLayout">{list.map(x => <motion.li key={x} layout exit={{ opacity: 0 }} transition={{ duration: .05 }}>{x}</motion.li>)}</AnimatePresence></ul>
			<TransitionGroup>{list.map(x => <Fading key={x}>{x}</Fading>)}</TransitionGroup>
		</>;
	}, [["click", "#turn"], ["click", "#cut"]]],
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
