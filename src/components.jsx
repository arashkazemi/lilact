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
 * Making elements and roots, drawing them, and the classes of the components.
 *
 * Most of the time only {@link createRoot} is needed here, as the elements are written in JSX:
 *
 * ```jsx live
 * import { Component } from "lilact";
 *
 * export default class Counter extends Component {
 *   state = { count: 0 };
 *
 *   render() {
 *     const { count } = this.state;
 *     return <button onClick={() => this.setState({ count: count + 1 })}>Pressed {count} times</button>;
 *   }
 * }
 * ```
 */

import Lilact from './lilact.jsx';
import { ComponentCore, ElementCore, ROOT_ENTITY, inTreeOrder, markPath, renderCores, rootOf, throwAll } from './core.jsx';

import { CORE, COMPONENT, MEMOIZED, SLOTS } from "./symbols.jsx"
import { isSameProps, isThenable, shallowEqual } from "./misc.jsx"
import { attempt, passive_removals } from "./effects.jsx"


//////////


// The updates that are requested while the previous ones are being made, like by a layout effect, are made right after them.
// They are counted, as they may never end.
const MAX_NESTED = 50;
let nested_count = 0;
let is_updating = false;
let is_nested = false;
let is_requested = false; // by something else

function countNested()
{
	if(!is_updating) is_requested = true;
	else if(nested_count<MAX_NESTED) is_nested = true;
	else {
		nested_count = 0; // the component that catches the error should be able to update
		throw new Error("Too many updates. An effect or componentDidUpdate changes the state every time that it is called.");
	}
}

function doUpdates()
{
	/*
	Priority:

	- Render + enqueue DOM work (runs in the same task where you schedule the update).
	- Apply DOM updates (do this synchronously before you schedule any effects that must happen before paint).
	- Insertion effects (run immediately after DOM is in place, still before paint).
	- Layout effects (run immediately after insertion effects, still before paint).
	- Passive effects (useEffect)

		schedule them for after paint. See processEffects.


	Current task: render → DOM updates → insertion effects → layout effects
	Next task: passive effects (useEffect)
	*/


	runPassiveEffects(); // the ones of the previous render should not see what is changed by this one

	const _update_set = Lilact.update_set;
	const _update_cbs = Lilact.update_cbs;
	Lilact.update_set = new Set;
	Lilact.update_cbs = new Set;

	nested_count = is_nested && !is_requested? nested_count+1 : 0;
	is_nested = is_requested = false;

	const was_updating = is_updating; // flushSync can be called in an effect
	is_updating = true;

	const errors = renderCores(_update_set);

	// as in React, they are called with the layout effects, after the componentDidUpdate of their component
	for(const callback of _update_cbs) Lilact.layout_effects.add(callback);

	const is_separate = _update_set.size>1 || _update_cbs.size>0;
	_update_set.clear();
	_update_cbs.clear();

	try { processEffects(is_separate); }
	finally { is_updating = was_updating; }

	throwAll(errors);
}


function stopUpdateTimer()
{
	NATIVE_TIMERS.clearTimeout(Lilact.update_timeout);
	Lilact.update_timeout = undefined;
}

// What the layout effects change is drawn before the browser shows the page.
function runUpdates()
{
	do {
		stopUpdateTimer();
		doUpdates();
	} while(is_nested && Lilact.update_set.size);
}

/** @ignore Makes the scheduled updates now, and the ones that are requested by their callbacks and layout effects. */
export function flushUpdates()
{
	for(let i=0; i<25 && Lilact.update_set.size; i++) {
		stopUpdateTimer();
		doUpdates();
	}
}


