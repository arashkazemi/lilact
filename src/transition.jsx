/*

	Lilact
	Copyright (C) 2024-2026 Arash Kazemi <contact.arash.kazemi@gmail.com>
	All rights reserved.
	BSD-2-Clause

	Redistribution and use in source and binary forms, with or without
	modification, are permitted provided that the following conditions are met:

	* Redistributions of source code must retain the above copyright
		notice, this list of conditions and the following disclaimer.
	* Redistributions in binary form must reproduce the above copyright
		notice, this list of conditions and the following disclaimer in the
		documentation and/or other materials provided with the distribution.

	THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS"
	AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE
	IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE
	ARE DISCLAIMED. IN NO EVENT SHALL <COPYRIGHT HOLDER> BE LIABLE FOR ANY
	DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES
	(INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES;
	LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND
	ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT
	(INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF
	THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.

*/

/**
 * Animating what enters the page and what leaves it. These are the components of `react-transition-group`.
 *
 * ```jsx live
 * import { CSSTransition, useState } from "lilact";
 *
 * export default function App() {
 *   const [is_open, setOpen] = useState(true);
 *   return <>
 *     <style>{`.fade { transition: opacity .4s, transform .4s } .fade-enter, .fade-exit-active { opacity: 0; transform: translateX(30px) } .fade-enter-active { opacity: 1; transform: none }`}</style>
 *     <button onClick={() => setOpen(!is_open)}>{is_open ? "Hide" : "Show"}</button>
 *     <CSSTransition in={is_open} timeout={400} classNames="fade" unmountOnExit><p className="fade">Here it is.</p></CSSTransition>
 *   </>;
 * }
 * ```
 */

import Lilact from './lilact.jsx';

//import { setTimeout, clearTimeout } from "./timers.jsx"
import { Children, isKeyed, keyOf } from "./misc.jsx"
import { useEffect, useMemo, useState } from "./hooks.jsx"

import { CORE, CHILD_CLASS_ADDENDUM } from "./symbols.jsx"
import { forElements } from "./core.jsx"

/* States */
const UNMOUNTED = "unmounted";
const EXITED = 	  "exited";
const ENTERING =  "entering";
const ENTERED =   "entered";
const EXITING =   "exiting";


/**
 * Transition component that manages enter/exit lifecycle and calls callbacks based on state changes.
 *
 * @param props - Component props.
 * @param props.in - Boolean/flag indicating whether the component should be entered/shown.
 * @param [props.timeout=defaultTransitionTimeout] - Duration in milliseconds, or `{ enter, exit, appear }`. If `appear` isn't
 * given, it is the same as `enter`.
 * @param [props.mountOnEnter=false] - If true, mount the child only when entering.
 * @param [props.unmountOnExit=false] - If true, unmount the child after exiting. It isn't mounted before it enters either.
 * @param [props.appear=false] - If true, run the enter transition on initial mount.
 * @param props.onEnter - Called when entering begins. The callbacks of entering receive `true` if it is the first appearance.
 * @param props.onEntering - Called while the component is entering.
 * @param props.onEntered - Called when entering completes.
 * @param props.onExit - Called when exiting begins.
 * @param props.onExiting - Called while the component is exiting.
 * @param props.onExited - Called when exiting completes.
 * @param props.children - Render prop receiving transition state/props.
 */
