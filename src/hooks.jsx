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

import Lilact from './lilact.jsx';
import { isEmpty, isThenable, shallowEqual } from "./misc.jsx"
import { onRollBack, catchLateError, markPath } from "./core.jsx"

import { CORE, COMPONENT, FORWARDED } from "./symbols.jsx"


/** @ignore It is thrown when the code of a component is replaced, and its hooks aren't the same anymore. See core.jsx. */
export const HOOKS_CHANGED = new Error("The hooks are changed.");

/**
 * Hook wrapper/primitive used to implement custom hooks.
 * Can be used by the user, but not encouraged. Only use after you
 * study how Lilact itself uses it.
 *
 * @param {string} [kind] - The kind of the hook. In a hot reload, the component starts over if the kinds are changed.
 * @returns {hook} Hook result.
 */
export function useHook(kind)
{
	const core = Lilact.current_component[0];
	const index = core.hook_index++;
	const is_new = core.hooks[index]===undefined;

	if(core.must_match_hooks && (is_new || core.hook_kinds[index]!==kind)) throw HOOKS_CHANGED;

	if(is_new) {
		core.hooks.push({});
		core.hook_kinds.push(kind);
	}
	return core.hooks[index];
}

// If a component changes its own state while it is rendering, it is rendered again at once. See renderWithHooks in core.jsx.
function requestRender(core)
{
	if(Lilact.current_component?.[0]===core) core.must_repeat = true;
	else core.component.forceUpdate();
}

// Whether a hook can keep what it has. After the code is replaced, it can't.
const isKept = (deps, hk)=>deps!==undefined && hk.deps!==undefined && !Lilact.current_component[0].is_refreshing && shallowEqual(deps, hk.deps);

/**
 * Adds a state to a function component. The component is rendered again when it is set.
 *
 * @param {any} initialValue - Initial state value, or a function that returns it. The function is called only once.
 * @returns {Array} `[state, setState]`. `setState` accepts the new value, or a function that receives the previous
 * value and returns the new one. It is always the same function. If the new value is the same as the current one, nothing
 * is rendered. So to change an object or an array, give a new one: `setList([...list, item])`.
 *
 * @example
 * const [count, setCount] = useState(0);
 * return <button onClick={() => setCount(n => n + 1)}>{count}</button>;
 */
export function useState(initialValue)
{
	const hk = useHook("useState");

	if( isEmpty(hk) ) {
		if(typeof(initialValue)==='function') hk.value = initialValue();
		else hk.value = initialValue;
		
		hk.set_func = function(core, hk, value) {
			if(typeof(value)==='function') value = value(hk.value);
			if(Object.is(value, hk.value) && !core.is_crashed) return;

			hk.value = value;
			requestRender(core);
		}.bind(undefined, Lilact.current_component[0], hk);

	}

	return [hk.value, hk.set_func];
}

/**
 * Returns the same callback function until the dependencies change.
 *
 * @param {Function} callback - Function to memoize.
 * @param {Array<any>|Object} [deps] - Dependency list, or an object for shallow comparison.
 * @returns {Function} Memoized callback.
 *
 * @example
 * const select = useCallback(() => onSelect(id), [onSelect, id]);
 */
export function useCallback(callback, deps)
{
	if(
			deps !== undefined && !Array.isArray(deps) &&
			deps !== null && typeof deps !== "object"
		) 
	{
		throw new Error("Callback dependencies must be an array, object  or omitted.");
	}

	const hk = useHook("useCallback");

	if( !isEmpty(hk) ) {
		if(isKept(deps, hk)) {
			return hk.callback;
		}
	}

	if(hk?.cleanup) {
		hk.cleanup();
	}

	hk.deps = deps;
	hk.callback = callback;

	return hk.callback;
}