/** @ignore is_separate: they may be from several components that are not rendered by each other. */
export function processEffects(is_separate = false)
{
	if(Lilact.effect_timeout!==undefined) NATIVE_TIMERS.clearTimeout(Lilact.effect_timeout);
	Lilact.effect_timeout = undefined;

	const lists = [Lilact.insertion_effects, Lilact.layout_effects, [...passive_removals.splice(0), ...Lilact.passive_effects]];
	Lilact.passive_effects.clear(); // the first ones are also exported, and would keep the first page in the memory

	const [_insertion_effects, _layout_effects, _passive_effects] = lists.map(x=>{
		const effects = [...x];
		x.clear?.();
		return is_separate && effects.length>1? inTreeOrder(effects) : effects;
	});

	Lilact.insertion_effects = new Set;
	Lilact.layout_effects = new Set;
	Lilact.passive_effects = new Set;

	runEffects(_insertion_effects);
	runEffects(_layout_effects);

	if(_passive_effects.length) {
		waiting_effects.push(_passive_effects);
		NATIVE_TIMERS.clearTimeout(passive_timeout);
		passive_timeout = NATIVE_TIMERS.setTimeout(runPassiveEffects, 0); // as in React, after the timers that are set by the layout effects
	}
}

/**
 * Calls a function, and draws the updates that it requests before returning. Use it when the changed page is needed
 * immediately, like to scroll to a new element.
 *
 * @param {Function} callback - Sets the states.
 * @returns {any} What the function returns.
 *
 * @example
 * flushSync(() => setItems([...items, item]));
 * list.current.lastChild.scrollIntoView();
 */
export function flushSync(callback)
{
	const result = callback?.();
	flushUpdates();
	return result;
}

let act_depth = 0;

/**
 * Calls a function, draws its updates, and runs their effects. It is for the tests, and it is what the Testing Library uses.
 *
 * If the function isn't asynchronous, everything is drawn when `act` returns. What throws while it is drawn is thrown by `act`.
 *
 * @param {Function} callback - It can be asynchronous.
 * @returns {Promise} What the function returns.
 *
 * @example
 * act(() => button.click());
 * await act(async () => { await save(); });
 */
export function act(callback)
{
	let result;
	act_depth++;
	try { result = callback(); }
	finally { act_depth--; }

	const is_async = isThenable(result);
	if(!is_async && !act_depth) flushAll(); // the outer one draws what the inner ones change

	return (async()=>{
		const value = await result;
		flushAll();
		if(is_async) {
			await new Promise(resolve=>NATIVE_TIMERS.setTimeout(resolve, 0)); // for the promises that the updates wait for
			flushAll();
		}
		return value;
	})();
}

// The effects can request new updates, and these can have effects.
function flushAll()
{
	for(let i=0; i<25 && (Lilact.update_set.size || waiting_effects.length); i++) {
		flushUpdates();
		runPassiveEffects();
	}
}

const waiting_effects = [];
let passive_timeout;

/** @ignore Runs the passive effects that are waiting. */
export function runPassiveEffects()
{
	NATIVE_TIMERS.clearTimeout(passive_timeout);
	for(const effects of waiting_effects.splice(0)) runEffects(effects);
}

function runEffects(effects)
{
	for(const effect of effects) effect.cleanup();
	for(const effect of effects) effect.run();
}


// The children that don't draw anything are dropped.
function prepareChildren(children)
{
	if(children?.[SLOTS]) return children; // it is already prepared, and is passed on
	if(!Array.isArray(children)) children = children===undefined? [] : [children];

	const prepared = new Array(children.length);
	let count = 0;
	let slots; // the original places. they are needed to match the elements that have no key.

	for(let i=0; i<children.length; i++) {
		const ch = children[i];

		if(ch===undefined || ch===null || typeof(ch)==='boolean') {
			slots ??= Array.from({ length: count }, (_, i)=>i);
			continue;
		}
		slots?.push(i);
		prepared[count++] = ch;
	}

	if(slots) {
		prepared.length = count;
		prepared[SLOTS] = slots;
	}

	return prepared;
}

// The elements that have no key are matched by their type and their place. Their keys begin with two colons.
const tag_keys = new Map;
const function_keys = new Map;

