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

/*
	lilact/react: what the libraries that are made for React import instead of react and react-dom. It is another face of the
	same Lilact, so both of them can be used in a page.

	The hooks are the ones of Lilact. The difference is in the elements that are made here. Their children, keys and refs are
	like the ones of React, and their components receive them as they are. See is_react in core.jsx.
*/

import * as Lilact from "lilact";

export { act, createRef, findDOMNode, flushSync, startTransition, useFormStatus } from "lilact";

const { COMPONENT, CORE, MEMOIZED, shallowEqual } = Lilact;

export const version = "19.3.0"; // the one that it follows. the libraries look at it.

// React makes the updates of all of these before the next event, with their effects
function update()
{
	Lilact.flushUpdates();
	Lilact.runPassiveEffects();
	Lilact.flushUpdates();
}

const urgent_events = [
	"click", "dblclick", "auxclick", "contextmenu", "mousedown", "mouseup", "pointerdown", "pointerup", "pointercancel", "touchstart", "touchend",
	"touchcancel", "keydown", "keypress", "keyup", "focusin", "focusout", "submit", "reset", "copy", "cut", "paste", "dragstart", "dragend", "drop",
	"beforeinput", "compositionstart", "compositionend"
];
let updated_event;

const updateAfter = event=>Lilact.isBeforeChange(event) || queueMicrotask(()=>{
	// it also reaches the window, where only what was requested in the meantime is made
	if(event!==updated_event || Lilact.default.update_set.size) update();
	updated_event = event;
});
const updateSoon = event=>{
	watchSelection(event);
	updateAfter(event);
};
const endChange = event=>{
	Lilact.endChange(event); // the fields can't wait
	updateAfter(event);
};
const change_events = ["input", "change"];
Lilact.addUrgentEvents(urgent_events, updateSoon);
Lilact.addUrgentEvents(change_events, endChange);

// They are made when an event leaves the root, or the element of a portal. So what listens to the document already sees the new page.
function updateAt(container)
{
	for(const x of urgent_events) container.addEventListener(x, updateSoon);
	for(const x of change_events) container.addEventListener(x, endChange);
}


// Elements

const [ELEMENT, PORTAL, FRAGMENT, FORWARD_REF, MEMO, LAZY, CONTEXT] =
	["transitional.element", "portal", "fragment", "forward_ref", "memo", "lazy", "context"].map(x=>Symbol.for(`react.${x}`));

// The components that are symbols in React. The other renderers, and some libraries, look for them.
const { types } = Lilact.foreign;

function makeType(name, entity)
{
	const type = Symbol.for(`react.${name}`);
	types[type.description] = entity;
	return type;
}

export const Fragment = makeType("fragment", Lilact.Fragment);
export const StrictMode = makeType("strict_mode", Lilact.StrictMode);
export const Profiler = makeType("profiler", Lilact.Profiler);
export const Activity = makeType("activity", Lilact.Activity);
export const ViewTransition = makeType("view_transition", Lilact.Profiler);
export const Suspense = makeType("suspense", class Suspense extends Lilact.Suspense {
	static defaultProps = { minDelay: 0, minShowTime: 0 };
});

function makeElement(type, key, props, $$typeof = ELEMENT)
{
	if(type===Lilact.Fragment) type = FRAGMENT;
	const entity = typeof(type)==='symbol'? types[type.description] : type?.own_provider ?? type;

	return { $$typeof, type, key, props, entity, [CORE]: null };
}

// Some libraries don't use createElement, and make the same objects as React by themselves
Lilact.foreign.adopt = element=>element.$$typeof===ELEMENT? makeElement(element.type, element.key, element.props) : undefined;

const keyFrom = key=>key===undefined || key===null? null : String(key);

export function jsx(type, config, key)
{
	if("key" in config) {
		const { key: other, ...rest } = config;
		key ??= other;
		config = rest;
	}
	return makeElement(type, keyFrom(key), config);
}

export { jsx as jsxs, jsx as jsxDEV };

const withChildren = (props, children)=>children.length? { ...props, children: children.length===1? children[0] : children } : props;