/**
 * Creates a context object for sharing a value through the component tree.
 *
 * @param {any} [defaultValue] - The value when there is no `Provider` above the component.
 * @returns {Object} A context object. Its `Provider` component receives the `value`. Its `Consumer` component receives a
 * function as its child, that is called with the current value. It is for the class components, and the others can use
 * {@link useContext}.
 *
 * @example
 * const Theme = createContext("light");
 *
 * const Label = () => <b className={useContext(Theme)}>text</b>;
 *
 * const App = () => <Theme.Provider value="dark"><Label/></Theme.Provider>;
 *
 * @example
 * <Theme.Consumer>{theme => <b className={theme}>text</b>}</Theme.Consumer>
 */
export function createContext(defaultValue)
{
	const prov = function({value, children}) {
		const core = this[CORE];

		// the memoized components in between should not stop the new value
		for(const [consumer, seen] of core.consumers ?? []) {
			if(Object.is(seen, value)) continue;
			markPath(consumer.parent, core);
			consumer.must_render = true;
		}

		return children;
	};

	const context = {
		default: defaultValue,
		Provider: prov,
		Consumer({ children }) {
			const draw = [children].flat().find(x=>typeof(x)==='function');
			if(!draw) throw new Error("The child of a Consumer should be a function that receives the value.");
			return draw(useContext(context));
		}
	};

	context.Provider.displayName = "Context.Provider";
	context.Consumer.displayName = "Context.Consumer";

	return context;
}

/**
 * Reads the current value from a context.
 *
 * @param {any} context - Context object created by `createContext`.
 * @returns {any} Current context value.
 */
export function useContext(context)
{
	return readContext(context, Lilact.current_component[0]);
}

/** @ignore Reads the context in a component, that is rendered again when the value changes. */
export function readContext(context, consumer)
{
	const provider = providerOf(context, consumer?.parent);

	if(provider) {
		(provider.consumers ??= new Map).set(consumer, provider.props.value);
		(consumer.providers ??= new Set).add(provider);
	}
	return valueOf(context, provider);
}

/** @ignore The value of the context in a core. */
export const findContext = (context, core)=>valueOf(context, providerOf(context, core));

function providerOf(context, core)
{
	while(core && core.entity!==context.Provider) core = core.parent;
	return core;
}

function valueOf(context, provider)
{
	if(!provider) return context.default;

	const { value } = provider.props;
	return value===undefined && !provider.is_react? context.default : value;
}

/**
 * Reads a promise or a context. Unlike the hooks, it can also be called in conditions and loops.
 *
 * While the promise is pending, the component waits, and the nearest `Suspense` above it shows its fallback. If the promise
 * is rejected, the error is given to the nearest error boundary. The promise should be the same in the next renders, so
 * create it outside of the component, or keep it by `useState` or `useMemo` in a component above the `Suspense`.
 *
 * @param {Promise|Object} resource - A promise, or a context that is created by `createContext`.
 * @returns {any} The result of the promise, or the value of the context.
 *
 * @example
 * const User = ({ request }) => <b>{use(request).name}</b>;
 *
 * const request = fetch("/user").then(x => x.json());
 *
 * <Suspense fallback="Loading..."><User request={request}/></Suspense>
 */
export function use(resource)
{
	if(resource?.Provider) return useContext(resource);
	if(!isThenable(resource)) throw new Error("use only accepts a promise or a context.");

	// the state is kept in the promise by the same names as in React, as some libraries set or read them
	if(resource.status==='fulfilled') return resource.value;
	if(resource.status==='rejected') throw resource.reason;

	if(resource.status===undefined) {
		resource.status = 'pending';
		resource.then(
			value=>{ resource.status = 'fulfilled'; resource.value = value; },
			reason=>{ resource.status = 'rejected'; resource.reason = reason; }
		);
	}

	throw resource;
}