function generateComponentKey(entity)
{
	const is_tag = typeof(entity)==='string';
	const name = is_tag? entity : (entity?.[MEMOIZED]? entity.component : entity)?.name ?? '';

	const keys = is_tag? tag_keys : function_keys;
	let key = keys.get(name);
	if(key===undefined) keys.set(name, key = `${is_tag? '::' : ':::'}${name}`);
	return key;
}


// API


/**
* @class
* Base class that mimics `React.Component` (stateful component with lifecycle hooks).
* Extend this class to implement `render()` and (optionally) override lifecycle methods.
*
* These user functions and members are supported:
*
*	static defaultProps
*	static propTypes - checked if `Lilact.debug` is on
*	static contextTypes
*
*	static getDerivedStateFromProps (props, state) - returns the changes of the state, or null. It is called before every render.
*	shouldComponentUpdate (nextProps, nextState, nextContext) - return false to skip the render. The new props and state are
*		set in any case. It is not called for the first render, and after forceUpdate.
*	render () - returns what is drawn
*	getSnapshotBeforeUpdate (prevProps, prevState) - it is called before the page is changed. The result is passed to componentDidUpdate.
*	componentDidMount ()
*	componentDidUpdate (prevProps, prevState, snapshot)
*	componentWillUnmount ()
*
*	static getDerivedStateFromError (error) - returns the changes of the state, to show something else in place of the
*		children. It leaves the error to the components above it if it throws it again.
*	componentDidCatch (error, { componentStack, componentStackLog }) - it is called after that, for example to report the error.
*
*	A component that has one of these two is an error boundary. It catches the errors that happen while its children are
*	rendered, and in their effects.
*
*	getChildContext () - the legacy context
*	componentWillReceiveProps (nextProps)
*	componentWillUpdate (nextProps, nextState)
*
* @param {object} props - What the component is given. It is only needed with an own constructor, for `super(props)`.
*
* @example
* class Counter extends Component {
*   state = { count: 0 };
*
*   render() {
*     return <button onClick={() => this.setState(s => ({ count: s.count + 1 }))}>{this.state.count}</button>;
*   }
* }
*/
export class Component
{

	/**
	* Component state used to drive rendering.
	* Update it with `setState()` to trigger a re-render.
	* @type {object}
	*/
	get state() { return this[CORE].state }
	set state(v) {
		// it can only be set in the constructor
		if(this[CORE].state===undefined) {
			this[CORE].state = v;
		}
		else {
			throw new Error('Assigning component state this way is not allowed.');
		}
	}

	/**
	* Component context.
	* @type {any}
	* @protected
	*/
	get context() { return this[CORE].context }
	set context(v) { throw new Error('Assigning component context this way is not allowed.') }

	/**
	* What the component is made of: the HTML tag, the function, or the class.
	* @type {string|Function}
	*/
	get type() { return this[CORE].entity }
	set type(v) { throw new Error('Component type is immutable.') }

	/**
	* Props passed into the component instance.
	* Use it as read-only input when rendering.
	* @type {any}
	*/
	get props() { return this[CORE].props }
	set props(v) { throw new Error('Assigning component props this way is not allowed.') }

	/**
	* A reference associated with the component to be used with useRef.
	* Can be used to expose the component instance or an underlying DOM node.
	* @type {any}
	*/
	get ref() { return this[CORE].ref }
	set ref(v) { throw new Error('Component ref is immutable.') }

	/**
	* A unique identifier for the component instance.
	* The key is immutable and can only be set when the component is declared.
	* @type {string|number}
	*/
	get key() { return this[CORE].props.key }
	set key(v) { throw new Error('Component key is immutable.') }


	/**
	* The displayed name for the component. It is overridable.
	* It can also be set for function components.
	* @type {string}
	*/
	get displayName() {
		const entity = this[CORE].entity;

		if (entity?.displayName) {
			return entity.displayName;
		}

		if (typeof entity === "string") {
			return entity;
		}

		if (typeof entity === "function") {
			return entity.name || "Component";
		}

		return "Component";
	}

