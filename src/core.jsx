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

import Lilact, { LOCATION } from './lilact.jsx';
import { resolveHotEntity, getHotEntityCacheToken, ComponentCache, registerComponentCore, unregisterComponentCore } from './cache.jsx';

import { CORE, COMPONENT, TEXT, CHILD_CLASS_ADDENDUM, MEMOIZED, CLONED_STYLE, SLOTS, FORWARDED } from "./symbols.jsx"
import { isSameProps, toBool, isClass, isThenable, keyOf } from "./misc.jsx";
import { findContext, readContext, runTransition, use, HOOKS_CHANGED } from "./hooks.jsx";
import { traceError } from "./errors.jsx";
import { changeListener, wrapListener } from "./events.jsx";

import { Component, HTMLComponent } from './components.jsx';
import { PropTypes } from './proptypes.jsx';

// the elements that are not HTML, and neither is what is in them, except in foreignObject
const namespaces = { svg: "http://www.w3.org/2000/svg", math: "http://www.w3.org/1998/Math/MathML" };
const XLINK_NS = "http://www.w3.org/1999/xlink";

/** @ignore */
export const ROOT_ENTITY = ":root:";

const root_cores = new WeakMap; // the root that has filled an element

/** @ignore */
export const rootOf = element => root_cores.get(element);


/*
	Rendering is done in passes. A pass renders a component and everything in it, but only collects what should be
	changed in the document. The changes are made when all the components are rendered. If a component crashes,
	everything that is done after the last save point is forgotten, so the last good page remains as it was.
*/

let pass = null;       // the one that is being rendered
let committing = null; // the one whose changes are being made
let is_reloading = false;
let is_moving = false;   // the focus may change because of it, so onFocus and onBlur are not called
let is_hiding_used = false; // the pages that don't hide anything don't look for it

let pass_num = 0;

const beginPass = ()=> ({
	id: ++pass_num,
	undos: [],          // functions that restore the cores

	// In each of these, every three items are a core, a function, and what is given to it after the core
	snapshots: [],      // the calls that should be made before the changes
	removals: [],       // changes of the document that should be made before the others
	changes: []         // the other ones, and the calls that should be made after them
});

const savePoint = ()=> [pass.undos.length, pass.removals.length, pass.changes.length, pass.snapshots.length];

function rollBack([undos, removals, changes, snapshots])
{
	while(pass.undos.length>undos) pass.undos.pop()();
	pass.removals.length = removals;
	pass.changes.length = changes;
	pass.snapshots.length = snapshots;
}

/** Whether a component is being rendered now. */
export function isRendering()
{
	return pass!==null;
}

/** Adds a function that is called if the current render fails. */
export function onRollBack(undo)
{
	pass?.undos.push(undo);
}

function commitPass(current)
{
	const errors = [];
	const outer = committing;

	committing = current;

	for(const list of [current.snapshots, current.removals, current.changes]) {
		for(let i=0; i<list.length; i+=3) { // the changes may add new ones to the list
			try {
				list[i+1](list[i], list[i+2]);
			}
			catch(e) {
				if(!catchLateError(list[i], e)) errors.push(e);
			}
		}
	}

	committing = outer;

	return errors;
}

function depthOf(core)
{
	let depth = 0;
	while(core = core.parent) depth++;
	return depth;
}

/**
 * Something in these components is changed. They pass it on without being rendered again.
 */
export function markPath(core, end)
{
	for(; core && core!==end; core = core.parent) core.must_pass = true;
}

let paused_count = 0;

// Keeps an update of a component that is paused, or is in a paused one, for when it is resumed.
function holderOf(core)
{
	if(!paused_count) return;
	while(core && !core.held_updates) core = core.parent;
	return core;
}

const isHeld = core=>Boolean(holderOf(core));

function holdUpdate(core, is_reload)
{
	const holder = holderOf(core);
	if(!holder) return false;

	holder.held_updates.set(core, is_reload || holder.held_updates.get(core));
	return true;
}

/**
 * Renders the cores, and changes the document. The ones that are already rendered by a parent are not repeated,
 * as they may be rendered with their older props.
 *
 * @param {Iterable} cores
 * @param {boolean} [is_reload] - Whether the code of the components is replaced.
 * @returns {Array} The errors that are not caught by any component.
 */
export function renderCores(cores, is_reload = false)
{
	const errors = [];
	const was_reloading = is_reloading;
	const done = new Set; // the passes that are finished here
	const outer_pass = pass;

	for(const core of [...cores].sort((a,b)=>depthOf(a)-depthOf(b))) {
		if(core.is_unmounted || done.has(core.pass_id) || holdUpdate(core, is_reload)) continue;

		const current = pass = beginPass();
		is_reloading = is_reload;

		try {
			core.apply();
			if(core.container?.must_arrange) core.container.change(arrange); // a part that was paused may have no element of its own
			pass = null;
			errors.push(...commitPass(current));
			done.add(current.id);
		}
		catch(e) {
			if(!giveToRoot(core, describeError(core, e), e)) errors.push(e);
		}
		finally {
			pass = outer_pass;
			is_reloading = was_reloading;
		}
	}

	return errors;
}

/** Throws the first error, and reports the others. */
export function throwAll(errors)
{
	for(const e of errors.slice(1)) {
		NATIVE_TIMERS.setTimeout(()=>{ throw e; }, 0);
	}
	if(errors.length) throw errors[0];
}


// Finds the source of an error, and the components that it has happened in.
function describeError(core, e)
{
	const stack = [];
	for(let c=core; c; c=c.parent) stack.push(c);

	const error = isThenable(e)? e : traceError(e, null, stack.find(c=>c.location)?.location);

	if(error.componentStack===undefined || isThenable(e)) {
		error.componentStack = stack;
		error.componentStackLog = stack.map(({component: { displayName }})=>
											`in  ${typeof(displayName)==='function'? displayName() : displayName}`).join('\n');
	}

	return error;
}

/** Gives an error that has happened in a core after it is rendered to its parents. Returns true if one catches it. */
export function catchLateError(core, e)
{
	const error = describeError(core, e);
	return catchError(core.parent, error, e) || giveToRoot(core, error, e);
}

const optionsOf = core=>{
	while(core.parent) core = core.parent;
	return core.root_options;
};

const reactStack = error=>`\n${error.componentStackLog}`;

// The roots of lilact/react can have a function for the errors that no component catches.
function giveToRoot(core, error, e)
{
	const onUncaughtError = optionsOf(core)?.onUncaughtError;
	if(!onUncaughtError || isThenable(e)) return false;

	onUncaughtError(e, { componentStack: reactStack(error) });
	return true;
}

// Gives the error to a component that can catch it. The others may be tried too, if it refuses.
function catchError(core, error, e)
{
	for(; core; core = core.parent) {
		if(core.handleError(error, e)) return true;
	}
	return false;
}