/**
 * Reads a value from a store that is outside of Lilact, and renders the component when it changes. Many of the state
 * libraries are based on it.
 *
 * @param {Function} subscribe - Receives a function that should be called when the store changes, and returns a function that
 * stops it. If another function is given in the next render, the store is subscribed again. So define it outside of the
 * component, or keep it by `useCallback`.
 * @param {Function} getSnapshot - Returns the current value. It should return the same object until the store changes.
 * @returns {any} The current value.
 *
 * @example
 * const subscribe = update => {
 *   window.addEventListener("resize", update);
 *   return () => window.removeEventListener("resize", update);
 * };
 *
 * const Width = () => <p>{useSyncExternalStore(subscribe, () => window.innerWidth)}</p>;
 */
export function useSyncExternalStore(subscribe, getSnapshot)
{
	const latest = useRef();
	const { component } = Lilact.current_component[0];
	const value = getSnapshot();

	// it is not set while rendering, as the render may fail
	useLayoutEffect(()=>{ latest.current = { value, getSnapshot }; });

	useEffect(()=>{
		const check = ()=>{
			const { value, getSnapshot } = latest.current;
			let is_same = false;
			try { is_same = Object.is(value, getSnapshot()); } catch(e) {} // it is thrown again by the render
			if(!is_same) component.forceUpdate();
		};
		check(); // it may have changed since the render
		return subscribe(check);
	}, [subscribe]);

	return value;
}

/**
 * Returns a unique ID that stays the same in all the renders of the component.
 *
 * @param {string} [prefix="N"] - The beginning of the ID.
 * @returns {string} The unique ID.
 *
 * @example
 * const id = useId();
 * return <><label htmlFor={id}>Name</label><input id={id}/></>;
 */
export function useId(prefix="N")
{
	const hk = useHook("useId");

	if( isEmpty(hk) ) {
		hk.id = prefix+Lilact.id_num++;
	}

	return hk.id;
}

/**
 * Runs asynchronous work and tells whether it is still pending.
 *
 * @returns {Array} `[isPending, startTransition]`. `startTransition` accepts a function that can be asynchronous, and
 * returns a promise of its result.
 *
 * @example
 * const [isPending, startTransition] = useTransition();
 * const save = () => startTransition(async () => { await post(data); });
 * return <button disabled={isPending} onClick={save}>Save</button>;
 */
export function useTransition()
{
	const hk = useHook("useTransition");

	if( isEmpty(hk) ) {
		hk.count=0;

		hk.func = (async function(core, hk, fn) {
			if (hk.count === 0) {
				core.component.forceUpdate();
			}

			hk.count++;

			try {
				return await runTransition(fn);
			} finally {
				hk.count--;

				if (hk.count === 0) {
					core.component.forceUpdate();
				}
			}
		}).bind(undefined, Lilact.current_component[0], hk);

	}

	return [ hk.count!=0, hk.func ];
}

/**
 * Works like `useState`, but also keeps the value in the localStorage of the browser. The value should be serializable
 * to JSON.
 *
 * @param {string|Array} key - The key in localStorage. The members of an array are joined by colons.
 * @param {any} initialValue - The value, or a function that returns it, if there is nothing in localStorage.
 * @returns {Array} `[value, setValue]`
 *
 * @example
 * const [theme, setTheme] = useLocalStorage(["app", "theme"], "dark");
 */
export function useLocalStorage(key, initialValue)
{
	if(Array.isArray(key)) key = key.join(":");

	const hk = useHook("useLocalStorage");
	const core = Lilact.current_component[0];

	if( hk.key!==key ) {
		let value;
		try { value = JSON.parse(localStorage[key]); } catch(e) {} // it doesn't exist, or isn't written by this hook

		if(value===undefined) {
			value = typeof(initialValue)==='function'? initialValue() : initialValue;
			localStorage[key] = JSON.stringify(value);
		}

		hk.key = key;
		hk.value = value;
	}

	hk.set_func ??= (value)=>{
		if(typeof(value)==='function') value = value(hk.value);
		if(value===hk.value) return;

		localStorage[hk.key] = JSON.stringify(value);
		hk.value = value;
		core.component.forceUpdate();
	};

	return [hk.value, hk.set_func];
}