	constructor(props)
	{
		this[CORE] = new (new.target[CORE] ?? ComponentCore)(this, props);
	}

	/**
	* Renders the component again, even if its state and props are not changed. `shouldComponentUpdate` is not asked.
	* @param {Function} [callback] - It is called after the update.
	* @returns {void}
	*/
	forceUpdate(callback)
	{
		this.scheduleUpdate(callback); // it may refuse
		this[CORE].must_render = true;
	}

	/** @ignore */
	scheduleUpdate(callback, is_changed = true)
	{
		const core = this[CORE];
		if(core.is_unmounted) return;
		if(is_changed) countNested();

		if(is_changed) {
			core.is_updated = true;
			if(core.container) markPath(core.parent, core.container);

			Lilact.update_set.add(core.container || core);
		}
		if(callback) Lilact.update_cbs.add({ core, cleanup() {}, run: ()=>attempt(core, ()=>callback.call(this)) });

		// it isn't started again, as updates that come one after another would delay it forever
		Lilact.update_timeout ??= NATIVE_TIMERS.setTimeout(runUpdates, Lilact.update_interval_margin);
	}

	/**
	* Changes the state and schedules a render. It can be called several times before the render.
	* @param {object|Function} next_state - The members of the state that are changed, or a function that receives the latest
	* state and the props, and returns them.
	* @param {Function} [callback] - It is called after the update.
	* @returns {void}
	*/
	setState(next_state, callback)
	{
		const core = this[CORE];

		// it can be called several times before the component is rendered
		if(typeof(next_state)==='function') next_state = next_state({ ...core.state, ...core.next_state }, core.props);

		if(next_state!==undefined && typeof(next_state)!=='object') {
			throw new Error('Component.setState only accepts objects or functions as new state.');
		}
		if(next_state) core.next_state = { ...core.next_state, ...next_state };

		// as in React, nothing is changed by null, but the callback is called
		if(next_state || callback) this.scheduleUpdate(callback, Boolean(next_state));
	}

	/* User Functions

	static defaultProps

	render							 () {}

	componentWillReceiveProps		 (next_props)
	componentWillUpdate				 (next_props, next_state)
	componentDidCatch				 (error, info) 	{}
	componentDidMount				 () 			{}
	componentDidUpdate				 (prevProps, prevState, last_snapshot) {}
	componentWillUnmount			 () {}
	getSnapshotBeforeUpdate			 (prevProps, prevState) {}
	shouldComponentUpdate			 (nextProps, nextState) {}
	getChildContext					 ()

	static getDerivedStateFromError	 (error) {}
	static getDerivedStateFromProps	 (props, state) {}
	static contextType
	*/
}

/**
 * @class
 * A `Component` that renders only if its props, its children, or its state are changed. They are compared shallowly, like
 * {@link memo}. `forceUpdate` always renders it.
 *
 * @example
 * class Row extends PureComponent {
 *   render() { return <li>{this.props.item.name}</li>; }
 * }
 */
export class PureComponent extends Component
{
	shouldComponentUpdate(next_props, next_state)
	{
		return !isSameProps(this.props, next_props) || !shallowEqual(this.state, next_state);
	}
}

/**
 * @class HTMLComponent
 * @extends Component
 *
 * Lightweight React-like component that creates and manages a single HTML element.
 * It renders an HTML element of the given tag/type (`entity`) and applies the provided `props`.
 *
 * @example
 * <div {...props}>...</div>
 * or
 * const el = new HTMLComponent('div', { className: 'box' });
 *
 * @param {string} entity - The HTML tag/type to create (e.g., 'div', 'span', 'button').
 * @param {Object} props - Props to apply to the created element.
 */

export class HTMLComponent extends Component
{
	/** @ignore */
	static get [CORE]() { return ElementCore; }

	constructor(entity, props)
	{
		super(props);
		this[CORE].entity = entity;
	}

