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
 * The bindings of Redux. Redux itself is in `Lilact.redux`.
 *
 * ```jsx live
 * import { Provider, redux, useDispatch, useSelector } from "lilact";
 *
 * const store = redux.legacy_createStore((count = 0, { type }) => type === "add" ? count + 1 : count);
 *
 * function Counter() {
 *   const count = useSelector(x => x);
 *   const dispatch = useDispatch();
 *   return <button onClick={() => dispatch({ type: "add" })}>The store has {count}</button>;
 * }
 *
 * export default () => <Provider store={store}><Counter/></Provider>;
 * ```
 */

import { createContext, useCallback, useContext, useMemo, useRef, useSyncExternalStore } from './hooks.jsx'
import { isSameProps, shallowEqual } from './misc.jsx'

let ReduxContext;

/**
 * Provider component that supplies the store instance to the component tree.
 *
 * @param props - Component props.
 * @param props.store - Store instance to make available to descendants.
 * @param props.children - Components that can access the store via hooks.
 */
export function Provider({ store, children })
{
	ReduxContext ??= createContext(null);
	return (
		<ReduxContext.Provider value={store}>{children}</ReduxContext.Provider>
	);
}

/**
 * Hook that returns the current store instance from the nearest Provider.
 *
 * @returns The store object from the Provider context.
 */
export function useStore()
{
	const store = useContext(ReduxContext);
	if (!store) {
		throw new Error("Could not find Redux store in context. <Provider> is missing.");
	}
	return store;
}


/**
 * Hook that returns the store's dispatch function from the nearest Provider.
 *
 * @returns The dispatch function used to send actions to the store.
 */
export function useDispatch()
{
	const store = useStore();
	return store.dispatch;
}

/**
 * Hook that returns selected data from the store using a selector.
 *
 * @param selector - Function that derives a value from the store state.
 * @param [equalityFn=(a, b) => a === b] - Determines when the selected value should update.
 * @returns The selected slice of state.
 */
export function useSelector(selector, equalityFn = (a, b) => a === b)
{
	const store = useStore();
	const latest = useRef();
	const subscribe = useCallback(update=>store.subscribe(update), [store]);

	return useSyncExternalStore(subscribe, ()=>{
		const state = store.getState();
		const { current } = latest;
		if(current?.state===state && current.selector===selector) return current.value;

		let value = selector(state);
		if(current && equalityFn(current.value, value)) value = current.value;

		latest.current = { state, selector, value };
		return value;
	});
}


/**
 * Higher-order component that connects a component to store state and dispatch.
 *
 * @param {Function} [mapStateToProps] - Maps store state to the wrapped component's props.
 * @param {Function|Object} [mapDispatchToProps] - Maps dispatch (or action creators) to the wrapped component's props.
 * @returns A connected component that receives store-derived props.
 */
export function connect(mapStateToProps, mapDispatchToProps)
{
	return function wrapWithConnect(WrappedComponent) {

		function ConnectedComponent(props) {
			const store = useStore();

			const { dispatch } = store;

			// they stay the same, unless they are made from the props
			const needs_props = typeof mapDispatchToProps === "function" && mapDispatchToProps.length !== 1;
			const dispatchProps = useMemo(() => {
				if (typeof mapDispatchToProps === "function") return mapDispatchToProps(dispatch, props);
				if (!mapDispatchToProps) return { dispatch };

				return Object.fromEntries(Object.entries(mapDispatchToProps).map(([key, action]) => [key, (...args) => dispatch(action(...args))]));
			}, [dispatch, needs_props ? props : null]);

			const stateProps = mapStateToProps ? useSelector(state => mapStateToProps(state, props), shallowEqual) : undefined;

			// it is rendered only if it is given something else, as in react-redux
			const drawn = useRef();
			const mergedProps = { ...props, ...stateProps, ...dispatchProps };

			if (!drawn.current || !isSameProps(drawn.current.props, mergedProps)) {
				drawn.current = { props: mergedProps, element: <WrappedComponent {...mergedProps} /> };
			}
			return drawn.current.element;
		}

		return ConnectedComponent;
	};
}

/**
 * Creates a root reducer by mapping keys to slice reducers.
 *
 * Each slice reducer is called with:
 *   - the previous slice state at `state[key]` (or `undefined` initially)
 *   - the dispatched action
 *
 * The returned reducer builds the next state object using all reducer keys.
 * If none of the slice reducers produce a change (reference equality),
 * the previous `state` object is returned to avoid unnecessary updates.
 *
 * @param {object} reducers - An object whose values are reducers.
 * @returns {function} A root reducer function compatible with your createStore.
 */
export function combineReducers(reducers) {
	const reducerKeys = Object.keys(reducers);

	for (const key of reducerKeys) {
		if (typeof reducers[key] !== "function") {
			throw new Error(`combineReducers: reducer for key "${key}" is not a function`);
		}
	}

	return function rootReducer(state = {}, action) {
		let hasChanged = false;
		const nextState = {};

		for (const key of reducerKeys) {
			const reducer = reducers[key];
			const prevSlice = state[key];
			const nextSlice = reducer(prevSlice, action);
			nextState[key] = nextSlice;
			hasChanged = hasChanged || nextSlice !== prevSlice;
		}

		return hasChanged ? nextState : state;
	};
}