/**
 * Creates an object that stays the same in all the renders. Changing it doesn't render the component. If it is given to
 * the `ref` of an element, its `current` is the DOM element while the element is in the page, and `null` after that.
 *
 * @param {any} [initialValue=null] - Initial value of `current`.
 * @returns {Object} Ref object with `current`.
 *
 * @example
 * const input = useRef(null);
 * useEffect(() => input.current.focus(), []);
 * return <input ref={input}/>;
 */
export function useRef(initialValue)
{
	const hk = useHook("useRef");
	if(!arguments.length) initialValue = null;

	if( isEmpty(hk) ) {
		hk.current = initialValue;
	}

	return hk;
}

function checkDeps(name, deps)
{
	if(
			deps !== undefined && !Array.isArray(deps) &&
			deps !== null && typeof deps !== "object"
		) 
	{
		throw new Error(`${name} dependencies must be an array, object or omitted.`);
	}
}

function scheduleEffect(name, effects, effect, deps)
{
	checkDeps(name, deps);

	const hk = useHook(name);
	const core = Lilact.current_component[0];

	if( !isEmpty(hk) ) {
		if(isKept(deps, hk)) return;
	}

	const scheduled = new ScheduledEffect(core, hk, effects, effect);
	hk.deps = deps;

	onRollBack(()=>scheduled.cancel());

	// They are added after the children are rendered, so the effects of the children run first. See apply in core.jsx.
	core.scheduled_effects ??= [];
	core.scheduled_effects.push(scheduled);

	Lilact.effect_timeout ??= NATIVE_TIMERS.setTimeout( Lilact.processEffects, 0 );
}

class ScheduledEffect
{
	constructor(core, hk, effects, effect)
	{
		this.core = core;
		this.hk = hk;
		this.effects = effects;
		this.effect = effect;
		this.previous_deps = hk.deps;
	}

	add()
	{
		this.effects.add(this);
	}

	cancel()
	{
		this.hk.deps = this.previous_deps;
		this.effects.delete(this);
	}

	cleanup()
	{
		const { cleanup } = this.hk;
		this.hk.cleanup = undefined;
		if(typeof(cleanup)==='function') attempt(this.core, cleanup);
	}

	run()
	{
		const { core, hk } = this;
		if(core.is_unmounted || hk.is_dropped) return;

		if(hk.cleanup) this.cleanup();

		attempt(core, this.effect, result=>{
			hk.cleanup = result;
			if(core.is_unmounted || hk.is_dropped) this.cleanup();
		});
	}
}

// An error boundary can catch the errors of the effects. The other ones are reported as unhandled rejections, so a crash in an 
// effect doesn't stop the others.
function attempt(core, func, callback)
{
	const fail = e=>{ if(!catchLateError(core, e)) Promise.reject(e); };

	try {
		const result = func();
		if(isThenable(result)) result.then(callback).then(undefined, fail);
		else callback?.(result);
	}
	catch(e) {
		fail(e);
	}
}

/**
 * Runs an effect after the document is changed, and before the browser paints it. Use it to measure the elements.
 * Otherwise prefer `useEffect`.
 *
 * @param {Function} effect - The effect. It can return a cleanup function, that is called just before the next run of
 * the effect, and when the component is unmounted. It can also be asynchronous.
 * @param {Array<any>|Object} [deps] - Dependency list, or an object for shallow comparison. The effect runs again only if
 * it changes. Without it the effect runs after every render, and with an empty list it runs only once.
 * @returns {void}
 *
 * @example
 * useLayoutEffect(() => setHeight(ref.current.offsetHeight), [text]);
 */
export function useLayoutEffect(effect, deps)
{
	scheduleEffect("Layout effect", Lilact.layout_effects, effect, deps);
}