	render()
	{
		return this[CORE].props.children;
	}
}


/**
 * @class RootComponent
 * @extends HTMLComponent
 *
 * Root-level component that receives a pre-existing root HTML element and builds/receives its children using `props`.
 * It uses `props.children` (and related conventions) as the primary input for what to render inside the root.
 *
 * @example
 * // Accept an element reference
 * const root = document.getElementById('app')
 * const app = new RootComponent(root, { children: [...] })
 *
 * // Or accept a selector string
 * const app2 = new RootComponent('#app', { children: [...] })
 *
 * @param {HTMLElement|string} element - Root HTML element (or a selector string resolved via `document.querySelector`).
 * @param {Object} props - Root props used to configure how children are provided and attached (typically includes `props.children`).
 */

export class RootComponent extends HTMLComponent
{
	/** @ignore */
	static get [CORE]() { return ComponentCore; }

	displayName = "Root";

	constructor(element, props)
	{
		super(ROOT_ENTITY, props);

		if(typeof element==='string') {
			element = document.querySelector(element);
		}

		this[CORE].element = element;
	}
}


/**
 * Creates an element. This is what the JSX is transpiled to. It is also available as `createElement`.
 *
 * An element without a `key` is matched in the next render by its type and its place, as in React. Give a `key` to the
 * elements of a list.
 *
 * @param {string|Function} entity - The HTML tag, or the component.
 * @param {Object|null} [props] - Props of the element. Besides the attributes, HTML elements accept `ref`, `style` as an object,
 * `className`, events like `onClick`, and `dangerouslySetInnerHTML`.
 * @param {...any} children - Strings, numbers, elements, or arrays of them. `null`, `undefined` and booleans draw nothing.
 * If there is none, `props.children` is used.
 *
 * @returns {Object} The element.
 *
 * @example
 * createComponent("p", { className: "note" }, "Hello ", createComponent("b", {}, name));
 * // <p className="note">Hello <b>{name}</b></p>
 */
export function createComponent(entity, props, ...children)
{
	const type = entity;
	if(typeof(entity)==='symbol') entity = foreign.types[entity.description]; // from lilact/react
	if(entity?.own_provider) entity = entity.own_provider; // a context
	if (typeof(entity)!=='string' && typeof(entity)!=='function' )
	{
		if(!entity?.[MEMOIZED]) {
			throw new Error(`An element can't be of the type ${String(entity)}. Its component may not be exported, or be imported by a wrong name.`);
		}
	}

	props = { ...props }; // the given object may be frozen, or shared by several elements
	const key = props.key ?? null;
	props.key ??= generateComponentKey(entity);
	props.children = prepareChildren(children.length? children : props.children);

	// type and key are for the code that is written for React
	return { entity, type, key, props, [CORE]: null };
}

/**
 * Creates a root in a DOM element. What is already in the element is replaced when the root is drawn, and if it is another
 * root it is unmounted.
 *
 * @param {HTMLElement|string} element - The element, or its selector.
 * @param {object} [options] - The options of React's `createRoot`, like `onCaughtError`. They are only used by `lilact/react`.
 * @returns {Object} The root:
 * - `render(element)` draws an element, or updates what is drawn. The components that remain keep their state. If the render
 * fails, the page stays as it was.
 * - `unmount()` unmounts the components and leaves the DOM element empty. The root can be rendered again.
 *
 * @example
 * const root = createRoot("#app");
 * root.render(<App/>);
 */
export function createRoot(element, options) // the options are only for lilact/react
{
	let root;

	return {

		render(component) {
			const props = {children: [component]};

			if(!root) {
				root = new RootComponent( element, props );
				root[CORE].root_options = options;
				Lilact.roots.add(root[CORE]);
			}
			else {
				root[CORE].next_props = props;
			}

			root.forceUpdate();
			return root;
		},

		unmount() {
			if(root) {
				Lilact.roots.delete(root[CORE]);
				root[CORE].cleanup();
				root[CORE].element.innerHTML="";
				root = undefined;
			}
		},

		getCore() {
			return root[CORE];
		}
	}
}