export function createElement(type, config, ...children)
{
	const props = withChildren({ ...config }, children);
	const defaults = type?.defaultProps; // some libraries read them from the element
	for(const x in defaults) if(props[x]===undefined) props[x] = defaults[x];
	return jsx(type, props);
}
Lilact.foreign.createElement = createElement; // for the JSX that is transpiled in the page

export function cloneElement(element, config, ...children)
{
	if(!element) throw new Error("Only an element can be cloned."); // React accepts any other object, and some libraries use it
	if(element.entity && !element.$$typeof) return Lilact.cloneElement(element, config, ...children);

	const { key = element.key, ...props } = config ?? {};
	if(props.ref===undefined) delete props.ref; // the one of the element is kept
	return makeElement(element.type, keyFrom(key), withChildren({ ...element.props, ...props }, children));
}

export const isValidElement = value=>value?.$$typeof===ELEMENT || Lilact.isValidElement(value) && !value.$$typeof;


// Children

const escapeKey = key=>key.replace(/\/+/g, "$&/");

function mapInto(result, children, callback, prefix, path)
{
	const is_nothing = children===undefined || children===null || typeof(children)==='boolean';

	if(!is_nothing && typeof(children)==='object' && !children.$$typeof && children[Symbol.iterator]) {
		[...children].forEach((x, i)=>mapInto(result, x, callback, prefix, `${path || "."}${path? ":" : ""}${keyIn(x, i)}`));
		return result;
	}

	const child = is_nothing? null : children;
	const key = path || `.${keyIn(child, 0)}`;
	const mapped = callback(child);

	if(Array.isArray(mapped)) mapInto(result, mapped, x=>x, `${escapeKey(key)}/`, "");
	else if(mapped!==undefined && mapped!==null && typeof(mapped)!=='boolean') {
		const own = mapped.$$typeof===ELEMENT && mapped.key!==null && mapped.key!==child?.key? `${escapeKey(mapped.key)}/` : "";
		result.push(mapped.$$typeof===ELEMENT? makeElement(mapped.type, prefix + own + key, mapped.props) : mapped);
	}
	return result;
}

const keyIn = (child, index)=>child?.$$typeof && child.key!==null? `$${child.key.replace(/[=:]/g, x=>x==="="? "=0" : "=2")}` : index.toString(36);

export const Children = {
	map(children, callback, self) {
		if(children===undefined || children===null) return children;
		let index = 0;
		return mapInto([], children, x=>callback.call(self, x, index++), "", "");
	},
	forEach(children, callback, self) {
		Children.map(children, (x, i)=>{ callback.call(self, x, i); });
	},
	count(children) {
		let count = 0;
		Children.map(children, ()=>{ count++; });
		return count;
	},
	toArray: children=>Children.map(children, x=>x) ?? [],
	only(children) {
		if(!isValidElement(children)) throw new Error("React.Children.only expected to receive a single React element child.");
		return children;
	}
};


// Classes. They are functions, as the older libraries call them without new.

export function Component(props, context)
{
	this[CORE] = Lilact.createCore(this, props);
	this[CORE].context = context;
	this[CORE].is_react = true;
}

// What the libraries read from the inner parts of React, to give the contexts of the page to the components of another renderer.
const fiberOf = core=>core && (core.fiber ??= {
	get type() { return core.entity?.context ?? core.entity; },
	get stateNode() { return core.element ?? core.component; },
	get memoizedState() { return core.hooks?.reduceRight((next, { id })=>({ memoizedState: id, next }), null); },
	get return() { return fiberOf(core.parent); },
	get child() {
		if(core.outlet) return fiberOf(core.outlet[0]);
		const [current] = Lilact.default.current_component; // it is being rendered, and is not in its parent yet
		return current===core? undefined : fiberOf(current);
	},
	get sibling() {
		const list = core.parent?.outlet;
		return fiberOf(list?.[list.indexOf(core)+1]);
	}
});

const own = name=>function(value) { Object.defineProperty(this, name, { value, writable: true, configurable: true }); };

// Some libraries copy the members of a prototype to another one, where there is no component
const member = name=>({ configurable: true, get() { return this[CORE]?.[name]; }, set(value) { if(this[CORE]) this[CORE][name] = value; } });

const members = { props: member("props"), state: member("state"), context: member("context") };