/**
 * Runs an effect after the component is drawn in the page.
 *
 * An effect doesn't run if its component is unmounted before it, or if the render fails. Its errors can be caught by an
 * error boundary.
 *
 * @param {Function} effect - The effect. It can return a cleanup function, that is called just before the next run of
 * the effect, and when the component is unmounted. It can also be asynchronous.
 * @param {Array<any>|Object} [deps] - Dependency list, or an object for shallow comparison. The effect runs again only if
 * it changes. Without it the effect runs after every render, and with an empty list it runs only once.
 * @returns {void}
 *
 * @example
 * useEffect(() => {
 *   const timer = setInterval(tick, 1000);
 *   return () => clearInterval(timer);
 * }, []);
 */
export function useEffect(effect, deps)
{
	scheduleEffect("Effect", Lilact.passive_effects, effect, deps);
}


/**
 * Runs an effect after the document is changed, and before the layout effects. It is meant for inserting styles.
 *
 * @param {Function} effect - The effect. It can return a cleanup function, that is called just before the next run of
 * the effect, and when the component is unmounted. It can also be asynchronous.
 * @param {Array<any>|Object} [deps] - Dependency list, or an object for shallow comparison. The effect runs again only if
 * it changes. Without it the effect runs after every render, and with an empty list it runs only once.
 * @returns {void}
 */
export function useInsertionEffect(effect, deps)
{
	scheduleEffect("Insertion effect", Lilact.insertion_effects, effect, deps);
}


/**
 * Keeps a computed value until the dependencies change.
 *
 * @param {Function} factory - Function that creates the value.
 * @param {Array<any>|Object} [deps] - Dependency list, or an object for shallow comparison.
 * @returns {any} The value.
 *
 * @example
 * const sorted = useMemo(() => [...items].sort(compare), [items]);
 */
export function useMemo(factory,deps)
{
	if(
			deps !== undefined && !Array.isArray(deps) &&
			deps !== null && typeof deps !== "object"
		) 
	{
		throw new Error("Memo dependencies must be an array or omitted.");
	}

	const hk = useHook("useMemo");

	if( !isEmpty(hk) ) {
		if(isKept(deps, hk)) {
			return hk.value;
		}
	}

	hk.deps = deps;
	hk.value = factory();

	return hk.value;
}

/**
 * Manages the state of a form that is submitted by an action.
 *
 * @param {Function} action - Receives the previous state and the `FormData` of the form, and returns the new state or a
 * promise of it.
 * @param {any} initialState - Initial state.
 * @returns {Array} `[state, formAction, isPending]`. `formAction` should be given to the `action` of the form.
 *
 * @example
 * const [message, submit, isPending] = useActionState(async (previous, data) => {
 *   await post(data.get("name"));
 *   return "Saved";
 * }, "");
 * return <form action={submit}><input name="name"/><button disabled={isPending}>Save</button>{message}</form>;
 */
export function useActionState(action, initialState)
{
	const hk = useHook("useActionState");
	const [is_pending, tran_start_func] = useTransition();

	if( isEmpty(hk) ) {

		hk.state = initialState;

		hk.form_action = (event)=>{
			event.preventDefault();

			return tran_start_func(
					async ()=> {
						const form_data = new FormData(event.target, event.submitter);
						hk.state = await hk.action(hk.state, form_data);
					}
				);
		}
	}

	hk.action = action;

	return [hk.state, hk.form_action, is_pending];
}

/**
 * Manages a state by a function that receives the actions.
 *
 * @param {Function} reducer - Receives the state and an action, and returns the new state.
 * @param {any} initialArg - Initial state, or the argument of `init`.
 * @param {Function} [init] - Returns the initial state.
 * @returns {Array} `[state, dispatch]`
 *
 * @example
 * const [count, dispatch] = useReducer((n, action) => action === "add" ? n + 1 : 0, 0);
 * return <button onClick={() => dispatch("add")}>{count}</button>;
 */