/** ComponentCore - Mostly for internal use. This is where all the component data and methods
*  used by lilact are kept. The Component class uses it under the hood, so there is a separation
*  and user can set whatever property they want in the component. Each Lilact.Component
*  has a core that is accessible via lilact symbol CORE, i.e. component[CORE]. Note
*  that you should define a LILACT:CORE symbol.
*
*  ComponentCore methods are not to be called by the user. But it can also be used
*  to store data more efficiently, and I have used it extensively. But it is
*  better for the user to work according react paradigms instead if memory
*  efficiency is not a high priority. It is not compatible with React API. So if
*  you want to do so, check the code to prevent accidental shadowing of the methods
*  and properties.
*
*	@class ComponentCore
*/

export class ComponentCore
{
	// These are used by all of the components. They are declared, as adding them one by one to thousands of cores is slow.

	component;
	props;
	entity;
	state;
	element;
	parent;
	container;       // the one whose element contains it
	cache;
	outlet;          // the cores of what is in it
	rendered;        // what they are made from
	rendered_entity;
	element_props;   // what is given to it in its last element, without the defaults
	applied_props;   // what is written in its element
	text;            // if there is only a text in the element. See textOf.
	must_arrange;    // something in the element is added, removed or moved

	// See ComponentCache.pick
	item_key;
	item_list;
	item_index;
	is_keyed;
	round;

	// See apply
	pass_id;
	is_react;
	is_updated;
	must_render;
	must_pass;
	is_recovering;
	is_refreshing;
	is_crashed;
	is_unmounted;

	// The others are only added when they are needed, like hooks, context, portal, listeners and namespace.

	constructor(comp, props)
	{
		this.component = comp;
		this.props = props || {};
	}

	// Adds a function that is called when the changes are made to the document. It receives the core and the value.
	change(func, value)
	{
		(pass ?? committing).changes.push(this, func, value);
	}

	// Hides what is in it, or shows it again. See Activity.
	setHidden(is_hidden)
	{
		const { is_hidden_outlet } = this;
		if(Boolean(is_hidden_outlet)===is_hidden) return;

		onRollBack(()=>{ this.is_hidden_outlet = is_hidden_outlet; });
		this.is_hidden_outlet = is_hidden;
		is_hiding_used = true;
		this.change(()=>forElements(this.outlet, updateVisibility));
	}

	// The same, but it is called after all of the elements are in the document.
	afterChanges(func)
	{
		this.change(()=>this.change(func));
	}

	pause()
	{
		if(this.held_updates || this.is_unmounted) return;
		this.held_updates = new Map;
		paused_count++;
	}

	// Returns the updates that are held, as pairs of a core and whether its code is replaced.
	resume()
	{
		const { held_updates } = this;
		if(!held_updates) return [];
		delete this.held_updates;
		paused_count--;
		return [...held_updates];
	}

	apply(next_props = this.next_props ?? this.props, is_same = false, element_props = this.element_props)
	{
		if(!pass) {
			this.next_props = next_props;
			return throwAll(renderCores([this]));
		}

		// it is paused, and its parent is rendered
		if(this.held_updates && this.outlet) {
			this.next_props = next_props;
			holdUpdate(this, is_reloading);
			return;
		}

		// most of the items of a list are the same
		if(this.outlet && !this.is_updated && !this.must_render && !this.must_pass && !this.next_state && (is_same || this.isMemoized(next_props))) {
			this.element_props = element_props;
			return;
		}

		const start = savePoint();

		// is_updated: its own state is changed.
		// must_render: its code or the state of a component in it is changed, so it can't refuse to render.
		// is_recovering: it is rendering what replaces its crashed children.
		// must_pass: the same, but only what is in it should be rendered. See markPath.
		const { is_updated, must_render, must_pass, is_recovering, props, state, outlet } = this;

		if(outlet) this.saveForRollBack(); // otherwise it is a new one, and it is dropped

		this.is_updated = this.must_render = this.must_pass = this.is_recovering = false;
		this.element_props = element_props;

		const { next_state: state_patch } = this;
		if(this.next_props) this.next_props = undefined;
		if(state_patch) this.next_state = undefined;

		let next_state = state_patch? { ...this.state, ...state_patch } : this.state;

		try {

			if(this.outlet && !is_updated && !must_render) {
				if(is_same || this.isMemoized(next_props)) return must_pass && this.passOn();
			}

			if(Lilact.debug) {
				if(this.entity?.propTypes) {
					PropTypes.checkPropTypes( this.entity.propTypes, next_props, 'prop', this.entity.name );
				}
				else if(this.component?.propTypes) {
					PropTypes.checkPropTypes( this.component.propTypes, next_props, 'prop', this.component.name );
				}
			}

			next_props = withDefaults(next_props, this.entity?.defaultProps || this.component?.constructor?.defaultProps);

			// React doesn't call the older methods if there is one of the newer ones
			const is_class = !this.hooks && typeof(this.entity)==='function';
			const has_snapshot = this.is_react && this.component.getSnapshotBeforeUpdate;
			const has_older = is_class && !has_snapshot && !(this.is_react && this.entity.getDerivedStateFromProps);

			if(this.is_react && has_older && outlet && !is_same && next_props!==props) {
				this.call('componentWillReceiveProps', next_props);

				if(this.next_state) { // it is a part of this render
					next_state = { ...next_state, ...this.next_state };
					this.next_state = undefined;
					this.is_updated = false;
				}
			}

			// the object may be changed by its owner later. the components get the same object.
			if(typeof(this.entity)==='string' && next_props?.style && typeof next_props.style === 'object' && !next_props.style[CLONED_STYLE]) {
				next_props.style = { ...next_props.style, [CLONED_STYLE]: true };
			}

			if(this?.parent?.component?.context || this?.parent?.component?.getChildContext ) {
				this.context = { ...this.parent.component.context, ...this.parent.component.getChildContext?.() };

				if(Lilact.debug && this.component.constructor.contextTypes) {
					PropTypes.checkPropTypes(this.component.constructor.contextTypes, this.context, 'context', this.entity.name);
				}
			}

			if(this.entity?.contextType) this.context = readContext(this.entity.contextType, this);

			if(this.entity?.getDerivedStateFromProps) {
				const derived_state = this.entity.getDerivedStateFromProps(next_props, next_state ?? {});
				if(derived_state) next_state = { ...next_state, ...derived_state };
			}

			if( this.component.shouldComponentUpdate && this.outlet && !must_render &&
				!this.component.shouldComponentUpdate(next_props, next_state, this.context) ) {
				this.props = next_props;
				this.state = next_state;
				return must_pass && this.passOn();
			}

			this.pass_id = pass.id;

			if(this.entity===ROOT_ENTITY) {
				if(root_cores.get(this.element)!==this) this.change(()=>this.takeElement());
			}
			else if( typeof(this.entity)==='string' ) {
				checkInnerHTML(next_props);

				if(!this.element) {

					const namespace = namespaceIn(this.container) ?? namespaces[this.entity];

					this.element = namespace? document.createElementNS(namespace, this.entity) : document.createElement(this.entity);
					if(namespace && this.entity!=='foreignObject') this.namespace = namespace; // of what is in it
					this.element[COMPONENT] = this.component;
					this.is_hoisted = !namespace && isHoisted(this.entity, next_props);
				}

				this.change(updateProps, next_props);
			}

			// React doesn't call these for the first render
			const has_updates = Boolean(outlet) || !this.is_react;

			if(is_class && has_updates && has_snapshot) {
				pass.snapshots.push(this, ()=>{ this.last_snapshot = this.component.getSnapshotBeforeUpdate(props, state); }, undefined);
			}
			else if(!has_older) {}
			else if(has_updates) {
				if(!this.is_react) this.call('componentWillReceiveProps', next_props);
				this.call('componentWillUpdate', next_props, next_state);
			}
			else this.call('componentWillMount');

			this.props = next_props;
			this.state = next_state;

			this.outlet = this.renderChildren(next_props);
			this.is_crashed = this.is_refreshing = false;
			this.rendered_entity = this.entity;

			if(this.scheduled_effects) {
				this.scheduled_effects.forEach(x=>x.add());
				this.scheduled_effects = undefined;
			}

			if(this.element && (this.outlet.length || this.portal)) this.arrangeLater();

			// what the component gives to its parent by useImperativeHandle
			if(this.handles) {
				for(const handle of this.handles) this.afterChanges(handle);
				this.handles = undefined;
			}

			const ref = this.is_react? this.given_ref : next_props.ref;
			if(!this.entity[FORWARDED] && (ref || this.applied_ref)) this.afterChanges(()=>{ if(!this.is_unmounted) this.updateRef(ref); });

			if(this.component.componentDidUpdate && has_updates) {
				this.afterChanges(()=>{
					const { last_snapshot } = this;
					this.last_snapshot = undefined;
					this.component.componentDidUpdate(props, state, last_snapshot);
				});
			}
		}
		catch(e) {
			const error = describeError(this, e);

			// its effects should wait until it is rendered completely
			this.dropEffects();

			if(isThenable(e)) {
				// the component waits, but the others can go on
				if(!catchError(this, error, e)) throw e;

				// the memoized components in between should not stop it when it is ready
				let end = this;
				while(end && !end.entity?.catchesPromises) end = end.parent;
				markPath(this.parent, end);
				this.must_render = true;
				return;
			}

			rollBack(start);
			this.is_crashed = true; // the same state can be set again to retry

			// if the fallback of a component crashes too, it is left to its parents
			if(is_recovering || !this.handleError(error, e)) throw e;
		}
	}