// A class that only has the members of Component, and is not made from it
Lilact.foreign.adoptComponent = (component, props, context)=>{
	const { state } = component;
	Component.call(component, props, context);
	Object.defineProperties(component, members);
	if(state!==undefined) component.state = state;
};

Object.defineProperties(Component.prototype, {
	...members,
	isReactComponent: { value: {} },
	displayName: { configurable: true, get() { return this.constructor.displayName || this.constructor.name || "Component"; }, set: own("displayName") },
	_reactInternals: { configurable: true, get() { return fiberOf(this[CORE]); }, set: own("_reactInternals") }
});

const { setState, forceUpdate, scheduleUpdate } = Lilact.Component.prototype;
Object.assign(Component.prototype, {
	scheduleUpdate,

	// the other renderers give their own updater
	setState(state, callback) {
		if(this.updater) this.updater.enqueueSetState(this, state, callback, "setState");
		else setState.call(this, state, callback);
	},
	forceUpdate(callback) {
		if(this.updater) this.updater.enqueueForceUpdate(this, callback, "forceUpdate");
		else forceUpdate.call(this, callback);
	}
});

export function PureComponent(props, context)
{
	Component.call(this, props, context);
}

PureComponent.prototype = Object.assign(Object.create(Component.prototype), {
	constructor: PureComponent,
	isPureReactComponent: true,
	shouldComponentUpdate(props, state) { return !shallowEqual(this.props, props) || !shallowEqual(this.state, state); }
});


// Wrappers of the components

export const memo = (type, compare = null)=>({
	$$typeof: MEMO, type, compare,
	component: type?.[MEMOIZED]? type.component : type, isEqual: compare ?? shallowEqual, [MEMOIZED]: true, [CORE]: null
});

export function forwardRef(render)
{
	const forwarded = ({ ref = null, ...props })=>render(props, ref);
	return Object.assign(forwarded, { $$typeof: FORWARD_REF, render, displayName: render.displayName || render.name || "ForwardRef" });
}

export function lazy(load)
{
	let request;

	const Lazy = props=>{
		request ??= load();
		const loaded = use(request);
		return createElement(loaded?.default ?? loaded, props);
	};
	return Object.assign(Lazy, { $$typeof: LAZY });
}

export function createContext(value)
{
	const context = Lilact.createContext(value);
	context.own_provider.context = context;
	return Object.assign(context, {
		$$typeof: CONTEXT,
		Provider: context,
		Consumer: ({ children })=>children(useContext(context)),
		_currentValue: value, // these are for the other renderers
		_currentValue2: value
	});
}


// Hooks

// The renderers that are made with react-reconciler, like react-konva and react-three-fiber, put their own hooks in H.
const internals = { H: null, A: null, T: null, S: null };
export { internals as __CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE };

const isOther = ()=>internals.H && !Lilact.default.current_component[0];

const makeHook = (name, own = Lilact[name])=>(...args)=>isOther()? internals.H[name](...args) : own(...args);

const hooks = {
	useActionState: makeHook("useActionState", useOwnActionState), useDebugValue: makeHook("useDebugValue", ()=>{}),
	useRef: makeHook("useRef", value=>Lilact.useRef(value))
};
for(const name of [
	"use", "useCallback", "useContext", "useDeferredValue", "useEffect", "useEffectEvent", "useId", "useImperativeHandle", "useInsertionEffect",
	"useLayoutEffect", "useMemo", "useOptimistic", "useReducer", "useState", "useSyncExternalStore", "useTransition"
]) hooks[name] = makeHook(name);

export const {
	use, useActionState, useCallback, useContext, useDebugValue, useDeferredValue, useEffect, useEffectEvent, useId, useImperativeHandle,
	useInsertionEffect, useLayoutEffect, useMemo, useOptimistic, useReducer, useRef, useState, useSyncExternalStore, useTransition
} = hooks;

function useOwnActionState(action, initial)
{
	const [state, setState] = useState(()=>initial);
	const [is_pending, start] = useTransition();
	const latest = useRef({ state: initial, queue: undefined });

	useInsertionEffect(()=>{ latest.current.action = action; });

	const dispatch = useCallback(payload=>{
		const { current } = latest;

		start(()=>current.queue = Promise.resolve(current.queue).catch(()=>{}).then(async ()=>{
			current.state = await current.action(current.state, payload);
			setState(()=>current.state);
		}));
	}, []);

	return [state, dispatch, is_pending];
}