export function useReducer(reducer, initialArg, init) {
	const hk = useHook("useReducer");

	if(isEmpty(hk)) {
		hk.state = init ? init(initialArg) : initialArg;

		hk.dispatch = function(core, hk, action) {
			const newState = hk.reducer(hk.state, action);

			if (!Lilact.defaultIsEqual(newState, hk.state)) {
				hk.state = newState;
				requestRender(core);
			}
		}.bind(undefined, Lilact.current_component[0], hk);
	}

	hk.reducer = reducer;

	return [hk.state, hk.dispatch];
}




// todo: very simple implementation. and not lilactish at all! must be modified

/**
 * Returns a value that follows the given one with a delay of one more render. So the quick parts of the page are drawn
 * before the slow ones that depend on the deferred value.
 *
 * @param {any} value - Value to defer.
 * @param {any} [initialValue] - What is returned in the first render. By default it is the value itself.
 * @returns {any} Deferred value.
 */
export function useDeferredValue(value, initialValue)
{
	const { useEffect, useRef, useState } = Lilact;

	const [deferred, setDeferred] = useState(
		typeof initialValue !== "undefined" ? initialValue : value
	);
	const lastValueRef = useRef(value);
	const pendingRef = useRef(null);

	useEffect(() => {
		if (lastValueRef.current === value) return;
		lastValueRef.current = value;

		// Cancel any previously scheduled update
		if (pendingRef.current != null) {
			pendingRef.current.cancelled = true;
			pendingRef.current = null;
		}

		// Schedule update asynchronously using a microtask (Promise.resolve)
		const job = { cancelled: false };
		pendingRef.current = job;

		Promise.resolve().then(() => {
			if (job.cancelled) return;
			// Batch state update into next event loop tick so current render finishes first.
			setDeferred(value);
			pendingRef.current = null;
		});

		return () => {
			if (pendingRef.current) {
				pendingRef.current.cancelled = true;
				pendingRef.current = null;
			}
		};
	}, [value]);

	return deferred;
}

/**
 * Customizes the value that is exposed to the parent when it uses a `ref` on a component created with
 * {@link misc.forwardRef}. The value is given to the `ref` after the component is drawn and before the effects run,
 * and it is replaced by `null` when the component is unmounted.
 *
 * Without {@link misc.forwardRef}, the parent gets the component itself, and the value is added to it.
 *
 * @param {Ref<any>} ref
 *   The ref that was received in your component as the second argument. It can be an object, a function, or `null`.
 * @param {function(): any} factory
 *   Function that returns the value to expose to the parent. Commonly an object with methods.
 * @param {Array<any>} [deps]
 *   Dependency list that controls when the exposed value is recalculated.
 * @returns {void}
 *
 * @example
 * const Field = forwardRef((props, ref) => {
 *   const input = useRef(null);
 *   useImperativeHandle(ref, () => ({ clear() { input.current.value = ""; } }), []);
 *   return <input ref={input}/>;
 * });
 */
export function useImperativeHandle(ref, factory, deps)
{
	checkDeps("Imperative handle", deps);

	const hk = useHook("useImperativeHandle");
	const core = Lilact.current_component[0];

	if( hk.ref===ref && isKept(deps, hk) ) return;

	// Without forwardRef the parent gets the component itself, so the value is added to it
	const is_added = !core.entity[FORWARDED] && !core.is_react && (ref===core.own_ref || ref===core.props.ref);

	const set = ()=>{
		hk.cleanup?.();
		hk.cleanup = undefined;
		hk.ref = ref;
		hk.deps = deps;

		if(!ref) return;

		const value = factory();

		if(is_added) {
			Object.assign(core.element || core.component, value);
		}
		else if(typeof(ref)==='function') {
			ref(value);
			hk.cleanup = ()=>ref(null);
		}
		else {
			ref.current = value;
			hk.cleanup = ()=>{ if(ref.current===value) ref.current = null; };
		}
	};

	core.handles ??= [];
	core.handles.push(set);
}