export function Transition({
	in: inProp,
	timeout = Lilact.defaultTransitionTimeout,
	mountOnEnter = false,
	unmountOnExit = false,
	appear = false,
	onEnter,
	onEntering,
	onEntered,
	onExit,
	onExiting,
	onExited,
	children,

	// this is underscored to prevent accidental setting by the user.
	// i added it to the Transition itself to simplify the implementation,
	// but the user should use CSSTransition itself.
	_classNames: classNames
}) {
	const core = this[CORE];
	const { enter = 0, exit = 0, appear: first = enter } = typeof(timeout)==='object'? timeout ?? {} : { enter: timeout, exit: timeout };

	core.childFunctionHandler = func=>func(core.mount_state);
	core.events = { onEnter, onEntering, onEntered, onExit, onExiting, onExited }; // the last ones are called

	if(!core.mount_state) {
		core.is_appearing = Boolean(inProp && appear);
		if(inProp) core.mount_state = appear? EXITED : ENTERED;
		else core.mount_state = mountOnEnter || unmountOnExit? UNMOUNTED : EXITED;
	}
	// what enters is drawn first as it was before that
	if(inProp && core.mount_state===UNMOUNTED) core.mount_state = EXITED;

	if(classNames) core[CHILD_CLASS_ADDENDUM] = classesOf(core, classNames);

	useEffect(()=>()=>clearTimeout(core.timer), []);

	useEffect(()=>{
		const { mount_state: state } = core;

		const set = (state, callback)=>{
			core.mount_state = state;
			if(classNames && state!==UNMOUNTED) setClasses(core, classesOf(core, classNames));
			this.forceUpdate(callback);
		};

		const start = (state, last_state, name, first_class, duration, finish)=>{
			const { is_appearing } = core;
			const call = suffix=>core.events[name+suffix]?.(is_appearing);

			clearTimeout(core.timer);
			call("");

			// the browser should see where it begins from, otherwise it isn't animated
			if(classNames) setClasses(core, `${core[CHILD_CLASS_ADDENDUM] ?? ''} ${first_class ?? ''}`);
			forElements(core.outlet, x=>x.element.scrollTop);

			set(state, ()=>{
				call("ing");
				clearTimeout(core.timer);
				core.timer = setTimeout(()=>set(last_state, ()=>{
					call("ed");
					finish?.();
				}), duration);
			});
		};

		if(inProp) {
			if(state===ENTERING || state===ENTERED) return;

			const { is_appearing } = core;
			start(ENTERING, ENTERED, "onEnter", is_appearing && classNames?.appear || classNames?.enter, is_appearing? first : enter);
		}
		else {
			if(state===UNMOUNTED || state===EXITING || state===EXITED) return;

			core.is_appearing = false;
			start(EXITING, EXITED, "onExit", classNames?.exit, exit, ()=>{
				if(unmountOnExit && core.mount_state===EXITED) set(UNMOUNTED);
			});
		}
	}, [inProp, enter, exit]);

	return core.mount_state===UNMOUNTED? null : children;
}

// The classes of the current state. If the ones of the first appearance aren't given, it is like the other times.
function classesOf({ mount_state: state, is_appearing }, names)
{
	const type = state===ENTERING || state===ENTERED? "enter" : "exit";
	const parts = state===ENTERING || state===EXITING? ["", "Active"] : ["Done"];

	return parts.map(part=>type==="enter" && is_appearing && names[`appear${part}`] || names[type+part]).filter(Boolean).join(" ");
}

// They are added to the classes of the outermost elements. The components that are in between don't need to be rendered.
function setClasses(core, classes)
{
	core[CHILD_CLASS_ADDENDUM] = classes;
	forElements(core.outlet, x=>x.updateElementClass?.(x.applied_props));
}