export { useActionState as useFormState }; // its older name, in react-dom

/** For what is made by the compiler of React, that imports it from react/compiler-runtime. */
export function c(size)
{
	if(isOther()) return internals.H.useMemoCache(size);

	const values = useRef(null);
	return values.current ??= Array(size).fill(Symbol.for("react.memo_cache_sentinel"));
}

export const cache = callback=>callback;
export const cacheSignal = ()=>null;
export const captureOwnerStack = ()=>null;


// react-dom

export function createPortal(children, container, key)
{
	watchPortals((container.ownerDocument ?? document).defaultView ?? window);
	return makeElement(portalTo(container), keyFrom(key), { children, view: container }, PORTAL);
}

const portals = new WeakMap;

// The portals of two elements are different components, so what is in them starts over in the other one
function portalTo(container)
{
	let entity = portals.get(container);
	if(!entity) {
		entity = function Portal(props) { return Lilact.Portal.call(this, props); };
		portals.set(container, entity);
		for(const type of portal_events) container.addEventListener(type, sendFromPortal);
		updateAt(container);
	}
	return entity;
}

const portal_events = [
	...urgent_events, ...change_events, "mousemove", "mouseover", "mouseout", "pointermove", "pointerover", "pointerout", "touchmove", "wheel",
	"drag", "dragenter", "dragleave", "dragover", "animationstart", "animationiteration", "animationend", "transitionend", "compositionupdate"
];
const watched = new WeakSet; // there may be portals in other windows

// In React, the events of a portal also reach the parents of its component, wherever they are in the page. They receive it when it leaves the
// element of the portal, so they can stop it before it reaches the document.
function watchPortals(view)
{
	if(watched.has(view)) return;
	watched.add(view);
	if(view!==window) watchPortals(window);

	for(const kind of ["mouse", "pointer"]) {
		for(const x of ["out", "over"]) view.addEventListener(kind+x, sendHover, true);
		for(const x of ["enter", "leave"]) view.addEventListener(kind+x, event=>{ event.is_sent_by_react = true; }, true); // the browser's own ones
	}

	for(const type of portal_events) view.addEventListener(type, event=>sendToParents(event, true), true);
}

const ownerOf = node=>{
	for(; node; node = node.parentNode ?? node.host) if(node[COMPONENT]) return node[COMPONENT][CORE];
};

// onMouseEnter, onMouseLeave, and the ones of the pointer. What is in a portal is inside the parents of its component.
function sendHover(event)
{
	const { type, target, relatedTarget } = event;
	const kind = type.startsWith("mouse")? "mouse" : "pointer";
	const [here, other] = [ownerOf(target), ownerOf(relatedTarget)];
	if(type===`${kind}over` && (other || Lilact.foreign.rootOf(relatedTarget))) return; // it was already sent by the other one

	const parentsOf = core=>{
		const list = [];
		for(; core; core = core.parent) if(core.element && !core.portal) list.push(core);
		return list;
	};
	const [from, to] = (type===`${kind}over`? [undefined, here] : [here, other]).map(parentsOf);

	const send = (name, cores)=>{
		for(const { element, listeners } of cores) {
			const listener = listeners?.[`on${kind}${name}`]?.listener;
			if(listener && !(element.disabled && name==="enter" && kind==="mouse")) {
				Lilact.wrapListener(x=>{
					Object.assign(x, { type: `${kind}${name}`, target: (name==="leave"? from : to)[0].element });
					listener(x);
				}).call(element, event);
			}
		}
	};
	send("leave", from.filter(x=>!to.includes(x)));
	send("enter", to.filter(x=>!from.includes(x)).reverse());
}

// A portal can be inside of another one. Only the inner one sends it.
function sendFromPortal(event)
{
	let core = ownerOf(event.target);
	while(core && !core.portal) core = core.parent;
	if(core?.portal===event.currentTarget) sendToParents(event, false);
}