// Draws an element in the memory, and returns its HTML. As on a server, its effects are not run. It can be called while something else
// is being drawn, so what is waiting is put aside.
function drawAsText(children)
{
	const { is_text } = foreign;
	foreign.is_text = true;
	const lists = ["update_set", "update_cbs", "insertion_effects", "layout_effects", "passive_effects"];
	const kept = lists.map(x=>Lilact[x]);
	for(const x of lists) Lilact[x] = new Set;

	const core = new RootComponent(document.createElement("div"), { children: [children] })[CORE];
	try {
		throwAll(renderCores([core]));
		return core.element.innerHTML;
	}
	finally {
		foreign.is_text = is_text;
		core.cleanup();
		lists.forEach((x, i)=>{ Lilact[x] = kept[i]; });
	}
}

/**
 * Creates a portal — a way to render children into a DOM node
 * that exists outside the current component hierarchy.
 *
 * Note: In React, events from portals propagate according to the React tree rather
 * than the DOM tree. For example, if you click inside a portal, and the portal is
 * wrapped in `<div onClick>`, that onClick handler will fire. Lilact doesn't act
 * this way. In Lilact, event propagation follows DOM tree, while the ownership
 * follow the JSX structure.
 *
 * @param {Component} children - The component(s) to render into the portal.
 * @param {Element} element - The DOM node that will receive the portal content.
 * @returns {Component} A portal object that can be rendered.
 */

export function createPortal(children, element)
{
	return <Lilact.Portal view={element}>{children}</Lilact.Portal>;
}


/**
 * Creates a new component by cloning an existing component and applying a
 * partial props update.
 *
 * The original component is not mutated. Existing props are copied first,
 * then the properties in `propsPatch` are applied over them. Passing a prop
 * with the value `undefined` follows the implementation's normal prop-merging
 * behavior.
 *
 * If one or more `children` arguments are provided, they replace the cloned
 * component's existing children. If no children are provided, the original
 * children are preserved.
 *
 * @param {Component} component
 * The element to clone.
 *
 * @param {object} [propsPatch]
 * Props to apply to the cloned element. Existing props are preserved unless
 * they are overridden by a property in this object. A `ref` that is `undefined` doesn't replace the one of the element.
 *
 * @param {Array} children
 * Optional replacement children. Multiple children are supported and are
 * passed to the cloned element in the same order.
 *
 * @returns {Component}
 * A new element with the patched props and, when provided, replacement
 * children.
 *
 * @example
 * const button = (
 *   <Button variant="secondary" disabled={false}>
 *     Save
 *   </Button>
 * );
 *
 * const clonedButton = cloneComponent(
 *   button,
 *   { disabled: true, 'aria-label': 'Save changes' },
 *   'Save changes'
 * );
 *
 * @example
 * const panel = <Panel className="compact">Old content</Panel>;
 *
 * // Existing children are replaced when children are provided.
 * const updatedPanel = cloneComponent(
 *   panel,
 *   { className: 'expanded' },
 *   <Heading>New content</Heading>
 * );
 */
export function cloneComponent(component, propsPatch, ...children)
{
	if(!component?.entity) throw new Error("Only an element can be cloned.");

	const props = { ...component.props, ...propsPatch };
	if(props.ref===undefined) props.ref = component.props.ref;
	props.children = prepareChildren(children.length? children : props.children);

	return { ...component, props, key: propsPatch?.key ?? component.key, [CORE]: null };
}

/** The same as {@link cloneComponent}, for compatibility with React. */
export const cloneElement = cloneComponent;

