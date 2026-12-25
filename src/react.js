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

export {
	createRef, use, useCallback, useContext, useDeferredValue, useEffect, useId, useImperativeHandle, useInsertionEffect,
	useLayoutEffect, useMemo, useReducer, useState, useSyncExternalStore, findDOMNode
} from "lilact";

const { CORE, MEMOIZED, shallowEqual, useCallback, useLayoutEffect, useState } = Lilact;

export const version = "19.2.0"; // the one that it follows. the libraries look at it.

// React makes the updates of all of these before the next event, with their effects
function update()
{
	Lilact.flushUpdates();
	Lilact.runPassiveEffects();
	Lilact.flushUpdates();
}

Lilact.addUrgentEvents([
	"click", "dblclick", "auxclick", "contextmenu", "mousedown", "mouseup", "pointerdown", "pointerup", "pointercancel", "touchstart", "touchend",
	"touchcancel", "keydown", "keypress", "keyup", "focusin", "focusout", "submit", "reset", "copy", "cut", "paste", "dragstart", "dragend", "drop",
	"beforeinput", "compositionstart", "compositionend"
], ()=>queueMicrotask(update));

Lilact.addUrgentEvents(["input", "change"], ()=>{
	Lilact.flushUpdates(); // the fields can't wait
	queueMicrotask(update);
});


// Elements

const [ELEMENT, PORTAL, FRAGMENT, FORWARD_REF, MEMO, LAZY, CONTEXT] =
	["transitional.element", "portal", "fragment", "forward_ref", "memo", "lazy", "context"].map(x=>Symbol.for(`react.${x}`));

export const Fragment = FRAGMENT;
export const StrictMode = Lilact.StrictMode;
export const Profiler = ({ children })=>children;
export const Activity = ({ mode, children })=>mode==="hidden"? null : children; // its state isn't kept
export const ViewTransition = Profiler;

export class Suspense extends Lilact.Suspense
{
	static defaultProps = { minDelay: 0, minShowTime: 0 };
}

function makeElement(type, key, props, $$typeof = ELEMENT)
{
	if(type===Lilact.Fragment) type = FRAGMENT;
	const entity = type==="form" && typeof(props.action)==='function'? Form : type===FRAGMENT? Lilact.Fragment : typeof(type)==='object' && type?.Consumer? type.Provider : type;

	return { $$typeof, type, key, props, entity, [CORE]: null };
}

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
	return jsx(type, withChildren({ ...config }, children));
}

export function cloneElement(element, config, ...children)
{
	if(!isValidElement(element)) throw new Error("Only an element can be cloned.");
	if(!element.$$typeof) return Lilact.cloneElement(element, config, ...children);

	const { key = element.key, ...props } = config ?? {};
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

const member = name=>({ configurable: true, get() { return this[CORE][name]; }, set(value) { this[CORE][name] = value; } });

Object.defineProperties(Component.prototype, {
	props: member("props"),
	state: member("state"),
	context: member("context"),
	isReactComponent: { value: {} },
	displayName: { configurable: true, get() { return this.constructor.displayName || this.constructor.name || "Component"; }, set(value) {
		Object.defineProperty(this, "displayName", { value, writable: true, configurable: true });
	} }
});

const { setState, forceUpdate, scheduleUpdate } = Lilact.Component.prototype;
Object.assign(Component.prototype, { setState, forceUpdate, scheduleUpdate });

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
		const loaded = Lilact.use(request);
		return createElement(loaded?.default ?? loaded, props);
	};
	return Object.assign(Lazy, { $$typeof: LAZY });
}

export function createContext(value)
{
	return Object.assign(Lilact.createContext(value), { $$typeof: CONTEXT });
}


// Hooks that are different

export const useRef = value=>Lilact.useRef(value);

export const useDebugValue = ()=>{};

export function useEffectEvent(callback)
{
	const latest = useRef(callback);
	Lilact.useInsertionEffect(()=>{ latest.current = callback; });
	return useCallback((...args)=>latest.current(...args), []);
}

export function useActionState(action, initial)
{
	const [state, setState] = useState(()=>initial);
	const [is_pending, start] = useTransition();
	const latest = useRef({ state: initial, queue: undefined });

	useLayoutEffect(()=>{ latest.current.action = action; });

	const dispatch = useCallback(payload=>{
		const { current } = latest;

		start(()=>current.queue = Promise.resolve(current.queue).catch(()=>{}).then(async ()=>{
			current.state = await current.action(current.state, payload);
			setState(()=>current.state);
		}));
	}, []);

	return [state, dispatch, is_pending];
}