	saveForRollBack()
	{
		const { is_updated, must_render, must_pass, is_refreshing, rendered_entity, props, state, context, element, outlet, rendered, element_props } = this;

		onRollBack(()=>Object.assign(this, { is_updated, must_render, must_pass, is_refreshing, rendered_entity, props, state, context, element, outlet, rendered, element_props }));
	}

	isMemoized(next_props)
	{
		const memoized = this[MEMOIZED];
		if(!memoized || this.props.ref!==next_props.ref) return false;
		if(this.is_react && (this.given_ref ?? null)!==(this.applied_ref ?? null)) return false; // see propsOf

		return (memoized.isEqual ?? isSameProps)(this.props, next_props);
	}

	// It isn't rendered, but something in it is.
	passOn()
	{
		this.outlet = this.renderOutlet(this.rendered);
		if(this.element) this.arrangeLater();
	}

	arrangeLater()
	{
		if(this.must_arrange || this.portal || is_hiding_used || always_arranged.has(this.entity)) this.change(arrange);
	}

	// Calls one of the older methods of the class components.
	call(name, ...args)
	{
		(this.component[name] ?? this.component[`UNSAFE_${name}`])?.apply(this.component, args);
	}

	// Renders the component and what is in it, and returns the cores of its children.
	renderChildren(props)
	{
		// a component that doesn't use forwardRef gets a reference to itself
		if(typeof(this.entity)==='function' && !this.entity[FORWARDED] && !this.is_react) this.own_ref = {current: this.element || this.component};
		const ref = this.entity[FORWARDED]? props.ref ?? null : this.own_ref;
		let outlet;

		if(this.hooks!==undefined) {
			outlet = this.is_refreshing? this.renderWithNewCode(props, ref) : this.renderWithHooks(props, ref);
		}
		else {
			outlet = this.component.render(ref);
		}

		return this.renderOutlet(outlet);
	}

	renderWithHooks(props, ref)
	{
		for(let i=0; i<25; i++) {
			this.hook_index = 0;
			this.must_repeat = false;
			Lilact.current_component = [this, Lilact.current_component];

			let outlet;
			try {
				outlet = this.component.render(props, ref);
			}
			finally {
				Lilact.current_component = Lilact.current_component[1];
			}
			if(!this.must_repeat) return outlet;

			this.dropEffects();
		}
		throw new Error("Too many renders. The component changes its state every time that it is rendered.");
	}

	// Drops what is scheduled by a render that is not going to be used.
	dropEffects()
	{
		this.scheduled_effects?.forEach(x=>x.cancel());
		this.scheduled_effects = this.handles = undefined;
	}

	// The first render after a hot reload. The hooks may be changed in the component itself, or in the ones that it uses.
	renderWithNewCode(props, ref)
	{
		if(hookSignature(this.rendered_entity)===hookSignature(this.entity)) {
			this.must_match_hooks = true;

			try {
				const outlet = this.renderWithHooks(props, ref);
				if(this.hook_index===this.hooks.length) return outlet;
			}
			catch(e) {
				if(e!==HOOKS_CHANGED) throw e;
			}
			finally {
				this.must_match_hooks = false;
			}
		}
		this.dropHooks();
		return this.renderWithHooks(props, ref);
	}

	// The component starts over with new hooks, when they are changed by a hot reload.
	dropHooks()
	{
		const { hooks, hook_kinds } = this;
		onRollBack(()=>Object.assign(this, { hooks, hook_kinds }));

		this.hooks = [];
		this.hook_kinds = [];
		this.dropEffects();

		for(const hk of hooks) this.change(()=>{
			hk.is_dropped = true;
			if(typeof(hk.cleanup)==='function') hk.cleanup();
		});
	}

	renderOutlet(outlet)
	{
		this.rendered = outlet;
		if(this.portal) this.element = this.portal;

		if(typeof(this.entity)==='string' && this.entity!==ROOT_ENTITY) {
			const { text } = this;
			const next = this.cache?.cores.length? undefined : textOf(outlet);

			if(text!==next) {
				onRollBack(()=>{ this.text = text; });
				this.text = next;

				if(next!==undefined) this.change(writeText, next);
				else pass.removals.push(this, writeText, '');
			}
			if(next!==undefined) return NOTHING;
		}

		this.cache?.begin();

		// in React, a single child is the same as the first one
		this.renderItem(outlet, '', this.is_react && !Array.isArray(outlet)? 0 : -1);

		const { cache } = this;
		if(!cache) return [];

		const { cores } = cache;
		if(cores.length) onRollBack(()=>{ cache.cores = cores; });

		for(const core of cache.commit()) pass.removals.push(this, dropCore, core);

		const next = cache.cores;
		if(next.length!==cores.length || next.some((x, i)=>x!==cores[i])) (this.element? this : this.container).must_arrange = true;

		return next;
	}

