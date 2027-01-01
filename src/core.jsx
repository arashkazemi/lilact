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
import { resolveHotEntity, getHotEntityToken, takePicker, mounted_roots } from './cache.jsx';

import { CORE, COMPONENT, TEXT, CHILD_CLASS_ADDENDUM, MEMOIZED, CLONED_STYLE } from "./symbols.jsx"
import unitless from "@emotion/unitless";
import { Fragment, isSameProps, toBool, isClass, isThenable } from "./misc.jsx";
import { findContext, readContext, runTransition, use, HOOKS_CHANGED } from "./hooks.jsx";
import { traceError } from "./errors.jsx";
import { changeListener } from "./events.jsx";
import { ElementListener, callAfterSubmit, change_events, event_types, target_events } from "./listeners.jsx";
import { attempt as attemptEffect, isHidingUsed, isOff, passive_removals, scheduleEffects, updateVisibility } from "./effects.jsx";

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
let next_node = null;    // the elements are put before it, one after another. See arrangeOutlet.
let own_nodes = null;    // see isOwn
let unmoved = null;      // see findUnmoved
let has_legacy_contexts = false; // whether there is a component with a getChildContext
let is_moving = false;   // the focus may change because of it, so onFocus and onBlur are not called

// Where the nodes come from, if they are not made here: what the server has drawn (see hydrate.jsx), or nowhere on the server
// itself (see server.js).
let source = null;

/** Calls a function while the nodes come from this source. */
export function drawFrom(next, func)
{
	const outer = source;
	source = next;
	try { return func(); }
	finally { source = outer; }
}

/** Whether the server draws the same as the browser now, so what only one of them knows can't be used. */
export const isRepeated = ()=>Boolean(source?.is_repeated);

const NO_LIST = { length: 0, push() {} };

/** Renders a core for the server: what is changed in the document is left out, and the errors are thrown. */
export function renderDetached(core)
{
	const outer = pass;
	pass = { ...beginPass(), snapshots: NO_LIST, removals: NO_LIST, changes: NO_LIST };
	try { core.apply(); }
	finally { pass = outer; }
}

/** Remembers how far the current pass is, and returns a function that forgets everything after it. */
export function savePass()
{
	const { undos, removals, changes, snapshots } = pass;
	const lengths = [undos.length, removals.length, changes.length, snapshots.length];
	return ()=>rollBack(...lengths);
}

/** What the inspector needs, see inspector.js. Its watcher is called after each component that is rendered, and when a root is unmounted. */
export const inspection = { roots: mounted_roots, watcher: undefined, kindsOf: core=>core.hook_kinds ?? [] };

/** The function component that is being rendered. */
export let current_core;

let pass_num = 0;

const beginPass = ()=> ({
	id: ++pass_num,
	undos: [],          // what restores the cores: functions, and objects that have undo()

	// In each of these, every three items are a core, a function, and what is given to it after the core
	snapshots: [],      // the calls that should be made before the changes
	removals: [],       // changes of the document that should be made before the others
	changes: []         // the other ones, and the calls that should be made after them
});

// Forgets what is done after the lists had these lengths.
function rollBack(undos, removals, changes, snapshots)
{
	while(pass.undos.length>undos) {
		const last = pass.undos.pop();
		if(typeof(last)==='function') last(); else last.undo();
	}
	pass.removals.length = removals;
	pass.changes.length = changes;
	pass.snapshots.length = snapshots;
}

/** Whether a component is being rendered now. */
export function isRendering()
{
	return pass!==null;
}

/** Adds a function, or an object with the method undo, that is called if the current render fails. */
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

/**
 * Something in these components is changed. They pass it on without being rendered again.
 */
export function markPath(core, end)
{
	for(; core && core!==end; core = core.parent) core.must_pass = true;
}

// The ones that are not inside another one. The others are drawn with them, so all are drawn in the order of the page.
function outerOnes(cores)
{
	const set = new Set(cores);
	if(paused_count) return [...set];

	return [...set].filter(core=>{
		let outer = core.parent;
		while(outer && !set.has(outer)) outer = outer.parent;
		if(outer) markPath(core, outer);
		return !outer;
	});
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

	for(const core of cores.size===1? cores : inTreeOrder(outerOnes(cores), true)) {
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
			if(isThenable(e)) {
				rollBack(0, 0, 0, 0);
				renderAfter(e, core);
			}
			else if(!giveToRoot(core, describeError(core, e), e)) errors.push(e);
		}
		finally {
			pass = outer_pass;
			is_reloading = was_reloading;
		}
	}

	return errors;
}

/** Whether a state is different from the last render. If all of them are the same again, the component isn't rendered. */
const hasNewState = core=>core.hooks.some(({ queue, reducer, value, rendered, set_func })=>{
	const last = queue?.at(-1);
	return last? last.reducer!==reducer || !Object.is(last.value, value) : set_func && !Object.is(value, rendered);
});