// The transition whose function is running now, for useOptimistic. What is in it is called when the transition ends.
let transition = null;

function runTransition(callback)
{
	const [outer, own] = [transition, new Set];
	let result;

	transition = own;
	try { result = callback(); }
	finally { transition = outer; }

	const end = ()=>{ for(const x of own) x(); };
	if(Lilact.isThenable(result)) return result.then(value=>{ end(); return value; }, error=>{ end(); throw error; });

	end();
	return result;
}

export const startTransition = callback=>{ runTransition(callback); };

export function useTransition()
{
	const [is_pending, start] = Lilact.useTransition();
	return [is_pending, useCallback(callback=>{ start(()=>runTransition(callback)); }, [])];
}

export function useOptimistic(state, update = (state, value)=>typeof(value)==='function'? value(state) : value)
{
	const [values, setValues] = useState([]);

	const add = useCallback(value=>{
		const item = { value };
		setValues(values=>[...values, item]);

		const end = ()=>setValues(values=>values.filter(x=>x!==item));
		if(transition) transition.add(end);
		else end();
	}, []);

	return [values.reduce((state, { value })=>update(state, value), state), add];
}

const FormStatus = createContext({ pending: false, data: null, method: null, action: null });

export const useFormStatus = ()=>Lilact.useContext(FormStatus);

// What is drawn for a form whose action is a function.
function Form({ action, ...props })
{
	const [pending, start] = useTransition();
	const [data, setData] = useState(null);

	const submit = data=>new Promise(resolve=>{
		setData(data);
		start(async ()=>{
			try { await action(data); }
			finally { resolve(); }
		});
	});
	const value = pending? { pending, data, method: "post", action } : { pending, data: null, method: null, action: null };

	return createElement(FormStatus.Provider, { value }, { ...createElement("form", props), props: { ...props, action: submit } });
}

export { useActionState as useFormState }; // its older name, in react-dom

/** For what is made by the compiler of React, that imports it from react/compiler-runtime. */
export function c(size)
{
	const values = useRef(null);
	return values.current ??= Array(size).fill(Symbol.for("react.memo_cache_sentinel"));
}

export const cache = callback=>callback;
export const cacheSignal = ()=>null;
export const captureOwnerStack = ()=>null;

export async function act(callback)
{
	const result = await callback();
	Lilact.flushUpdates();
	return result;
}


// react-dom

export function createPortal(children, container, key)
{
	return makeElement(Lilact.Portal, keyFrom(key), { children, view: container }, PORTAL);
}

export const createRoot = container=>{
	const root = Lilact.createRoot(container);
	return { render: element=>{ root.render(element); }, unmount: root.unmount };
};

/** It draws the page again, as Lilact doesn't use what the server has drawn. */
export function hydrateRoot(container, element)
{
	const root = createRoot(container);
	root.render(element);
	return root;
}

export function flushSync(callback)
{
	const result = callback?.();
	Lilact.flushUpdates();
	return result;
}

export const unstable_batchedUpdates = (callback, ...args)=>callback(...args);

export const requestFormReset = form=>{ form.reset(); };

// They are only hints for the browser
const ignore = ()=>{};
export { ignore as addTransitionType, ignore as preconnect, ignore as prefetchDNS, ignore as preinit, ignore as preinitModule, ignore as preload, ignore as preloadModule };

const React = {
	version, Activity, Children, Component, Fragment, Profiler, PureComponent, StrictMode, Suspense, ViewTransition, act, addTransitionType: ignore, cache, cacheSignal, captureOwnerStack,
	cloneElement, createContext, createElement, createPortal, createRoot, flushSync, forwardRef, hydrateRoot, isValidElement, jsx, jsxs: jsx,
	jsxDEV: jsx, lazy, memo, preconnect: ignore, prefetchDNS: ignore, preinit: ignore, preinitModule: ignore, preload: ignore,
	preloadModule: ignore, requestFormReset, startTransition, unstable_batchedUpdates, useActionState, useDebugValue, useEffectEvent,
	useFormState: useActionState, useFormStatus, useOptimistic, useRef, useTransition
};

for(const name of [
	"createRef", "use", "useCallback", "useContext", "useDeferredValue", "useEffect", "useId", "useImperativeHandle", "useInsertionEffect",
	"useLayoutEffect", "useMemo", "useReducer", "useState", "useSyncExternalStore", "findDOMNode"
]) React[name] = Lilact[name];

export default React;