	// Renders what is in the component. The place of an item is its index in a list, and the place of that list. As in react,
	// the empty ones have a place too. The index is -1 for what is returned by the component itself.
	renderItem(item, list, index)
	{
		if(item===undefined || item===null || typeof(item)==='boolean') return;

		if(typeof(item)==='function') {
			this.renderItem(this.childFunctionHandler(item), list, index);
		}
		else if(typeof(item)==='object' && item[Symbol.iterator]) {
			const items = Array.isArray(item)? item : [...item];
			const slots = item[SLOTS];
			const place = index===-1? '' : `${list}.${index}`;

			for(let i=0; i<items.length; i++) this.renderItem(items[i], place, slots? slots[i] : i);
		}
		else {
			if(typeof(item)!=='object') item = { [TEXT]: item };
			else if(!item.entity && isThenable(item)) return this.renderItem(use(item), list, index);

			const core = prepareCore(this, item, list, index);

			if(item[TEXT]===undefined) {
				core.container = this.element? this : this.container;
				const is_same = isUnchanged(core, item);
				if(!is_same || core.must_pass || core.is_updated || core.must_render) core.apply(propsOf(item, core), is_same, item.props);
			}
			else if(!core.element) {
				core.element = document.createTextNode(item[TEXT]);
			}
			else if(core[TEXT]!==item[TEXT]) {
				const text = core[TEXT];
				onRollBack(()=>{ core[TEXT] = text; });
				core[TEXT] = item[TEXT];
				this.change(()=>{ core.element.textContent = item[TEXT]; });
			}
		}
	}

	// Returns true if the component catches the error of its children.
	handleError(error, e)
	{
		const { component, entity } = this;
		if( this.is_unmounted || !component.componentDidCatch && !entity?.getDerivedStateFromError ) return false;

		// something in it is still loading. it is not an error.
		if(isThenable(e) && !entity.catchesPromises) return false;

		const { is_updated } = this;
		const { componentStackLog } = error;
		const componentStack = this.is_react? reactStack(error) : error.componentStack;
		this.is_updated = false;

		if(this.is_react) error = e; // the libraries expect what is thrown

		if(entity?.getDerivedStateFromError) {
			let state;

			try {
				state = entity.getDerivedStateFromError.call(this, error);
			}
			catch(x) {
				if(x===error || x===e) return false; // it leaves it to its parents
				throw x;
			}

			if(state) component.setState(state);
		}

		if(!isThenable(e)) optionsOf(this)?.onCaughtError?.(e, { componentStack, errorBoundary: component });
		component.componentDidCatch?.(error, this.is_react? { componentStack } : { componentStack, componentStackLog });
		this.is_recovering = this.is_updated;
		this.is_updated ||= is_updated;

		return true;
	}

	// A root clears its element when it has something to put in it.
	takeElement()
	{
		root_cores.get(this.element)?.cleanup();
		root_cores.set(this.element, this);
		this.element.innerHTML = '';
	}

	// Removes the component and everything in it. If something in it returns a promise, it waits for that too.
	cleanup()
	{
		if(this.is_unmounted) return;

		const work = { promises: [], errors: [], passive_effects: [] };

		this.unmount(false, work);
		for(const h of work.passive_effects) attempt(work, ()=>h.cleanup?.());

		if(work.promises.length || work.errors.length) return finishCleanup(work);
	}

	/*
		As in React, a component is cleaned before what is in it, and the passive effects after everything else.

		is_inside: an element that contains it is going to be removed.
	*/
	unmount(is_inside, work)
	{
		if(this.is_unmounted) return;

		this.is_unmounted = true;
		if(this.held_updates) this.resume();
		unregisterComponentCore(this);

		this.providers?.forEach(x=>x.consumers.delete(this));

		if(this.applied_ref) attempt(work, ()=>this.updateRef(null));
		if(this.component.componentWillUnmount) attempt(work, ()=>this.component.componentWillUnmount());

		this.hooks?.forEach((h, i)=>{
			if(typeof(h.cleanup)!=='function') return;
			if(this.hook_kinds[i]==='Effect') work.passive_effects.push(h);
			else attempt(work, ()=>h.cleanup());
		});

		const is_removed = this.element && !this.portal && this.entity!==ROOT_ENTITY;

		if(this.outlet) {
			const is_child_inside = is_removed || is_inside && !this.portal;

			for(const core of this.outlet) {
				if(core instanceof ComponentCore) core.unmount(is_child_inside, work);
				else if(!is_child_inside && core.element) removeElement(core.element);
			}
		}

		const children = this.props?.children;
		if(Array.isArray(children)) {
			for(const c of children) if(c?.cleanup) attempt(work, ()=>c.cleanup());
		}
		else if(children?.cleanup) attempt(work, ()=>children.cleanup());

		if(is_removed && (!is_inside || this.is_hoisted)) removeElement(this.element);
	}

	updateRef(ref)
	{
		const value = this.element || this.component;
		const { applied_ref } = this;

		if(ref!==applied_ref) {
			this.applied_ref = ref;

			if(typeof(applied_ref)==='function') {
				if(this.ref_cleanup) this.ref_cleanup();
				else if(!ref) applied_ref(null);
				this.ref_cleanup = undefined;
			}
			// it may already be given to another element
			else if(applied_ref?.current===value) applied_ref.current = null;

			if(typeof(ref)==='function') {
				const cleanup = ref(value);
				if(typeof(cleanup)==='function') this.ref_cleanup = cleanup;
			}
		}

		if(ref && typeof(ref)==='object') ref.current = value;
	}

	updateElementProps(patch, force=false)
	{
		// note: string.slice(0,undefined) returns the complete string. that's why
		// the slices are correct even if maxLength is not set.

		const element = this.element;
		const previous = this.applied_props;

		if(this.entity==="input") {
			if(!patch?.type) patch.type = 'text';
			if(patch.type!==element.type) {
				element.type=patch.type;
			}
		}

		const update = (a)=>{
			const al = lowerCase(a);

			if( special_attributes.has(al) || !force && Lilact.defaultIsEqual(patch[a], previous?.[a]) ) return;

			this.updateElementProp(a, al, patch[a], previous?.[a]);
		};

		for(const a in previous) if(!(a in patch)) update(a);
		for(const a in patch) update(a);

		if(this.entity==="input" || this.entity==="textarea") this.writeField(patch, previous);

		if(this.entity==='form') {
			element.onsubmit = event=>{
				const { submitter } = event;
				const own = submitter?.[COMPONENT]?.[CORE].applied_props?.formAction ?? submitter?.getAttribute('formaction');
				const action = own ?? patch.action;
				if(typeof(action)==='function') this.submit(event, action, own? undefined : submitter); // as in React
			};
		}

		this.updateElementClass(patch);

		this.applied_props = patch;
	}