function sendToParents(event, is_capture)
{
	const path = event.composedPath();
	const parents = [];
	let is_outside = false;

	for(let core = path.find(x=>x[COMPONENT])?.[COMPONENT][CORE]; core; core = core.parent) {
		if(core.portal) is_outside = true;
		else if(is_outside && core.listeners && !path.includes(core.element)) parents.push(core);
	}
	if(is_capture) parents.reverse();

	for(const { element, listeners } of parents) {
		for(const x of Object.values(listeners)) {
			if(x.is_capture===is_capture && x.types.includes(event.type)) x.send(element, event);
		}
		if(event.cancelBubble) break;
	}
	if(parents.length) queueMicrotask(update);
}

// In React, onSelect is not the event of the browser. It tells about every change of the selection in a field, or in what can be edited,
// and also when only the caret is moved.
const text_types = new Set("text search url tel email password number date datetime-local month week time color range".split(" "));
const isEditable = ({ localName, type, contentEditable })=>contentEditable==="true" || localName==="textarea" || localName==="input" && text_types.has(type);

let field, selection, is_pressed;

function watchSelection(event)
{
	const { type, target } = event;

	if(type==="focusin") {
		if(isEditable(target)) [field, selection] = [target, undefined];
	}
	else if(type==="focusout") field = undefined;
	else if(type==="mousedown") is_pressed = true;
	else if(["mouseup", "contextmenu", "dragend", "keydown", "keyup", "selectionchange"].includes(type)) {
		if(!type.startsWith("key") && type!=="selectionchange") is_pressed = false;
		if(is_pressed || !field || field.getRootNode().activeElement!==field) return;

		const { anchorNode, anchorOffset, focusNode, focusOffset } = field.ownerDocument.getSelection() ?? {};
		const current = "selectionStart" in field? [field.selectionStart, field.selectionEnd] : [anchorNode, anchorOffset, focusNode, focusOffset];
		if(selection && shallowEqual(selection, current)) return;
		selection = current;

		const cores = [];
		for(let core = ownerOf(field); core; core = core.parent) if(core.listeners) cores.push(core);

		let is_stopped = false;
		const send = (name, list)=>{
			for(const { element, listeners } of list) {
				if(!listeners[name] || is_stopped) continue;
				Lilact.wrapListener(x=>{
					Object.assign(x, { type: "select", target: field });
					listeners[name].listener(x);
					is_stopped = x.isPropagationStopped();
				}).call(element, event);
			}
		};
		send("onselectcapture", [...cores].reverse());
		send("onselect", cores);
	}
}
globalThis.document?.addEventListener("selectionchange", updateSoon);

// The options are onCaughtError and onUncaughtError
export const createRoot = (container, options)=>{
	const root = Lilact.createRoot(container, options);
	updateAt(container);
	return { render: element=>{ root.render(element); }, unmount: root.unmount };
};

/** It draws the page again, as Lilact doesn't use what the server has drawn. */
export function hydrateRoot(container, element, options)
{
	const root = createRoot(container, options);
	root.render(element);
	return root;
}

// From react-dom/server. It works in the browser, as the packages that make a text of an icon or a tooltip use it.
export const renderToStaticMarkup = Lilact.foreign.drawAsText;
export { renderToStaticMarkup as renderToString };

export const unstable_batchedUpdates = (callback, ...args)=>callback(...args);

export const requestFormReset = form=>{ form.reset(); };

// They are only hints for the browser
const ignore = ()=>{};
export { ignore as addTransitionType, ignore as preconnect, ignore as prefetchDNS, ignore as preinit, ignore as preinitModule, ignore as preload, ignore as preloadModule };

const { act, createRef, findDOMNode, flushSync, startTransition, useFormStatus } = Lilact;

export default {
	...hooks, version, Activity, Children, Component, Fragment, Profiler, PureComponent, StrictMode, Suspense, ViewTransition, act,
	addTransitionType: ignore, cache, cacheSignal, captureOwnerStack, cloneElement, createContext, createElement, createPortal, createRef,
	createRoot, findDOMNode, flushSync, forwardRef, hydrateRoot, isValidElement, jsx, jsxs: jsx, jsxDEV: jsx, lazy, memo, preconnect: ignore,
	prefetchDNS: ignore, preinit: ignore, preinitModule: ignore, preload: ignore, preloadModule: ignore, renderToStaticMarkup,
	renderToString: renderToStaticMarkup, requestFormReset, startTransition,
	unstable_batchedUpdates, useFormState: useActionState, useFormStatus,
	__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE: internals
};