/**
 * CSSTransition component that extends Transition by applying CSS class names during enter/exit phases.
 *
 * Lilact accepts multiple children for CSSTransition. This has the benefit
 * of receiving single events on multiple animated components.
 *
 * @param props - Component props.
 * @param props.in - Boolean/flag indicating whether the component should be entered/shown.
 * @param [props.timeout=defaultTransitionTimeout] - Duration in milliseconds, or `{ enter, exit, appear }`. If `appear` isn't
 * given, it is the same as `enter`.
 * @param [props.classNames="fade"] - What the classes begin with. For `fade`, the elements have `fade-enter fade-enter-active` while they
 * enter, and `fade-enter-done` after that. In the same way, they have `fade-exit fade-exit-active` and then `fade-exit-done`. In the
 * first appearance, they also have `fade-appear fade-appear-active`, and `fade-appear-done`. The animation begins from the styles of
 * `fade-enter` and goes to the ones of `fade-enter-active`, that should have the `transition` too. It can also be an object with
 * `enter`, `enterActive`, `enterDone`, `exit`, `exitActive`, `exitDone`, `appear`, `appearActive` and `appearDone`.
 * @param [props.mountOnEnter=false] - If true, mount the child only when entering.
 * @param [props.unmountOnExit=false] - If true, unmount the child after exiting. It isn't mounted before it enters either.
 * @param [props.appear=false] - If true, run the enter transition on initial mount.
 * @param props.children - Render prop receiving transition state/props.
 * @param props.onEnter - Called when entering begins. The callbacks of entering receive `true` if it is the first appearance.
 * @param props.onEntering - Called while the component is entering.
 * @param props.onEntered - Called when entering completes.
 * @param props.onExit - Called when exiting begins.
 * @param props.onExiting - Called while the component is exiting.
 * @param props.onExited - Called when exiting completes.
 */
export function CSSTransition({
	in: inProp,
	timeout = Lilact.defaultTransitionTimeout,
	classNames = "fade",
	mountOnEnter = false,
	unmountOnExit = false,
	appear = false,
	children,
	onEnter, onEntering, onEntered,
	onExit, onExiting, onExited,
}) {

	if(typeof(classNames)==='string') {
		const prefix = classNames;
		classNames = {};

		for(const part of ["", "Active", "Done"]) {
			const nameOf = type=>`${prefix}-${type}${part && "-"}${part.toLowerCase()}`;
			classNames[`enter${part}`] = nameOf("enter");
			classNames[`exit${part}`] = nameOf("exit");
			classNames[`appear${part}`] = `${nameOf("enter")} ${nameOf("appear")}`;
		}
	}

	return (
		<Transition
			in={inProp}
			timeout={timeout}
			mountOnEnter={mountOnEnter}
			unmountOnExit={unmountOnExit}
			appear={appear}
			onEnter={onEnter}
			onEntering={onEntering}
			onEntered={onEntered}
			onExit={onExit}
			onExiting={onExiting}
			onExited={onExited}
			_classNames={classNames}
		>
			{children}
		</Transition>
		);
}


/**
 * Switches between keyed children with `CSSTransition`.
 * Ensures each child key gets its own `CSSTransition` instance to avoid state loss.
 *
 * @param {object} props
 * @param {Array} props.children
 *   The set of children to switch between. Each child should have a stable `key`
 *   (or your `key` will fall back to its index).
 * @param {*} props.activeKey
 *   The key of the currently active child.
 * @param {"out-in" | "in-out"} [props.mode="out-in"]
 *   Controls sequencing when `activeKey` changes:
 *   - `"out-in"`: outgoing transitions out first, incoming transitions in after exit completes.
 *   - `"in-out"`: incoming transitions in first, outgoing transitions out after the incoming finishes entering
 *     (relies on `onEntered`).
 * @param {number} [props.timeout=Lilact.defaultTransitionTimeout]
 *   Transition timeout passed to each `CSSTransition`.
 * @param {string} [props.classNames="switch"]
 *   Base className(s) used by `CSSTransition` to apply enter/exit classes.
 * @param {boolean} [props.mountOnEnter=false]
 *   Whether to mount the transitioning child only when it begins entering.
 * @param {boolean} [props.unmountOnExit=false]
 *   Whether to unmount the child after it finishes exiting.
 * @param {boolean} [props.appear=false]
 *   Whether to run the initial transition on first mount.
 *
 * @param {(isAppearing: boolean) => void} [props.onExited]
 *   Called when the outgoing child finishes exiting.
 * @param {(isAppearing: boolean) => void} [props.onEnter]
 *   Called when a child begins entering.
 * @param {(isAppearing: boolean) => void} [props.onExiting]
 *   Called when a child begins exiting.
 * @param {(isAppearing: boolean) => void} [props.onEntered]
 *   Called when a child finishes entering. Used to implement `"in-out"` sequencing.
 *
 * @param {object} [props.csstProps]
 *   Any additional props are forwarded to each `CSSTransition` instance.
 */