/**
 * Logs a value to the console if `Lilact.debug` is on. It can be overridden to be shown somewhere else.
 *
 * @param {any} val - The value.
 * @param {Function} [formatter] - Creates a representation of the value.
 * @returns {void}
 */
export function useDebugValue(val, formatter=(x)=>x)
{
	if(Lilact.debug) {
		console.log(formatter(val));
	}
}


/**
 * Calls the function. It exists for compatibility with React, as the updates have no priorities in Lilact. Use
 * {@link useTransition} to know if an asynchronous function is pending.
 *
 * @param {Function} transition - The function to call.
 * @returns {void}
 */
export function startTransition(transition)
{
	runTransition(transition);
}

// What should be called when the transition that is running now ends. See useOptimistic.
let transition_ends = null;

/** @ignore Calls the function of a transition, or of a form. */
export function runTransition(callback)
{
	const outer = transition_ends;
	const own = transition_ends = new Set;
	const end = ()=>{ for(const x of own) x(); };
	let result;

	try {
		result = callback();
	}
	finally {
		transition_ends = outer;
		if(!isThenable(result)) end();
	}
	return isThenable(result)? result.then(value=>{ end(); return value; }, error=>{ end(); throw error; }) : result;
}

/**
 * Shows a value before it is certain, like while it is being saved. It should be set in a transition, or in the `action` of a
 * form. When that ends, the given state is shown again.
 *
 * @param {any} state - What is shown when nothing is waiting.
 * @param {Function} [update] - Receives the current state and the value that is set, and returns what is shown. By default
 * it is the value itself, or what it returns if it is a function.
 * @returns {Array} `[state, setOptimistic]`
 *
 * @example
 * const [shown, add] = useOptimistic(messages, (list, text) => [...list, text]);
 *
 * <form action={async event => { event.preventDefault(); add("Hi!"); await send("Hi!"); }}>
 */
export function useOptimistic(state, update = (state, value)=>typeof(value)==='function'? value(state) : value)
{
	const [values, setValues] = useState([]);

	const add = useCallback(value=>{
		const item = { value };
		setValues(values=>[...values, item]);

		const end = ()=>setValues(values=>values.filter(x=>x!==item));
		if(transition_ends) transition_ends.add(end);
		else end();
	}, []);

	return [values.reduce((state, { value })=>update(state, value), state), add];
}

const NO_FORM_STATUS = { pending: false, data: null, method: null, action: null };

/**
 * Tells whether the form that contains the component is being submitted. The `action` of the form should be an async function,
 * or the one that `useActionState` gives.
 *
 * @returns {Object} `{ pending, data, method, action }`. `data` is the `FormData` while it is pending, and `null` otherwise.
 *
 * @example
 * const Send = () => <button disabled={useFormStatus().pending}>Send</button>;
 *
 * <form action={save}><input name="text"/><Send/></form>
 */
export function useFormStatus()
{
	const reader = Lilact.current_component[0];
	let form = reader.parent;
	while(form && form.entity!=='form') form = form.parent;

	if(!form) return NO_FORM_STATUS;

	(form.status_readers ??= new Set).add(reader);
	return form.form_status ?? NO_FORM_STATUS;
}

/**
 * Makes a function for the effects, that always sees the latest props and states, but isn't one of their dependencies.
 *
 * @param {Function} callback - It is called with what is given to the returned function.
 * @returns {Function} It is always the same function. Only call it in the effects.
 *
 * @example
 * const onMessage = useEffectEvent(text => show(text, theme));
 * useEffect(() => connect(room, onMessage), [room]); // it doesn't connect again when the theme changes
 */
export function useEffectEvent(callback)
{
	const latest = useRef(callback);
	useInsertionEffect(()=>{ latest.current = callback; });
	return useCallback((...args)=>latest.current(...args), []);
}