	// Writes the value of a field, after its other attributes. As in React, what is written the last is also its default value, that
	// is what the field shows after its form is reset.
	writeField({ value, defaultValue, checked, defaultChecked, maxLength }, previous)
	{
		const { element } = this;
		const given = value ?? defaultValue;
		const is_new = !previous;

		this.writeValue({ value: is_new? given : value, maxLength });

		if(isGiven(given)) {
			const text = String(given).slice(0, maxLength);
			const is_typed = element.type==='number' && element.matches(':focus'); // it may be something like 1. that isn't a number yet
			if((is_new || element.defaultValue!==text) && !is_typed) element.defaultValue = text;
		}
		else if(isGiven(previous?.value ?? previous?.defaultValue)) {
			element.defaultValue = '';
			element.removeAttribute('value');
		}

		const is_checked = checked ?? defaultChecked;
		if(isGiven(is_checked)) {
			if(is_new || isGiven(checked)) element.checked = toBool(is_checked);
			if(is_new || !isGiven(checked)) element.defaultChecked = toBool(is_checked);
		}
	}

	writeValue({ value, maxLength })
	{
		const { element } = this;
		if(!isGiven(value)) return;

		// a number can be written in several ways, like 1 and 1.0
		const text = String(value).slice(0, maxLength);
		if(element.type==='number' && text!=='' && element.value!=='' && Number(text)===Number(element.value)) return;

		// it is written only if it is different, as writing moves the caret to the end.
		if(text!==element.value) element.value = text;
	}

	// Selects the options of a select. It is called when they are all in it. The default value is used only once.
	writeSelect()
	{
		const { value, defaultValue } = this.applied_props;
		const is_default = !isGiven(value);

		if(!is_default || isGiven(defaultValue) && !this.has_default) selectOptions(this.element, value ?? defaultValue, is_default);
		this.has_default = true;
	}

	// After the user changes a field, it shows what is given to it again. So it only changes if the component accepts it.
	restoreField()
	{
		const { element, entity, applied_props = {} } = this;
		const { value, checked } = applied_props;

		if(isHeld(this)) return;

		if(entity==="select") {
			if(isGiven(value)) selectOptions(element, value);
		}
		else if(["checkbox", "radio"].includes(element.type)) {
			const fields = element.type==="radio" && element.name? element.getRootNode().querySelectorAll("input[type=radio]") : [element];

			for(const x of fields) {
				const checked = x[COMPONENT]?.[CORE].applied_props?.checked;
				if(checked!==undefined && checked!==null && x.name===element.name && x.form===element.form) x.checked = toBool(checked);
			}
		}
		else this.writeValue(applied_props);
	}

	// Calls the function that is given to the action of a form.
	async submit(event, action, submitter)
	{
		const { target } = event;

		if(this.is_react) {
			if(event.defaultPrevented) return;
			event.preventDefault();
		}

		const data = new FormData(target, submitter);
		const result = runTransition(()=>action(this.is_react? data : event));

		if(isThenable(result)) {
			this.setFormStatus({ pending: true, data, method: target.method, action });
			try { await result; }
			finally { this.setFormStatus(undefined); }
		}
		if(this.is_react) target.reset();
	}

	// See useFormStatus.
	setFormStatus(status)
	{
		this.form_status = status;
		for(const core of this.status_readers ?? []) if(!core.is_unmounted) core.component.forceUpdate();
	}

	// As in React, a custom element receives the values as they are, and can have its own events. Returns false for the attributes.
	updateCustomProp(a, al, value)
	{
		const { element, custom_listeners } = this;

		if(al.startsWith('on') && (typeof(value)==='function' || custom_listeners?.[a])) {
			const is_capture = al.endsWith('capture');
			const type = a.slice(2, is_capture? -7 : undefined);

			element.removeEventListener(type, custom_listeners?.[a], is_capture);
			(this.custom_listeners ??= {})[a] = value;
			element.addEventListener(type, value, is_capture);
		}
		else if(a in element && element instanceof HTMLElement && !(a in HTMLElement.prototype)) element[a] = value;
		else return false;

		return true;
	}

	updateElementProp(a, al, value, previous)
	{
		const element = this.element;
		if(al==='ondoubleclick') al = 'ondblclick';

		// in React, these also reach the parents
		const bubbling = typeof(value)==='function' && bubbling_events[al];
		if(bubbling) {
			const [handler, type] = [value, al.slice(2).replace('capture', '')];
			value = event=>{
				if(is_moving) return;
				event.type = type;
				return handler(event);
			};
		}
		const event = events_set.has(al)? al : capture_events_set[al];
		const is_empty = value===undefined || value===null || typeof(value)==='function'; // a function is not an attribute

		if(event) {
			this.listeners ??= {}; // also see watchPortals in react.js
			const current = this.listeners[al];

			if(typeof(value)==='function') {
				const listener = event==='onchange'? changeListener(value) : value;

				if(current) current.listener = listener;
				else {
					const types = event==='onchange'? change_events : event_types[bubbling || event] ??= [(bubbling || event).slice(2)];
					this.listeners[al] = new ElementListener(element, types, event!==al || event==='oninvalid', listener); // it doesn't bubble
				}
			}
			else if(current) {
				current.removeFrom(element);
				delete this.listeners[al];
			}
		}
		else if(this.entity.includes('-') && this.updateCustomProp(a, al, value)) {}
		else if(a==='dangerouslySetInnerHTML') {
			if(value?.__html!==previous?.__html) element.innerHTML = value?.__html ?? '';
		}
		else if(a==='style') {
			if(is_empty) {
				element.removeAttribute('style');
			}
			else if(typeof(value)==='string') {
				element.style = value;
			}
			else {
				if(typeof(previous)==='string') element.style = '';
				this.updateElementStyle(value, typeof(previous)==='object'? previous : {});
			}
		}
		else if(boolean_html_attributes_set.has(a) && a in element) { // not lower cased(al), as it is set as a js property
			const v = toBool(value);

			if(v!==element[a]) {
				element[a] = v;
			}
		}
		else if(a==='autoFocus') { // not lower cased(al), as it is set as a js property
			if(!this.is_react) element['autofocus'] = toBool(value); // see callDidMount
		}
		else if(al!=='value' || ['input', 'textarea', 'select'].indexOf(this.entity)===-1) {
			const name = attribute_names[a] ?? a;

			if(is_empty || value===false && !a.startsWith('data-') && !a.startsWith('aria-') && !true_or_false_attributes.has(al)) {
				element.removeAttribute(name);
			}
			else if(value===true && empty_attributes.has(al)) {
				element.setAttribute(name, '');
			}
			else {
				if(name.startsWith('xlink:')) element.setAttributeNS(XLINK_NS, name, value);
				else element.setAttribute(name, value);
			}
		}
	}

	updateElementStyle(patch, previous)
	{
		const { style } = this.element;

		const update = (x)=>{
			let value = patch[x] ?? '';

			if(x.startsWith('--')) style.setProperty(x, value);
			else style[x] = isLength(x, value)? value+'px' : value;
		};

		for(const x in previous) if(!(x in patch)) update(x);
		for(const x in patch) if(!(x in previous) || !Object.is(patch[x], previous[x])) update(x);
	}

	updateElementClass(patch=this.props)
	{
		const given = patch?.className ?? patch?.class;
		const added = addedClasses(this.parent);
		if(!added && (given===undefined || given==='') && !this.applied_class) return;

		const text = `${typeof given==='boolean' ? '' : given ?? ''} ${added}`.trim();
		if(text===(this.applied_class ?? '')) return;
		this.applied_class = text;

		this.element.setAttribute('class', /\s/.test(text)? [...new Set(text.split(/\s+/))].join(' ') : text);
	}