/** Sorts effects or cores by their places in the page. In effects, the ones of the children are before their parent. */
export function inTreeOrder(items, are_cores = false)
{
	const paths = new Map, places = new Map;

	const pathOf = core=>{
		let path = paths.get(core);
		if(path) return path;

		const { parent } = core;
		if(!parent) path = [paths.size]; // the roots remain in their order
		else {
			let place = places.get(parent);
			if(!place) places.set(parent, place = new Map(parent.outlet?.map((x, i)=>[x, i])));
			path = [...pathOf(parent), place.get(core) ?? -1];
		}
		paths.set(core, path);
		return path;
	};

	const compare = (x, y)=>{
		if(!are_cores) [x, y] = [x.core, y.core];
		if(x===y) return 0;
		const [a, b] = [pathOf(x), pathOf(y)];
		for(let i=0; i<a.length && i<b.length; i++) if(a[i]!==b[i]) return a[i]-b[i];
		return are_cores? a.length-b.length : b.length-a.length;
	};

	return items.sort(compare);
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
export function describeError(core, e)
{
	const stack = [];
	for(let c=core; c; c=c.parent) stack.push(c);

	const error = isThenable(e)? e : traceError(e, null, stack.find(c=>c.location)?.location);

	if(error.componentStack===undefined || isThenable(e)) {
		error.componentStack = stack;
		error.componentStackLog = stack.filter(x=>x.component).map(({component: { displayName }})=>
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

export const reactStack = error=>`\n${error.componentStackLog}`;

// A root can have a function for the errors that no component catches.
function giveToRoot(core, error, e)
{
	const onUncaughtError = optionsOf(core)?.onUncaughtError;
	if(!onUncaughtError || isThenable(e)) return false;

	onUncaughtError(e, { componentStack: reactStack(error) });
	return true;
}

// Gives the error to a component that can catch it. The others may be tried too, if it refuses.
// As in React, if there is no Suspense for a component that is loading, the page stays as it is until it is ready.
function renderAfter(promise, core)
{
	const render = ()=>{
		core.must_render = true;
		core.component.scheduleUpdate();
	};
	promise.then(render, render);
}

function catchError(core, error, e)
{
	for(; core; core = core.parent) {
		if(core.handleError(error, e)) return true;
	}
	return false;
}


// What the cores had before a render, to have it again if it fails. These are made for everything that is rendered, so they are not
// functions, that would also keep their surroundings.
export class SavedValue
{
	constructor(target, name, value)
	{
		this.target = target;
		this.name = name;
		this.value = value;
	}

	undo() { this.target[this.name] = this.value; }
}

const undo = function()
{
	const { core, ...values } = this;
	Object.assign(core, values);
};

class SavedElement
{
	constructor(core, is_updated, must_render, must_pass, outlet)
	{
		this.core = core;
		this.is_updated = is_updated;
		this.must_render = must_render;
		this.must_pass = must_pass;
		this.props = core.props;
		this.outlet = outlet;
	}
}

class SavedCore // it isn't made from the other one, as that is slower
{
	constructor(core, is_updated, must_render, must_pass, props, state, outlet)
	{
		this.core = core;
		this.is_updated = is_updated;
		this.must_render = must_render;
		this.must_pass = must_pass;
		this.props = props;
		this.outlet = outlet;
		this.element_props = core.element_props;
		this.is_refreshing = core.is_refreshing;
		this.rendered_entity = core.rendered_entity;
		this.state = state;
		this.element = core.element;
		this.rendered = core.rendered;
	}
}

SavedElement.prototype.undo = SavedCore.prototype.undo = undo;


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
	// These are used by all of them. They are declared, as adding them one by one to thousands of cores is slow. The
	// others are only added when they are needed, like context, portal and namespace, and the ones after the class.

	props;
	entity;
	element;
	parent;
	container;       // the one whose element contains it
	outlet;          // the cores of what is in it

	// See CorePicker.pick
	item_key;
	item_list;
	item_index;
	is_keyed;
	round;

	pass_id;         // See renderCores
	is_react;
	is_unmounted;

	constructor(props)
	{
		this.props = props || {};
	}

	// Adds a function that is called when the changes are made to the document. It receives the core and the value.
	change(func, value)
	{
		(pass ?? committing).changes.push(this, func, value);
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
		if(!pass || this.held_updates && this.outlet) return this.applyLater(next_props);

		if(this.has_new_state) {
			// its states have changed, but are the same again
			if(this.is_updated && !this.must_render && !this.is_crashed && !hasNewState(this)) this.is_updated = false;
			this.has_new_state = false;
		}

		// most of the items of a list are the same
		if(this.outlet && !this.is_updated && !this.must_render && !this.must_pass && !this.next_state && (is_same || this.isMemoized(next_props))) {
			this.element_props = element_props;
			return;
		}

		const undos = pass.undos.length, removals = pass.removals.length, changes = pass.changes.length, snapshots = pass.snapshots.length;

		const { is_updated, must_render, must_pass, is_recovering, props, state, outlet } = this;

		if(outlet) pass.undos.push(new SavedCore(this, is_updated, must_render, must_pass, props, state, outlet)); // otherwise it is a new one, and it is dropped

		if(is_updated) this.is_updated = false;
		if(must_render) this.must_render = false;
		if(must_pass) this.must_pass = false;
		if(is_recovering) this.is_recovering = false;
		this.element_props = element_props;

		const { next_state: state_patch } = this;
		if(this.next_props) this.next_props = undefined;
		if(state_patch) this.next_state = undefined;

		let next_state = state_patch? { ...this.state, ...state_patch } : this.state;

		try {

			if(this.outlet && !is_updated && !must_render) {
				if(is_same || this.isMemoized(next_props)) return must_pass && this.passOn();
			}

			const { entity, component } = this;

			// as in React, it is the same object if nothing is given again, but not in a class that has default ones. react-select looks at this.
			if(is_same) next_props = this.is_react && component.constructor.defaultProps? { ...props } : props;

			this.passContext();

			if(Lilact.debug) this.checkPropTypes(next_props);
			if(!is_same) next_props = withDefaults(next_props, entity.defaultProps || component.constructor.defaultProps);

			// React doesn't call the older methods if there is one of the newer ones
			const is_class = !this.hooks;
			const has_snapshot = component.getSnapshotBeforeUpdate;
			const has_older = is_class && !has_snapshot && !entity.getDerivedStateFromProps;

			if(has_older && outlet && !is_same && next_props!==props) {
				this.call('componentWillReceiveProps', next_props);

				if(this.next_state) { // it is a part of this render
					next_state = { ...next_state, ...this.next_state };
					this.next_state = undefined;
					this.is_updated = false;
				}
			}

			if(entity.contextType) this.setContext(readContext(entity.contextType, this));

			if(entity.getDerivedStateFromProps) {
				const derived_state = entity.getDerivedStateFromProps(next_props, next_state ?? {});
				if(derived_state) next_state = { ...next_state, ...derived_state };
			}

			if(component.shouldComponentUpdate && outlet && !must_render && !component.shouldComponentUpdate(next_props, next_state, this.context)) {
				this.props = next_props;
				this.keepState(next_state);
				return must_pass && this.passOn();
			}

			this.pass_id = pass.id;

			if(entity===ROOT_ENTITY && root_cores.get(this.element)!==this) this.change(takeElement);

			if(is_class && outlet && has_snapshot) {
				pass.snapshots.push(this, takeSnapshot, [props, state]);
			}
			else if(!has_older) {}
			else if(outlet) this.call('componentWillUpdate', next_props, next_state);
			else this.call('componentWillMount');

			this.props = next_props;
			this.keepState(next_state);

			const { watcher } = inspection;
			const seen = watcher && { previous: outlet && props, updated: is_updated, forced: must_render, reloaded: this.is_refreshing, time: performance.now() };

			this.outlet = this.renderChildren(next_props);
			if(this.is_crashed) this.is_crashed = false;
			if(this.is_refreshing) this.is_refreshing = false;
			if(this.hooks) this.rendered_entity = entity;

			if(seen) {
				seen.time = performance.now()-seen.time;
				watcher(this, seen);
			}

			if(this.scheduled_effects) {
				this.scheduled_effects.forEach(x=>x.add());
				this.scheduled_effects = undefined;
			}

			if(this.element && (this.outlet.length || this.portal)) this.arrangeLater();

			const has_method = outlet? component.componentDidUpdate : component.componentDidMount || this.element && next_props.autoFocus;
			if(has_method || this.ownRef() || this.applied_ref) this.addLifecycle(outlet && { props, state });
		}
		catch(e) {
			// if the fallback of a component crashes too, it is left to its parents
			if(!this.isStopped(e, undos, removals, changes, snapshots) && (is_recovering || !this.handleError(describeError(this, e), e))) throw e;
		}
	}

	// It isn't inside a render, or it is paused and its parent is rendered
	applyLater(next_props)
	{
		this.next_props = next_props;
		if(!pass) throwAll(renderCores([this]));
		else holdUpdate(this, is_reloading);
	}

	// Gives the legacy context of its parents to it
	passContext()
	{
		if(!has_legacy_contexts) return;

		const { parent } = this;
		if(parent && (parent.context || parent.component.getChildContext)) this.setContext({ ...parent.context, ...parent.component.getChildContext?.() });
	}

	setContext(context)
	{
		pass.undos.push(new SavedValue(this, 'context', this.context));
		this.context = context;
	}

	// Undoes a render that has failed. Returns true if it is because something is loading, and a Suspense waits for it.
	isStopped(e, ...lengths)
	{
		const error = describeError(this, e);

		// its effects should wait until it is rendered completely
		this.dropEffects();

		if(isThenable(e)) {
			// the component waits, but the others can go on
			if(!source?.wait(this, e) && !catchError(this, error, e)) throw e;

			// the memoized components in between should not stop it when it is ready
			let end = this;
			while(end && !end.entity?.catchesPromises) end = end.parent;
			markPath(this.parent, end);
			this.must_render = true;
			return true;
		}

		rollBack(...lengths);
		if(source) source.is_failed = true;
		this.is_crashed = true; // the same state can be set again to retry
		return false;
	}

	checkPropTypes(props)
	{
		const { propTypes, name, contextTypes } = this.entity;

		if(propTypes) PropTypes.checkPropTypes(propTypes, props, 'prop', name);
		if(contextTypes && this.context) PropTypes.checkPropTypes(contextTypes, this.context, 'context', name);
	}

	keepState(state)
	{
		if(state!==this.state) this.state = state;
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
		if(this.must_arrange || this.portal || isHidingUsed() || always_arranged.has(this.entity)) this.change(arrange);
	}

	// Calls one of the older methods of the class components.
	call(name, ...args)
	{
		(this.component[name] ?? this.component[`UNSAFE_${name}`])?.apply(this.component, args);
	}

	// Renders the component and what is in it, and returns the cores of its children.
	renderChildren(props)
	{
		const ref = this.is_react? undefined : props.ref ?? null; // it was the way to receive it without forwardRef
		let outlet;

		if(this.hooks!==undefined) {
			outlet = this.is_refreshing? this.renderWithNewCode(props, ref) : this.renderWithHooks(props, ref);
		}
		else {
			outlet = this.component.render();
		}

		this.rendered = outlet;
		return this.renderOutlet(outlet);
	}

	renderWithHooks(props, ref)
	{
		const outer = current_core;

		for(let i=0; i<25; i++) {
			this.hook_index = 0;
			this.must_repeat = false;
			current_core = this;

			let outlet;
			try {
				outlet = this.entity.call(this.component, props, ref);
			}
			finally {
				current_core = outer;
			}
			if(!this.must_repeat) {
				if(!this.outlet && this.hook_index) this.trimHooks();
				return outlet;
			}

			this.dropEffects();
		}
		throw new Error("Too many renders. The component changes its state every time that it is rendered.");
	}

	// The lists that grow keep some empty space, and the hooks are never more than in the first render.
	trimHooks()
	{
		this.hooks = this.hooks.slice();
		this.hook_kinds = this.hook_kinds.slice();
	}

	// Drops what is scheduled by a render that is not going to be used.
	dropEffects()
	{
		this.scheduled_effects?.forEach(x=>x.cancel());
		this.scheduled_effects = undefined;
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

	// Writes what is in an element, if it is only a text. Returns true if it is.
	renderOnlyText(outlet)
	{
		const next = this.outlet?.length? undefined : textOf(outlet);

		if(this.text!==next) {
			pass.undos.push(new SavedValue(this, 'text', this.text));
			this.text = next;

			if(next===undefined) pass.removals.push(this, writeText, '');
			else if(!source?.hasText(this, next)) this.change(writeText, next);
		}
		return next!==undefined;
	}

	renderOutlet(outlet)
	{
		const part = this.server_part ?? (source && !this.outlet && this.entity?.catchesPromises? source.partOf(this) : undefined);
		if(part) return part.draw(this, outlet);

		if(this.portal) this.element = this.portal;
		if(typeof(this.entity)==='string' && this.entity!==ROOT_ENTITY && this.renderOnlyText(outlet)) return NOTHING;

		const cores = this.outlet ?? NOTHING;
		const picker = takePicker(this, cores);
		outlet = withoutFragment(outlet);

		// in React, a single child is the same as the first one
		this.renderItem(picker, outlet, '', Array.isArray(outlet)? -1 : 0);

		const next = picker.end();
		if(next===cores) return cores;

		for(const core of cores) if(core.round!==picker.round) pass.removals.push(this, dropCore, core);
		(this.element? this : this.container).must_arrange = true;

		return next;
	}

	// Renders what is in the component. The picker finds the cores that it already has. The place of an item is its index in a list, and the place of that list. As in react,
	// the empty ones have a place too. The index is -1 for what is returned by the component itself.
	renderItem(picker, item, list, index)
	{
		if(item===undefined || item===null || typeof(item)==='boolean') return;

		if(item.entity && CORE in item) { // the data of someone else can have an entity, but not a symbol
			const core = pickCore(picker, item, list, index);
			core.container = this.element? this : this.container;

			const is_same = isUnchanged(core, item);
			if(!is_same || core.must_pass || core.is_updated || core.must_render) core.apply(propsOf(item, core), is_same, item.props);
		}
		else if(typeof(item)==='function') {
			this.renderItem(picker, this.childFunctionHandler(item), list, index);
		}
		else if(typeof(item)!=='object') this.renderText(picker, item, list, index);
		else if(item[Symbol.iterator]) {
			const items = Array.isArray(item)? item : [...item];
			const place = placeIn(list, index);

			for(let i=0; i<items.length; i++) this.renderItem(picker, items[i], place, i);
		}
		else if(isThenable(item)) this.renderItem(picker, use(item), list, index);
		else {
			const element = Lilact.foreign.adopt?.(item);
			if(element?.entity) this.renderItem(picker, element, list, index);
			else throw new Error(`Only elements, texts and lists of them can be drawn, but this is ${describe(item)}.`);
		}
	}

	renderText(picker, text, list, index)
	{
		const core = picker.pick('::text', false, list, index, undefined, is_reloading, makeText, text);

		if(!core.element) {
			const container = this.element? this : this.container;
			core.element = source?.takeText(core, container.element, text) ?? documentOf(container).createTextNode(text);
		}
		else if(core[TEXT]!==text) {
			pass.undos.push(new SavedValue(core, TEXT, core[TEXT]));
			core[TEXT] = text;
			pass.changes.push(core, writeNode, text);
		}
	}

	// Returns true if the component catches the error of its children.
	handleError(error, e)
	{
		const { component, entity } = this;
		if( this.is_unmounted || !component.componentDidCatch && !entity?.getDerivedStateFromError ) return false;
		if(source?.giveUp?.(this, e)) return true;

		// something in it is still loading. it is not an error.
		if(isThenable(e) && !entity.catchesPromises) return false;

		const { is_updated } = this;
		const { componentStackLog } = error;
		const stack = reactStack(error), componentStack = this.is_react? stack : error.componentStack;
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

		if(!isThenable(e)) optionsOf(this)?.onCaughtError?.(e, { componentStack: stack, errorBoundary: component });
		component.componentDidCatch?.(error, this.is_react? { componentStack } : { componentStack, componentStackLog });
		this.is_recovering = this.is_updated;
		this.is_updated ||= is_updated;

		return true;
	}

	// A root clears its element when it has something to put in it, if that isn't drawn by the server.
	takeElement()
	{
		root_cores.get(this.element)?.cleanup();
		root_cores.set(this.element, this);
		mounted_roots.add(this);
		if(!this.is_claimed) this.element.innerHTML = '';
	}

	// Removes the component and everything in it. If something in it returns a promise, it waits for that too.
	// is_passive_later: as in React, its passive effects are cleaned up together with the other ones.
	cleanup(is_passive_later = false)
	{
		if(this.is_unmounted) return;

		const work = { promises: [], errors: [], passive_effects: [] };

		this.unmount(false, work);

		if(!is_passive_later) for(const h of work.passive_effects) attempt(work, ()=>h.cleanup?.());
		else if(work.passive_effects.length) {
			passive_removals.push({
				core: this,
				cleanup: ()=>{ for(const h of work.passive_effects) if(h.cleanup) attemptEffect(this, h.cleanup); },
				run() {}
			});
			scheduleEffects();
		}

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
		if(this.entity===ROOT_ENTITY) {
			mounted_roots.delete(this);
			if(rootOf(this.element)===this) root_cores.delete(this.element); // what was in it can be forgotten sooner
			inspection.watcher?.();
		}

		if(!is_inside) this.server_part?.remove();
		this.providers?.forEach(x=>x.consumers.delete(this));

		if(this.applied_ref) attempt(work, dropRef, this);
		this.stop(work);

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
			for(const c of children) if(c?.cleanup) attempt(work, callCleanup, c);
		}
		else if(children?.cleanup) attempt(work, callCleanup, children);

		if(is_removed && (!is_inside || this.is_hoisted)) removeElement(this.element);
	}

	// Calls what the component has left to be called in the end.
	stop(work)
	{
		const { component, hooks, hook_kinds } = this;
		if(component.componentWillUnmount && !this.is_off) attempt(work, ()=>component.componentWillUnmount());

		if(hooks) for(let i=0; i<hooks.length; i++) {
			if(typeof(hooks[i].cleanup)!=='function') continue;
			if(hook_kinds[i]==='Effect') work.passive_effects.push(hooks[i]);
			else attempt(work, callCleanup, hooks[i]);
		}
	}

	// The ref of a function component is one of its props, as in React 19. The one of a class receives its instance.
	ownRef()
	{
		if(!this.hooks) return this.is_react? this.given_ref : this.props.ref;
	}

	attachRef()
	{
		const ref = this.ownRef();
		if(ref || this.applied_ref) this.updateRef(ref);
	}

	updateRef(ref)
	{
		const value = this.element || this.component;
		const { applied_ref } = this;

		if(ref!==applied_ref) {
			this.applied_ref = ref;

			if(typeof(applied_ref)==='function') {
				if(this.ref_cleanup) this.ref_cleanup();
				else applied_ref(null);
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

	updateElementProps(patch)
	{
		// note: string.slice(0,undefined) returns the complete string. that's why
		// the slices are correct even if maxLength is not set.

		const element = this.element;
		const previous = this.applied_props;

		// before the value and the others, as they depend on it
		if(this.entity==="input") {
			if(patch.type && patch.type!==element.type) element.type = patch.type;

			// React removes these also if a library has written them
			if(this.is_react && previous) for(const x of ["type", "name"]) if(!isGiven(patch[x])) element.removeAttribute(x);
		}

		const { defaultIsEqual } = Lilact;

		for(const a in previous) {
			if(!(a in patch)) this.updateElementProp(a, lowerCase(a), undefined, previous[a]);
		}
		for(const a in patch) {
			const value = patch[a], previous_value = previous?.[a];
			if(!defaultIsEqual(value, previous_value)) this.updateElementProp(a, lowerCase(a), value, previous_value);
		}

		if(this.entity==="input" || this.entity==="textarea") this.writeField(patch, previous);

		if(this.entity==='form') this.listenToSubmit();

		this.updateElementClass(patch);

		this.applied_props = patch;
	}

	listenToSubmit()
	{
		this.element.onsubmit ??= event=>{
			const { submitter } = event;
			const own = submitter?.[COMPONENT]?.[CORE].applied_props?.formAction ?? submitter?.getAttribute('formaction');
			const action = own ?? this.applied_props.action;
			if(typeof(action)==='function') callAfterSubmit(event, ()=>this.submit(event, action, own? undefined : submitter)); // as in React
		};
	}

	// Writes the value of a field, after its other attributes. As in React, what is written the last is also its default value, that
	// is what the field shows after its form is reset.
	writeField({ value, defaultValue, checked, defaultChecked, maxLength }, previous)
	{
		const { element } = this;
		const given = value ?? defaultValue;
		const is_new = !previous;

		// It may be changed before the page is taken over. Then that stays, and is told to the component.
		if(is_new && this.is_claimed && isTouched(element)) return isGiven(value ?? checked) && tellChange(element);

		// a new textarea has its caret at the beginning, as in React
		if(is_new && this.entity==="textarea" && given && !this.is_claimed) element.value = element.defaultValue = String(given).slice(0, maxLength);
		this.writeValue({ value: is_new? given : value, maxLength });

		if(isGiven(given)) {
			const is_same = element.type==='number' && isGiven(value) && Number(element.value)===Number(value); // see writeValue
			const text = is_same && element.value? element.value : String(given).slice(0, maxLength);
			if(is_new && !this.is_claimed || element.defaultValue!==text) element.defaultValue = text;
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

		if(this.is_claimed && !this.has_default && isTouched(this.element)) {
			if(!is_default) tellChange(this.element);
		}
		else if(!is_default || isGiven(defaultValue) && !this.has_default) selectOptions(this.element, value ?? defaultValue, is_default);
		this.has_default = true;
	}

	// After the user changes a field, it shows what is given to it again. So it only changes if the component accepts it.
	restoreField()
	{
		const { element, entity, applied_props = {} } = this;
		const { value } = applied_props;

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

	// Gives the data of a form to the function in its action, and resets the form after that.
	async submit(event, action, submitter)
	{
		event.preventDefault();

		const { target } = event;
		const data = new FormData(target, submitter);

		try {
			const result = runTransition(()=>action(data));

			if(isThenable(result)) {
				this.setFormStatus({ pending: true, data, method: target.method, action });
				try { await result; }
				finally { this.setFormStatus(undefined); }
			}
			target.reset();
		}
		catch(e) {
			if(!catchLateError(this, e)) throw e;
		}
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
		else if(a in element && globalThis.HTMLElement && element instanceof HTMLElement && !(a in HTMLElement.prototype)) element[a] = value;
		else return false;

		return true;
	}

	updateElementProp(a, al, value, previous)
	{
		if(special_attributes.has(al)) return;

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
			const current = this.listenerOf(al); // also see watchPortals in react.js

			if(typeof(value)==='function') {
				const listener = event==='onchange'? changeListener(value) : value;

				if(current) current.replace(listener);
				else {
					const types = event==='onchange'? change_events : this.is_react && event==='onselect'? [] /* see watchSelection in react.js */ : event_types[bubbling || event] ??= [(bubbling || event).slice(2)];
					this.listeners = new ElementListener(element, al, types, event!==al, listener, this.listeners);
				}
			}
			else if(current) {
				current.removeFrom(element);
				this.removeListener(current);
			}
		}
		else if(this.entity.includes('-') && this.updateCustomProp(a, al, value)) {}
		else if(a==='dangerouslySetInnerHTML') {
			if(value?.__html!==previous?.__html && (previous || !this.is_claimed)) element.innerHTML = value?.__html ?? '';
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
				this.updateElementStyle(value, previous && typeof(previous)==='object'? previous : {});
			}
		}
		else if(boolean_html_attributes_set.has(a) && a in element) { // not lower cased(al), as it is set as a js property
			const v = toBool(value);

			// what the user has checked before the page is taken over is for writeField
			if(v!==element[a] && !(a==='checked' && this.is_claimed && !previous)) element[a] = v;
		}
		else if(a==='autoFocus') { // not lower cased(al), as it is set as a js property
			if(!this.is_react) element['autofocus'] = toBool(value); // see callDidMount
		}
		else if(al!=='value' || ['input', 'textarea', 'select'].indexOf(this.entity)===-1) {
			if(al.startsWith('on') && !this.entity.includes('-')) return; // as in React, the code of an event can't be a text
			const name = attribute_names[a] ?? a;

			const is_flag = typeof(value)==='boolean' && !a.startsWith('data-') && !a.startsWith('aria-') && !true_or_false_attributes.has(al);

			if(is_flag && value && (empty_attributes.has(al) || this.is_react && this.entity.includes('-'))) {
				element.setAttribute(name, '');
			}
			else if(is_empty || is_flag && (!value || this.is_react || boolean_html_attributes_set.has(a))) { // React only writes the ones that it knows
				element.removeAttribute(name);
			}
			else if(!this.is_claimed || element.getAttribute(name)!==String(value)) { // writing the same address loads a frame again
				if(name.startsWith('xlink:')) element.setAttributeNS(XLINK_NS, name, value);
				else element.setAttribute(name, value);
			}
		}
	}

	// The listeners are a chain, as most of the elements have none or only one.
	listenerOf(name)
	{
		let listener = this.listeners;
		while(listener && listener.name!==name) listener = listener.next;
		return listener;
	}

	removeListener(listener)
	{
		if(this.listeners===listener) this.listeners = listener.next;
		else {
			let previous = this.listeners;
			while(previous.next!==listener) previous = previous.next;
			previous.next = listener.next;
		}
	}

	updateElementStyle(patch, previous)
	{
		const { style } = this.element;

		for(const x in previous) if(!(x in patch)) writeStyle(style, x, '');
		for(const x in patch) if(!(x in previous) || !Object.is(patch[x], previous[x])) writeStyle(style, x, patch[x] ?? '');
	}

	updateElementClass(patch=this.props)
	{
		const added = addedClasses(this.parent);
		const own = ownClass(patch);
		const text = added? [...new Set(`${own ?? ''} ${added}`.trim().split(/\s+/))].join(' ') : own;
		if(text===this.applied_class) return;
		this.applied_class = text;

		if(text===undefined) this.element.removeAttribute('class');
		else this.element.setAttribute('class', text);
	}

	appendElement(core)
	{
		if(core.portal) return;

		if(core.is_hoisted) {
			if(core.element.parentNode) return;

			const { head } = document;
			head.insertBefore(core.element, core.entity==='title'? head.querySelector('title') : null); // the first title is the one that is shown
			return;
		}

		const parentNode = core.placed_in? core.element.parentNode : null; // asking the document takes longer
		const is_new = parentNode===null;
		if(!is_new && parentNode!==this.element && core.placed_in===this.element) return; // a library has put it into an element of its own
		core.placed_in = this.element;

		if(core.element!==next_node) {
			this.findNext(core.element);

			// It isn't the next one, so some of them should be moved. The most possible ones are left in their places.
			if(!is_new && !unmoved && core.element!==next_node) {
				unmoved = this.findUnmoved();
				this.findNext(core.element);
			}
		}

		if(core.element===next_node) next_node = core.element.nextSibling;
		else if(is_new) this.element.insertBefore(core.element, next_node);
		else moveElement(this.element, core.element, next_node);

		if(isHidingUsed()) updateVisibility(core);
	}

	// The componentDidMount or componentDidUpdate of the component, and its ref. They run in one order with the layout effects.
	addLifecycle(previous)
	{
		const effects = Lilact.layout_effects;
		const item = {
			core: this,
			cleanup() {},
			run: ()=>{
				if(this.is_unmounted) return;
				if(this.is_off = isOff(this, "layout")) return; // see effects.jsx

				attemptEffect(this, ()=>{
					if(!previous) return this.didMount();

					const { last_snapshot } = this;
					this.last_snapshot = undefined;
					this.component.componentDidUpdate?.(previous.props, previous.state, last_snapshot);
				});
				attemptEffect(this, ()=>this.attachRef());
			}
		};
		effects.add(item);
		onRollBack(()=>effects.delete(item));
		scheduleEffects();
	}

	didMount()
	{
		if(this.element && this.props?.autoFocus && !this.is_claimed) this.element.focus();
		this.component.componentDidMount?.();
	}

	arrangeOutlet()
	{
		next_node = this.element.firstChild;
		this.arrangeCores(this.outlet);
		next_node = own_nodes = unmoved = null;
	}

	// Passes the nodes that are not a place for the element. They are the ones that are going to be moved, and the ones that are not
	// drawn by it: they can be added by a library or by a portal, and stay where they are. As in React, the new ones are put after them.
	findNext(element)
	{
		while(next_node && next_node!==element && !(unmoved? unmoved.has(next_node) : this.isOwn(next_node))) next_node = next_node.nextSibling;
	}

	isOwn(node)
	{
		if(node.nodeType!==Node.TEXT_NODE) return node[COMPONENT]?.[CORE].container===this;
		return (own_nodes ??= new Set(nodesOf(this.outlet))).has(node);
	}

	// From the next node on, the ones that already are in the right order, and are not moved.
	findUnmoved()
	{
		const places = new Map;
		for(let node = next_node, i = 0; node; node = node.nextSibling) places.set(node, i++);

		const nodes = nodesOf(this.outlet).filter(x=>places.has(x));
		return new Set(longestIncreasing(nodes.map(x=>places.get(x))).map(i=>nodes[i]));
	}

	arrangeCores(cores)
	{
		for(const core of cores) {
			if(core.element) {
				core.container = this;
				this.appendElement(core);
			}
			else if(core.outlet) this.arrangeCores(core.outlet);
		}
	}

	// note: override this to tailor function children like <Transition>{(state)=>{...}}</Transition>
	childFunctionHandler(func) {
		return func(this.state);
	}

}

// Most of the cores don't need these, so they are in all of them only when they are changed.
Object.assign(ComponentCore.prototype, {
	state: undefined,
	is_updated: false,    // its own state is changed
	has_new_state: false, // the same, but by a hook that may be set back to what it was. See hasNewState.
	must_render: false,   // its code or the state of a component in it is changed, so it can't refuse to render
	must_pass: false,     // the same, but only what is in it should be rendered. See markPath.
	must_arrange: false,  // something in its element is added, removed or moved
	is_recovering: false, // it is rendering what replaces its crashed children
	is_refreshing: false, // its code is replaced
	is_crashed: false,
	is_hoisted: false,    // its element is in the head of the page
	is_claimed: false,    // its element is made by the server. See hydrate.jsx.
	server_part: undefined, // what the server has drawn in it, until it is taken over
	text: undefined       // if there is only a text in its element. See textOf.
});

/** The core of a component, or of a root. */
export class OwnCore extends ComponentCore
{
	// All of them that a usual component needs are declared, as the ones that are added later are slower, and need more memory.
	component;
	rendered;        // what the cores in its outlet are made from
	element_props;   // what is given to it in its last element, without the defaults
	state;
	next_state;
	is_updated = false;
	must_render = false;
	must_pass = false;
	has_new_state = false;
	hooks;           // and these are only for the function components
	hook_kinds;
	hook_index;
	must_repeat;
	rendered_entity;
	scheduled_effects;

	constructor(component, props)
	{
		super(props);
		this.component = component;
	}
}

/** The core of an element of the page. As there are many of them, they have less fields than the ones of the components. */
export class ElementCore extends ComponentCore
{
	applied_props;   // what is written in the element
	applied_class;
	listeners;       // the first one, see listenerOf
	must_arrange;
	placed_in;       // the element that it was put into
	text;

	// It is its own component in the page, see COMPONENT. The others receive one that is only made when it is needed.
	get [CORE]() { return this; }
	get component() { return this.own_component ?? new HTMLComponent(this.entity, this.props, this); }

	// the scripts are on, as this is one of them
	get rendered() { return this.entity==='noscript' && !Lilact.foreign.is_text? undefined : this.props.children; }

	// Without this, the element and its core keep each other until the browser looks through the whole memory
	stop() { if(this.element) this.element[COMPONENT] = undefined; }
	handleError() { return false; }

	// The same as the one of the components, without what they don't have
	apply(next_props = this.next_props ?? this.props, is_same = false)
	{
		const { outlet, is_updated, must_render, must_pass } = this;

		if(!pass || this.held_updates && outlet) return this.applyLater(next_props);

		const is_rendered = !(is_same && outlet && !is_updated && !must_render);
		if(!is_rendered && !must_pass) return;

		const undos = pass.undos.length, removals = pass.removals.length, changes = pass.changes.length, snapshots = pass.snapshots.length;

		if(outlet) {
			pass.undos.push(new SavedElement(this, is_updated, must_render, must_pass, outlet));
			if(is_updated) this.is_updated = false;
			if(must_render) this.must_render = false;
			if(must_pass) this.must_pass = false;
			if(this.next_props) this.next_props = undefined;
		}

		try {
			if(!is_rendered) return this.passOn();
			if(is_same) next_props = this.props;

			this.passContext();
			this.pass_id = pass.id;

			checkInnerHTML(next_props);
			if(!this.element) this.createElement(next_props);

			// the object may be changed by its owner later. the components get the same object.
			const { style } = next_props;
			if(style && typeof(style)==='object' && !style[CLONED_STYLE]) next_props.style = { ...style, [CLONED_STYLE]: true };

			this.change(updateProps, next_props);
			this.props = next_props;
			this.outlet = this.renderOutlet(this.rendered);
			source?.endElement(this);

			if(this.is_crashed) this.is_crashed = false;
			if(this.outlet.length) this.arrangeLater();
			if(this.ownRef() || this.applied_ref || !outlet && next_props.autoFocus) this.addLifecycle(outlet && {});
		}
		catch(e) {
			if(!this.isStopped(e, undos, removals, changes, snapshots)) throw e;
		}
	}

	ownRef()
	{
		return this.is_react? this.given_ref : this.props.ref;
	}

	createElement(props)
	{
		const { entity, container } = this;
		const namespace = namespaceIn(container) ?? namespaces[entity];
		const document = documentOf(container);

		if(!namespace && isHoisted(entity, props)) this.is_hoisted = true;

		this.element = source?.takeElement(this, props) ?? (namespace? document.createElementNS(namespace, entity)
			: entity==='script' && this.is_react && !(props.async && props.src)? createIdleScript(document)
			: document.createElement(entity));
		if(namespace && entity!=='foreignObject') this.namespace = namespace; // of what is in it
		this.element[COMPONENT] = this;
	}
}


// A script that doesn't run when it is added to the page. React makes them like this.
function createIdleScript(document)
{
	const parent = document.createElement('div');
	parent.innerHTML = '<script><\/script>';
	return parent.firstChild;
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
	if(typeof(core.entity)!=='function' || core.element_props!==element.props || !core.outlet || is_reloading) return false;

	// what these give to it isn't in the element
	const { parent } = core;
	return !has_legacy_contexts || !parent.component?.context && !parent.component?.getChildContext;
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

// Whether the user has changed a field that is drawn by the server
function isTouched({ localName, type, value, defaultValue, checked, defaultChecked, multiple, options })
{
	if(localName==='select') {
		const defaults = [...options].filter(x=>x.defaultSelected);
		const first = defaults.length || multiple? defaults : [...options].filter(x=>!x.disabled).slice(0, 1); // the browser chooses it
		return [...options].some(x=>x.selected!==first.includes(x));
	}
	if(type==='checkbox' || type==='radio') return checked!==defaultChecked;
	return value!==defaultValue && !(defaultValue==='' && ['color', 'range'].includes(type)); // these always have a value
}

function tellChange(element)
{
	const { value, checked, options } = element;
	const selected = options && Array.from(options, x=>x.selected);

	NATIVE_TIMERS.setTimeout(()=>{
		// when another one is told before it, this one may be written again
		if(selected) selected.forEach((x, i)=>{ if(options[i]) options[i].selected = x; });
		else {
			if(element.checked!==checked) element.checked = checked;
			if(element.value!==value) element.value = value;
		}
		for(const x of ['input', 'change']) element.dispatchEvent(new Event(x, { bubbles: true }));
	}, 0);
}

const lower_cases = new Map; // the names of the attributes are only a few

function lowerCase(name)
{
	let result = lower_cases.get(name);
	if(result===undefined) lower_cases.set(name, result = name.toLowerCase());
	return result;
}

let are_classes_added = false;

/** What CSSTransition adds to the outermost elements in it. */
export function addClasses(core, classes)
{
	core[CHILD_CLASS_ADDENDUM] = classes;
	are_classes_added = true;
}

// There may be other components in between.
function addedClasses(core)
{
	if(!are_classes_added) return '';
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

function withDefaults(props, defaults)
{
	if(!defaults) return props;
	props = { ...props };
	for(const x in defaults) if(props[x]===undefined) props[x] = defaults[x];
	return props;
}

// What is done to the document after a render. See ComponentCore.change.

// A portal may be in another document, like the one of a frame. Some libraries also give it a document of their own, that only has
// the methods that React uses.
export const documentOf = container=>container.element.ownerDocument ?? document;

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

// As in React, a Fragment that is around everything is the same as what is in it, if it has no key.
const withoutFragment = outlet=>outlet?.entity===Fragment && outlet.key===null? outlet.props.children : outlet;

const NOTHING = [];

/** The components that have no hooks share this. See useHook. */
export const NO_HOOKS = [];

// The place of a list in another one. Usually it isn't in a third one, and these are made only once, as comparing the same text is faster.
const places = [];

function placeIn(list, index)
{
	if(index===-1) return '';
	return list===''? places[index] ??= `.${index}` : `${list}.${index}`;
}

// If there is only a text in an element, it is written in the element itself. So there is no core for it.
function textOf(outlet)
{
	if(Array.isArray(outlet)) {
		if(outlet.length!==1) return;
		outlet = outlet[0];
	}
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
export const writeNode = (core, text)=>{ core.element.data = text; };
const takeElement = core=>core.takeElement();
const takeSnapshot = (core, [props, state])=>{ core.last_snapshot = core.component.getSnapshotBeforeUpdate(props, state); };
const dropRef = core=>core.updateRef(null);
const callCleanup = x=>x.cleanup();

// The nodes that the cores have in their container
function nodesOf(cores, nodes = [])
{
	for(const { element, outlet } of cores) {
		if(element) nodes.push(element);
		else if(outlet) nodesOf(outlet, nodes);
	}
	return nodes;
}

// The indexes of the longest part of a list whose numbers only grow
function longestIncreasing(list)
{
	const ends = [];     // the index of the smallest number that ends a part of each length
	const previous = [];

	list.forEach((x, i)=>{
		let from = 0, to = ends.length;
		while(from<to) {
			const middle = (from+to) >> 1;
			if(list[ends[middle]]<x) from = middle+1; else to = middle;
		}
		previous[i] = ends[from-1];
		ends[from] = i;
	});

	const result = [];
	for(let i = ends.at(-1); i!==undefined; i = previous[i]) result.push(i);
	return result;
}

const always_arranged = new Set([ROOT_ENTITY, 'select', 'optgroup']); // the options are selected then

const arrange = core=>{
	core.must_arrange = false;
	core.arrangeOutlet();

	if(core.entity==='select') core.writeSelect();
	else if(core.entity==='optgroup' && core.container.entity==='select' && isGiven(core.container.applied_props?.value)) core.container.writeSelect();
};

const dropCore = (parent, core)=>{
	if(core instanceof ComponentCore) core.cleanup(true);
	else if(core.element) removeElement(core.element);
};

// A crash should not leave the rest of a component in the page
function attempt({ promises, errors }, func, value)
{
	try {
		const result = func(value);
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
	element.parentNode?.removeChild(element);
	is_moving = false;
}

// The browser takes the focus from what is moved, so it is given back.
function moveElement(parent, element, next)
{
	const focused = document.activeElement;

	if(!element.contains?.(focused)) return parent.insertBefore(element, next);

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
	if([children].flat(Infinity).some(x=>isGiven(x) && typeof(x)!=="boolean")) {
		throw new Error('dangerouslySetInnerHTML can not be used on an element that has children.');
	}
}

// The texts have only what the cache and the document need
class TextCore
{
	element;
	placed_in;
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

const makeText = text=>new TextCore(text);

const makeCore = (element, parent)=>element instanceof ComponentCore? element : constructFunc(element, parent);

function pickCore(picker, element, list, index)
{
	const { entity, key } = element;
	const is_keyed = key!==undefined && key!==null;

	// without a key, it is matched by its type. See generateComponentKey.
	const own_key = is_keyed? key : (element.$$typeof? undefined : element.props?.key) ?? (typeof(entity)==='string'? entity : getHotEntityToken(entity));

	const core = picker.pick(own_key, is_keyed, list, index, entity, is_reloading, makeCore, element);

	// The element may have moved to another line after a reload. If the first one had no place in a file, the others have none either.
	if(!core.outlet || core.location) core.location = element.props?.[LOCATION] ?? core.location;

	core.is_react = Boolean(element.$$typeof);
	if(typeof(entity)==='object' && entity[MEMOIZED]) core[MEMOIZED] = entity;

	return core;
}

function describe(value)
{
	if(value.$$typeof) return `an element of the type ${String(value.type)}. Its component may not be exported, or be imported by a wrong name`;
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
		const core = new ElementCore(props);
		core.entity = entity;
		core.parent = parent;
		return core;
	}
	if (isClass(entity)) {
		const given = [withDefaults(propsOf(element, { entity }), entity.defaultProps), entity.contextType && findContext(entity.contextType, parent)];
		comp = new entity(...given);
		if (!comp[CORE]) Lilact.foreign.adoptComponent?.(comp, ...given);

		if (comp.getChildContext) has_legacy_contexts = true;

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
		comp[CORE].hooks = comp[CORE].hook_kinds = NO_HOOKS;
	}
	else {
		throw new Error(`Only elements, texts and lists of them can be drawn, but this is ${describe(element)}.`);
	}

	const core = comp[CORE];
	core.entity = entity;
	core.parent = parent;
	if (memoized) core[MEMOIZED] = memoized;


	return core;
}
// It is shorter than a list of texts
const wordsOf = text=>text.trim().split(/\s+/);

/** @ignore */
export const special_attributes = new Set(wordsOf(`
	classname ref lilact_jsx_loc children key defaultvalue defaultchecked suppresshydrationwarning
	suppresscontenteditablewarning
`));

/** @ignore */
export const events_set = new Set([...target_events, ...wordsOf(`
	afterprint beforeprint beforeunload hashchange message offline online pagehide pageshow popstate storage unload blur
	change contextmenu focus input reset search select submit keydown keypress keyup click dblclick mousedown mousemove
	mouseout mouseover mouseup mousewheel wheel drag dragend dragenter dragleave dragover dragstart drop scroll copy cut
	paste cuechange pointerdown pointerup pointermove pointercancel pointerover pointerout pointerenter pointerleave
	gotpointercapture lostpointercapture mouseenter mouseleave auxclick touchstart touchmove touchend touchcancel
	animationstart animationiteration animationend animationcancel transitionrun transitionstart transitionend
	transitioncancel beforeinput compositionstart compositionupdate compositionend focusin focusout scrollend formdata
`)].map(x=>`on${x}`));

/** @ignore The names of React that are different from the ones of the browser, and the ones that listen in the capture phase. */
export const capture_events_set = { ondoubleclickcapture: "ondblclick" };
for (const x of events_set) {
	capture_events_set[x+"capture"] = x;
}

/** @ignore */
export const length_css_attributes_set = new Set(wordsOf(`
	width height minWidth minHeight maxWidth maxHeight top right bottom left margin marginTop marginRight marginBottom
	marginLeft padding paddingTop paddingRight paddingBottom paddingLeft borderWidth borderTopWidth borderRightWidth
	borderBottomWidth borderLeftWidth outlineWidth fontSize letterSpacing wordSpacing textIndent borderRadius
	borderTopLeftRadius borderTopRightRadius borderBottomLeftRadius borderBottomRightRadius columnGap rowGap gap
`));

// As in React, a number is in pixels, except in these
const unitless_css_attributes = { ...unitless, gridArea: 1, lineClamp: 1 };

function ownClass(props)
{
	const given = props?.className ?? props?.class;
	return isGiven(given) && typeof(given)!=='boolean'? String(given) : undefined;
}

function writeStyle(style, name, value)
{
	if(name.startsWith('--')) style.setProperty(name, value);
	else style[name] = isLength(name, value)? value+'px' : value;
}

// In the more common ones, a text that is a number is in pixels too.
function isLength(name, value)
{
	if(value==='' || !isFinite(value)) return false;
	if(length_css_attributes_set.has(name)) return true;
	return typeof(value)==='number' && !(name.replace(/^(Webkit|Moz|ms)(.)/, (_, prefix, x)=>x.toLowerCase()) in unitless_css_attributes);
}

/** @ignore */
export const boolean_html_attributes_set = new
	Set(["disabled", "readOnly", "required", "checked", "multiple", "selected",
			 "hidden","open","loop","muted","controls","playsInline"]);

// These have a meaning when they are "false", so it is written.
const true_or_false_attributes = new Set(wordsOf("contenteditable draggable spellcheck autoreverse externalresourcesrequired focusable preservealpha"));

// These are written without a value when they are true. For example, <a download="true"> would name the file "true".
const empty_attributes = new Set(wordsOf(`
	allowfullscreen async autoplay capture default defer disablepictureinpicture disableremoteplayback download
	formnovalidate inert itemscope nomodule novalidate reversed disabled readonly required hidden open loop controls
	playsinline
`)); // the ones from "disabled" on are for the elements that don't have such a property

// The names that are not only different in case. The names of svg are case sensitive, and the ones that have
// a dash are written in camel case in JSX.
const attribute_names = { htmlFor: "for", tabIndex: "tabindex", crossOrigin: "crossorigin" };

for (const name of wordsOf(`
	accept-charset http-equiv xlink:href xlink:title xml:lang xml:space xmlns:xlink accent-height alignment-baseline
	arabic-form baseline-shift cap-height clip-path clip-rule color-interpolation color-interpolation-filters color-profile
	color-rendering dominant-baseline enable-background fill-opacity fill-rule flood-color flood-opacity font-family
	font-size font-size-adjust font-stretch font-style font-variant font-weight glyph-name glyph-orientation-horizontal
	glyph-orientation-vertical horiz-adv-x horiz-origin-x image-rendering letter-spacing lighting-color marker-end
	marker-mid marker-start overline-position overline-thickness paint-order panose-1 pointer-events rendering-intent
	shape-rendering stop-color stop-opacity strikethrough-position strikethrough-thickness stroke-dasharray
	stroke-dashoffset stroke-linecap stroke-linejoin stroke-miterlimit stroke-opacity stroke-width text-anchor
	text-decoration text-rendering transform-origin underline-position underline-thickness unicode-bidi unicode-range
	units-per-em v-alphabetic v-hanging v-ideographic v-mathematical vector-effect vert-adv-y vert-origin-x vert-origin-y
	word-spacing writing-mode x-height
`)) {
	attribute_names[name.replace(/[-:](.)/g, (_, x) => x.toUpperCase())] = name;
}