export function SwitchTransition({
	children,
	activeKey,
	mode = "out-in", // "out-in" | "in-out"

	timeout = Lilact.defaultTransitionTimeout,
	classNames = "switch",

	mountOnEnter = false,
	unmountOnExit = false,
	appear = false,

	// callbacks (optional)
	onExited,
	onEnter,
	onExiting,
	onEntered,

	...csstProps
}) {
	const childArray = useMemo(() => Children.toArray(children), [children]);

	const [incomingKey, setIncomingKey] = useState(activeKey);

	// Outgoing key (the one that should exit) and phase flags
	const [exitingKey, setExitingKey] = useState(null);
	const [exitStarted, setExitStarted] = useState(false);

	// Controls whether the incoming (activeKey) is currently "in"
	const [enterAllowed, setEnterAllowed] = useState(true);

	// It is changed while it is rendered, so the incoming one doesn't begin before its turn.
	if (incomingKey !== activeKey) {
		const isReturning = activeKey === exitingKey;
		setIncomingKey(activeKey);

		if (mode === "out-in") {
			// Outgoing should exit immediately, and the incoming waits for it. If something is still exiting, it waits for that one.
			if (isReturning) setExitingKey(null);
			else if (enterAllowed) setExitingKey(incomingKey);

			setEnterAllowed(isReturning);
			setExitStarted(!isReturning);
		} else {
			// Incoming enters immediately, and the outgoing exits after that. What hasn't begun to exit is already there.
			setExitingKey(incomingKey);
			setExitStarted(isReturning && !exitStarted);
		}
	}

	const handleExited = key => (...args) => {
		onExited?.(...args);
		if (key !== exitingKey) return;

		setExitingKey(null);
		setExitStarted(false);
		setEnterAllowed(true);
	};

	const handleEntered = key => (...args) => {
		onEntered?.(...args);

		// Only the current one lets the outgoing one exit
		if (mode === "in-out" && key === activeKey && exitingKey !== null) setExitStarted(true);
	};

	return (
		<div style={{ position: "relative" }}>
			{childArray.map((child, index) => {
				const key = isKeyed(child) ? keyOf(child) : index;

				const isIncoming = key === activeKey;
				const isOutgoing = key === exitingKey;

				// Core rule:
				// - Incoming: in = enterAllowed
				// - Outgoing: in = !exitStarted
				// - Others: in = false
				const inProp = isIncoming
					? enterAllowed
					: isOutgoing
						? !exitStarted
						: false;

				return (
					<CSSTransition
						key={key}
						in={inProp}
						timeout={timeout}
						classNames={classNames}
						mountOnEnter={mountOnEnter}
						unmountOnExit={unmountOnExit}
						appear={appear}
						onEnter={onEnter}
						onExiting={onExiting}
						onEntered={handleEntered(key)}
						onExited={handleExited(key)}
						{...csstProps}
					>
						<div style={{ position: "absolute", inset: 0 }}>
							{child}
						</div>
					</CSSTransition>
				);
			})}
		</div>
	);
}


/**
 * Lilact doesn't need TransitionGroup, so it is the same as a fragment.
 * In Lilact all the transitions and timeouts are automatically grouped.
 *
 * The only missing feature here is the childFactory. I may add it in
 * the future, but there are simple workarounds for that.
 *
 * @param {object} props
 * @param {any} props.children - The transitions.
 */
export function TransitionGroup({ children }) {
	return children;
}