	appendElement(core)
	{
		if(core.portal) return;

		const is_new = core.element.parentNode===null;

		if(core.is_hoisted) {
			if(!is_new) return;

			const { head } = document;
			head.insertBefore(core.element, core.entity==='title'? head.querySelector('title') : null); // the first title is the one that is shown
			this.callDidMount(core);
			return;
		}

		if(core.element===this.next_node) {
			this.next_node = core.element.nextSibling;
		}
		else if(is_new) this.element.insertBefore(core.element, this.next_node);
		else moveElement(this.element, core.element, this.next_node);

		this.placed?.add(core.element);
		if(is_hiding_used) updateVisibility(core);
		if(is_new) this.callDidMount(core);
	}

	// it is called after all the changes are made.
	callDidMount(core)
	{
		if(core.element && core.props?.autoFocus) core.change(()=>core.element.focus());
		if(core.component?.componentDidMount) core.change(()=>core.component.componentDidMount());
	}

	arrangeOutlet()
	{
		this.next_node = this.element.firstChild; // the elements are put before it, one after another

		if(this.portal) {
			// what is not drawn by it is left in its place, and the new elements are added after that
			const { placed } = this;
			this.next_node = [...this.element.childNodes].find(x=>placed?.has(x)) ?? null;
			this.placed = new Set;
		}
		this.arrangeCores(this.outlet);
		this.next_node = null;
	}

	arrangeCores(cores)
	{
		for(const core of cores) {
			if(core.element) {
				core.container = this;
				this.appendElement(core);
			}
			else {
				if(core.outlet) this.arrangeCores(core.outlet);

				if(!core.mounted) {
					core.mounted = true;
					this.callDidMount(core);
				}
			}
		}
	}

	// note: override this to tailor function children like <Transition>{(state)=>{...}}</Transition>
	childFunctionHandler(func) {
		return func(this.state);
	}

}


// The hooks that are called in the code of a component, with what they are given to, and the initial states. If it is changed by
// a hot reload, the hooks can't be matched with the older ones. The places in the file are left out, as they always change.
function hookSignature(entity)
{
	if(!entity) return;

	const code = String(entity.render ?? entity)
		.replace(/\/\*LILACTBLOCK.*?\*\/|traceBlock\(e,\d+\)|\[Lilact\.LOCATION\]:\[[^\]]*\]/g, "").replace(/\s+/g, " ");

	return [...code.matchAll(/(?:(\[[^\]=]*\]|\{[^}=]*\}|[\w$]+) ?= ?)?\b(?:[\w$]+\.)*(use[A-Z]\w*) ?\(/g)].map(({ 0: text, 1: target, 2: name, index })=>{
		const args = name==="useState"? 0 : name==="useReducer"? 1 : Infinity;
		return [target, name, ...argumentsAt(code, index+text.length).slice(args)].join();
	}).join(";");
}