/**
 * Draws an element in a DOM element. It creates a new root every time. Use {@link createRoot} to update what is drawn, or to
 * unmount it.
 *
 * @param {Object} component - The element to draw.
 * @param {HTMLElement|string} element - The DOM element, or its selector.
 * @returns {RootComponent}
 *
 * @example
 * render(<App/>, document.getElementById("app"));
 */
export function render(component, element)
{
	if(component[CORE] && (component[CORE].container || component[CORE].parent)) {
		throw new Error("Component is already in use");
	}
	return createRoot(element).render(component);
}

function coreOf(target)
{
	target = target?.current ?? target;

	for(let node = target; node?.nodeType; node = node.parentNode) {
		const core = node[COMPONENT]?.[CORE] ?? rootOf(node);
		if(core) return core;
	}
	if(target?.[CORE]) return target[CORE];

	throw new Error("The target should be a component or an element that is drawn by Lilact.");
}

/**
 * Pauses the updates of a component and all of its descendants, while the rest of the page goes on. The paused part stays
 * in the page as it is. The changes of its state, props, contexts and code are kept, and are drawn together when it is
 * resumed. If its parent removes it, it is removed.
 *
 * Only the drawing is paused. The events, the timers and the effects that are already there still work, so it is resumed
 * with its latest state. Use `pauseTimers` to pause the timers too.
 *
 * @param {Component|HTMLElement|Object} target - What is paused: a component, an element with what is in it, the element
 * of a root, or a ref to one of them. `getComponentUnderPointer` can be used to choose it in the page.
 * @returns {Function} Resumes it.
 *
 * @example
 * const resume = pauseUpdates(document.querySelector("#preview"));
 * // later
 * resume();
 */
export function pauseUpdates(target)
{
	const core = coreOf(target);
	core.pause();
	return ()=>resumeUpdates(core.component);
}

/**
 * Resumes what is paused by {@link pauseUpdates}, and draws what is changed in the meantime. A descendant that is paused
 * separately remains paused.
 *
 * @param {Component|HTMLElement|Object} target - The same as the target of `pauseUpdates`.
 *
 * @example
 * resumeUpdates(document.querySelector("#preview"));
 */
export function resumeUpdates(target)
{
	const held = coreOf(target).resume();
	const errors = [];

	for(const is_reload of [true, false]) {
		errors.push(...renderCores(held.filter(x=>Boolean(x[1])===is_reload).map(x=>x[0]), is_reload));
	}

	processEffects(held.length>1);
	throwAll(errors);
}

/**
 * Makes a component that renders only if its props, its children, or its state are changed. The props are compared
 * shallowly.
 *
 * @param {Function} component - The component.
 * @param {Function} [isEqual] - Compares the previous and the next props instead, and returns `true` to skip the render.
 * @returns {Object} The memoized component.
 *
 * @example
 * const Row = memo(({ item }) => <li>{item.name}</li>);
 */
export function memo(component, isEqual)
{
	if(component?.[MEMOIZED]) {
		if(!isEqual) return component;
		component = component.component;
	}
	return { component, isEqual, [MEMOIZED]: true, [CORE]: null };
}


/** @ignore What is added by lilact/react: the components that are symbols, a function for the elements that are made by others, and its createElement. */
export const foreign = { types: {}, adopt: undefined, createElement: undefined, rootOf: element => rootOf(element), drawAsText };

/** @ignore For the classes of lilact/react. See react.js. */
export const createCore = (component, props)=>new ComponentCore(component, props);

/** The same as {@link createComponent}, for compatibility with React. */
export const createElement = createComponent;

/** @ignore */
export let current_component = [];
/** @ignore */

export let update_set  = new Set;
/** @ignore */
export let update_cbs  = new Set;
/** @ignore */
export let roots  = new Set;
/** @ignore */
export let layout_effects = new Set;
/** @ignore */
export let insertion_effects = new Set;
/** @ignore */
export let passive_effects = new Set;


/** @ignore */
export let update_timeout = undefined;
/** @ignore */
export let effect_timeout = undefined;
/** @ignore */
export let update_interval_margin = 0;