// The arguments of a call, as texts.
function argumentsAt(code, begin)
{
	const list = [];
	const tokens = /"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|[()[\]{},]/g;
	let depth = 0, start = tokens.lastIndex = begin;

	for(let x; x = tokens.exec(code); ) {
		const is_end = /[)\]}]/.test(x[0]) && x[0].length===1;
		if(!depth && (is_end || x[0]===",")) {
			list.push(code.slice(start, x.index).trim());
			start = tokens.lastIndex;
			if(is_end) break;
		}
		if(is_end) depth--;
		else if(/^[([{]$/.test(x[0])) depth++;
	}
	return list;
}

// What a component receives. In the elements of lilact/react, the ref of a function is one of its props, but the elements and
// the classes don't receive it. See react.js.
function propsOf(element, core)
{
	if(!element.$$typeof || typeof(core.entity)==='function' && !isClass(core.entity)) return element.props;

	const { ref, ...props } = element.props;
	core.given_ref = ref;
	return props;
}

// As in React, a component isn't rendered if it is given the same element again.
function isUnchanged(core, element)
{
	if(core.element_props!==element.props || !core.outlet || typeof(core.entity)!=='function' || is_reloading) return false;

	// what these give to it isn't in the element
	const { parent } = core;
	return !parent.component?.context && !parent.component?.getChildContext;
}

// A listener of an element. Its function is usually a new one in every render, so it is replaced without touching the document.
// The same lists are used by all the listeners
const change_events = ["input", "change"];
const event_types = {};

const mouse_events = new Set(["click", "dblclick", "mousedown", "mousemove", "mouseup", "mouseenter"]);
const isDisabled = ({ type, currentTarget })=>currentTarget.disabled && mouse_events.has(type) && currentTarget.matches("button,input,select,textarea");

class ElementListener
{
	constructor(element, types, is_capture, listener)
	{
		this.types = types;
		this.is_capture = is_capture;
		this.listener = listener;
		for(const type of types) element.addEventListener(type, this, is_capture);
	}

	handleEvent(event)
	{
		if(!isDisabled(event)) wrapListener(this.listener).call(event.currentTarget, event);
	}

	removeFrom(element)
	{
		for(const type of this.types) element.removeEventListener(type, this, this.is_capture);
	}
}

const bubbling_events = { onfocus: 'onfocusin', onfocuscapture: 'onfocusin', onblur: 'onfocusout', onblurcapture: 'onfocusout' };

const isGiven = x => x!==undefined && x!==null;

function selectOptions(select, value, is_default)
{
	const values = new Set((Array.isArray(value)? value : [value]).map(String));
	const options = [...select.options];

	if(select.multiple) {
		for(const x of options) if(x.selected!==values.has(x.value)) x.selected = !x.selected;
	}
	else {
		// as in React, it is the first possible one if there isn't any with this value
		const option = options.find(x=>values.has(x.value)) ?? options.find(x=>!x.disabled);
		if(option) option.selected = true;
	}

	if(is_default) for(const x of options) if(x.selected && values.has(x.value)) x.defaultSelected = true;
}

const lower_cases = new Map; // the names of the attributes are only a few

function lowerCase(name)
{
	let result = lower_cases.get(name);
	if(result===undefined) lower_cases.set(name, result = name.toLowerCase());
	return result;
}

// What CSSTransition adds to the outermost elements in it. There may be other components in between.
function addedClasses(core)
{
	while(core && !core.element && core[CHILD_CLASS_ADDENDUM]===undefined) core = core.parent;
	return core?.[CHILD_CLASS_ADDENDUM] ?? '';
}

/** Calls the function for the outermost elements of the cores. */
export function forElements(cores, func)
{
	for(const core of cores ?? []) {
		if(core.is_hoisted) continue;
		if(core.element && !core.portal) func(core);
		else forElements(core.outlet, func);
	}
}

function updateVisibility(core)
{
	const { element, props, was_hidden } = core;

	let parent = core.parent;
	while(parent && !parent.is_hidden_outlet && (!parent.element || parent.portal)) parent = parent.parent;

	const is_hidden = Boolean(parent?.is_hidden_outlet);
	if(!is_hidden && !was_hidden) return;
	core.was_hidden = is_hidden;

	if(core[TEXT]!==undefined) element.textContent = is_hidden? "" : core[TEXT];
	else if(is_hidden) element.style.setProperty("display", "none", "important");
	else if(typeof(props.style)==="string") element.style = props.style;
	else {
		element.style.removeProperty("display");
		if(props.style?.display) element.style.display = props.style.display;
	}
}

function withDefaults(props, defaults)
{
	if(!defaults) return props;
	props = { ...props };
	for(const x in defaults) if(props[x]===undefined) props[x] = defaults[x];
	return props;
}

// What is done to the document after a render. See ComponentCore.change.

// The one that is written in a tag is kept. A root or a portal may be given an element that is already in an svg.
function namespaceIn({ entity, namespace, element })
{
	if(typeof(entity)==='string' && entity!==ROOT_ENTITY) return namespace;
	if(element.localName!=='foreignObject' && Object.values(namespaces).includes(element.namespaceURI)) return element.namespaceURI;
}

// As in React, these are put in the head of the page, wherever they are drawn.
function isHoisted(entity, { itemProp, rel, href, onLoad, onError })
{
	if(isGiven(itemProp)) return false;
	return entity==='title' || entity==='meta' || entity==='link' && Boolean(rel && href) && rel!=='stylesheet' && !onLoad && !onError;
}

const NOTHING = [];

// If there is only a text in an element, it is written in the element itself. So there is no core for it.
function textOf(outlet)
{
	if(Array.isArray(outlet)) {
		if(outlet.length!==1) return;
		outlet = outlet[0];
	}
	outlet = outlet?.[TEXT] ?? outlet;

	const type = typeof(outlet);
	if(type==='string' || type==='number' || type==='bigint') return String(outlet);
}

function writeText({ element }, text)
{
	const node = element.firstChild;

	if(node?.nodeType===Node.TEXT_NODE && node===element.lastChild) node.data = text;
	else element.textContent = text;
}

const updateProps = (core, props)=>core.updateElementProps(props);

const always_arranged = new Set([ROOT_ENTITY, 'select', 'optgroup']); // the options are selected then

const arrange = core=>{
	core.must_arrange = false;
	core.arrangeOutlet();

	if(core.entity==='select') core.writeSelect();
	else if(core.entity==='optgroup' && core.container.entity==='select' && isGiven(core.container.applied_props?.value)) core.container.writeSelect();
};

const dropCore = (parent, core)=>{
	if(core instanceof ComponentCore) core.cleanup();
	else if(core.element) removeElement(core.element);
};

// A crash should not leave the rest of a component in the page
function attempt({ promises, errors }, func)
{
	try {
		const result = func();
		if(isThenable(result)) promises.push(result);
	}
	catch(e) {
		errors.push(e);
	}
}

async function finishCleanup({ promises, errors })
{
	for(const { status, reason } of await Promise.allSettled(promises)) if(status==='rejected') errors.push(reason);
	throwAll(errors);
}

function removeElement(element)
{
	is_moving = true;
	element.remove();
	is_moving = false;
}

// The browser takes the focus from what is moved, so it is given back.
function moveElement(parent, element, next)
{
	const focused = document.activeElement;

	if(!element.contains(focused)) return parent.insertBefore(element, next);

	const { selectionStart, selectionEnd, selectionDirection } = focused;

	is_moving = true;
	parent.insertBefore(element, next);
	focused.focus({ preventScroll: true });
	if(isGiven(selectionStart)) focused.setSelectionRange(selectionStart, selectionEnd, selectionDirection);
	is_moving = false;
}

function checkInnerHTML({ dangerouslySetInnerHTML: value, children })
{
	if(value===undefined || value===null) return;

	if(typeof(value)!=='object' || !('__html' in value)) {
		throw new Error('dangerouslySetInnerHTML should be in the form of {__html: ...}.');
	}
	if(children?.length) {
		throw new Error('dangerouslySetInnerHTML can not be used on an element that has children.');
	}
}

// The texts have only what the cache and the document need
class TextCore
{
	element;
	parent;
	item_key;
	item_list;
	item_index;
	is_keyed;
	round;

	constructor(text)
	{
		this[TEXT] = text;
	}
}

const makeText = element=>new TextCore(element[TEXT]);

const makeCore = (element, parent)=>element instanceof ComponentCore? element : constructFunc(element, parent);

function prepareCore(parent, element, list, index)
{
	if(!parent.cache) {
		parent.cache = new ComponentCache(parent);
		parent.cache.begin();
	}

	// an element can be used in several places
	if(element[TEXT]!==undefined) return parent.cache.pick('::text', false, list, index, undefined, is_reloading, makeText, element);

	const { entity } = element;
	const given_key = keyOf(element);
	const has_key = given_key!==undefined && given_key!==null;

	const core = parent.cache.pick(
		has_key? given_key : typeof(entity)==='string'? entity : getHotEntityCacheToken(entity),
		has_key && !(typeof(given_key)==='string' && given_key.startsWith('::')),
		list, index, entity, is_reloading, makeCore, element
	);

	const location = element.props?.[LOCATION];
	if(location) core.location = location; // the element may have moved to another line after a reload

	core.is_react = Boolean(element.$$typeof);
	if(entity?.[MEMOIZED]) core[MEMOIZED] = entity;

	return core;
}

function describe(value)
{
	const name = Object.getPrototypeOf(value)?.constructor?.name;
	return name && name!=='Object'? `a ${name}` : `an object with these members: ${Object.keys(value).join(", ") || "none"}`;
}

// Makes the component of an element, and returns its core.
function constructFunc(element, parent) {
	const { props } = element;
	const memoized = element.entity?.[MEMOIZED] ? element.entity : undefined;
	const entity = resolveHotEntity(element.entity);
	let comp;

	if (typeof entity === "string") {
		comp = new HTMLComponent(entity, props);
	}
	else if (isClass(entity)) {
		comp = new entity(withDefaults(propsOf(element, { entity }), entity.defaultProps), entity.contextType && findContext(entity.contextType, parent));

		const own = Object.getOwnPropertyDescriptor(comp, "state");

		if (own && !own.get && !own.set) {
			comp[CORE].state = comp.state;

			Object.defineProperty(comp, "state", {
				get() {
					return this[CORE].state;
				},
				set(value) {
					if (this[CORE].state !== undefined && !this[CORE].is_react) {
						throw new Error("Assigning component state this way is not allowed.");
					}
					this[CORE].state = value;
				},
			});
		}
	}
	else if (typeof entity === "function") {
		comp = new Component(withDefaults(props, entity.defaultProps));
		comp.render = entity.bind(comp);
		Object.assign(comp[CORE], { hooks: [], hook_kinds: [], hook_index: 0 });
	}
	else {
		throw new Error(`Only elements, texts and lists of them can be drawn, but this is ${describe(element)}.`);
	}

	const core = comp[CORE];
	core.entity = entity;
	core.parent = parent;
	if (memoized) core[MEMOIZED] = memoized;

	registerComponentCore(core);
	if (typeof entity === "function") onRollBack(()=>unregisterComponentCore(core));

	return core;
}
/** @ignore */
export const special_attributes = new Set([
		"classname", "ref", "lilact_jsx_loc", "children", "key",
		"defaultvalue", "defaultchecked", "suppresshydrationwarning", "suppresscontenteditablewarning"
	]);

/** @ignore */
export const events_set = new Set([
	"onafterprint","onbeforeprint","onbeforeunload","onerror","onhashchange","onload","onmessage",
	"onoffline","ononline","onpagehide","onpageshow","onpopstate","onresize","onstorage","onunload",
	"onblur","onchange","oncontextmenu","onfocus","oninput","oninvalid","onreset","onsearch","onselect",
	"onsubmit", "oncancel",
	"onkeydown","onkeypress","onkeyup",
	"onclick","ondblclick","onmousedown","onmousemove","onmouseout","onmouseover","onmouseup","onmousewheel",
	"onwheel",
	"ondrag","ondragend","ondragenter","ondragleave","ondragover","ondragstart","ondrop","onscroll",
	"oncopy","oncut","onpaste",
	"onabort","oncanplay","oncanplaythrough","oncuechange","ondurationchange","onemptied","onended","onerror",
	"onloadeddata","onloadedmetadata","onloadstart","onpause","onplay","onplaying","onprogress","onratechange",
	"onseeked","onseeking","onstalled","onsuspend","ontimeupdate","onvolumechange","onwaiting",
	"ontoggle",
	"onpointerdown", "onpointerup", "onpointermove", "onpointercancel", "onpointerover", "onpointerout",
	"onpointerenter", "onpointerleave", "ongotpointercapture", "onlostpointercapture",
	"onmouseenter", "onmouseleave", "onauxclick",
	"ontouchstart", "ontouchmove", "ontouchend", "ontouchcancel",
	"onanimationstart", "onanimationiteration", "onanimationend", "onanimationcancel",
	"ontransitionrun", "ontransitionstart", "ontransitionend", "ontransitioncancel",
	"onbeforeinput", "oncompositionstart", "oncompositionupdate", "oncompositionend",
	"onfocusin", "onfocusout", "onscrollend", "onclose", "onbeforetoggle", "onencrypted", "onformdata"
]);

/** @ignore The names of React that are different from the ones of the browser, and the ones that listen in the capture phase. */
export const capture_events_set = { ondoubleclickcapture: "ondblclick" };
for (const x of events_set) {
	capture_events_set[x+"capture"] = x;
}

/** @ignore */
export const length_css_attributes_set = new Set([
	"width","height","minWidth","minHeight","maxWidth","maxHeight","top","right","bottom","left","margin",
	"marginTop","marginRight","marginBottom","marginLeft","padding","paddingTop","paddingRight","paddingBottom",
	"paddingLeft","borderWidth","borderTopWidth","borderRightWidth","borderBottomWidth","borderLeftWidth",
	"outlineWidth","fontSize","letterSpacing","wordSpacing","textIndent","borderRadius",
	"borderTopLeftRadius","borderTopRightRadius","borderBottomLeftRadius","borderBottomRightRadius",
	"columnGap","rowGap","gap"
]);

// As in React, a number is in pixels, except in these
const unitless_css_attributes_set = new Set([
	"animationIterationCount","aspectRatio","borderImageOutset","borderImageSlice","borderImageWidth","columnCount","columns",
	"flex","flexGrow","flexShrink","gridArea","gridRow","gridRowEnd","gridRowStart","gridColumn","gridColumnEnd","gridColumnStart",
	"fontWeight","lineClamp","lineHeight","opacity","order","orphans","scale","tabSize","widows","zIndex","zoom",
	"fillOpacity","floodOpacity","stopOpacity","strokeDasharray","strokeDashoffset","strokeMiterlimit","strokeOpacity","strokeWidth",
	"boxFlex","boxFlexGroup","boxOrdinalGroup"
]);

// In the more common ones, a text that is a number is in pixels too.
function isLength(name, value)
{
	if(value==='' || !isFinite(value)) return false;
	if(length_css_attributes_set.has(name)) return true;
	return typeof(value)==='number' && !unitless_css_attributes_set.has(name.replace(/^(Webkit|Moz|ms)(.)/, (_, prefix, x)=>x.toLowerCase()));
}

/** @ignore */
export const boolean_html_attributes_set = new
	Set(["disabled", "readOnly", "required", "checked", "multiple", "selected",
			 "hidden","open","loop","muted","controls","playsInline"]);

// These have a meaning when they are "false", so it is written.
const true_or_false_attributes = new Set(["contenteditable", "draggable", "spellcheck", "autoreverse", "externalresourcesrequired", "focusable", "preservealpha"]);

// These are written without a value when they are true. For example, <a download="true"> would name the file "true".
const empty_attributes = new Set([
	"allowfullscreen", "async", "autoplay", "capture", "default", "defer", "disablepictureinpicture", "disableremoteplayback", "download",
	"formnovalidate", "inert", "itemscope", "nomodule", "novalidate", "reversed",
	...[...boolean_html_attributes_set].map(x => x.toLowerCase()) // for the elements that don't have such a property
]);

// The names that are not only different in case. The names of svg are case sensitive, and the ones that have
// a dash are written in camel case in JSX.
const attribute_names = {
	htmlFor: "for", tabIndex: "tabindex", crossOrigin: "crossorigin", acceptCharset: "accept-charset", httpEquiv: "http-equiv",
	xlinkHref: "xlink:href", xlinkTitle: "xlink:title", xmlLang: "xml:lang", xmlSpace: "xml:space", xmlnsXlink: "xmlns:xlink"
};

for (const name of [
	"accent-height","alignment-baseline","arabic-form","baseline-shift","cap-height","clip-path","clip-rule",
	"color-interpolation","color-interpolation-filters","color-profile","color-rendering","dominant-baseline",
	"enable-background","fill-opacity","fill-rule","flood-color","flood-opacity","font-family","font-size",
	"font-size-adjust","font-stretch","font-style","font-variant","font-weight","glyph-name",
	"glyph-orientation-horizontal","glyph-orientation-vertical","horiz-adv-x","horiz-origin-x","image-rendering",
	"letter-spacing","lighting-color","marker-end","marker-mid","marker-start","overline-position",
	"overline-thickness","paint-order","panose-1","pointer-events","rendering-intent","shape-rendering","stop-color",
	"stop-opacity","strikethrough-position","strikethrough-thickness","stroke-dasharray","stroke-dashoffset",
	"stroke-linecap","stroke-linejoin","stroke-miterlimit","stroke-opacity","stroke-width","text-anchor",
	"text-decoration","text-rendering","transform-origin","underline-position","underline-thickness","unicode-bidi",
	"unicode-range","units-per-em","v-alphabetic","v-hanging","v-ideographic","v-mathematical","vector-effect",
	"vert-adv-y","vert-origin-x","vert-origin-y","word-spacing","writing-mode","x-height"
]) {
	attribute_names[name.replace(/-(.)/g, (_, x) => x.toUpperCase())] = name;
}
