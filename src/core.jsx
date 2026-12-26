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
import { isSameProps, toBool, isClass, isThenable, isKeyed, keyOf } from "./misc.jsx";
import { findContext, readContext, runTransition, HOOKS_CHANGED } from "./hooks.jsx";
import { traceError } from "./errors.jsx";
import { changeListener } from "./events.jsx";

import { Component, HTMLComponent, RootComponent } from './components.jsx';
import { PropTypes } from './proptypes.jsx';

const SVG_NS = "http://www.w3.org/2000/svg";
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
let is_removing = false;
let is_hiding_used = false; // the pages that don't hide anything don't look for it

const beginPass = ()=> ({ 
	undos: [],          // functions that restore the cores
	snapshots: [],      // the calls that should be made before the changes
	removals: [],       // changes of the document that should be made before the others
	changes: [],        // the other ones, and the calls that should be made after them
	rendered: new Set   // the cores that are rendered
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
		for(const [core, change] of list) { // the changes may add new ones to the list
			try {
				change();
			}
			catch(e) {
				if(!catchLateError(core, e)) errors.push(e);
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
	const rendered = new Set;
	const outer_pass = pass;

	for(const core of [...cores].sort((a,b)=>depthOf(a)-depthOf(b))) {
		if(core.is_unmounted || rendered.has(core) || holdUpdate(core, is_reload)) continue;

		const current = pass = beginPass();
		is_reloading = is_reload;

		try {
			core.apply();
			pass = null;
			errors.push(...commitPass(current));
			for(const x of current.rendered) rendered.add(x);
		}
		catch(e) {
			errors.push(e);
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
	return catchError(core.parent, describeError(core, e), e);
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
	/* 

	// these are commented so they are not allocated by default. i just wanted to keep a list.

	entity = undefined

	ref = undefined;

	context = undefined;
	state = undefined;

	container = null;
	outlet = null;

	depo = new ComponentCache;

	element = undefined;
	mount_state

	next_node
	loader_args

	is_svg

	*/

	component;
	props;

	constructor(comp, props)
	{
		this.component = comp;
		this.props = props || {};
	}

	// Adds a function that is called when the changes are made to the document.
	change(func)
	{
		(pass ?? committing).changes.push([this, func]);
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

	// TODO: should componentDidUpdate be called after arranging/appending the outlet or before?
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

		const start = savePoint();

		// is_updated: its own state is changed.
		// must_render: its code or the state of a component in it is changed, so it can't refuse to render.
		// is_recovering: it is rendering what replaces its crashed children.
		// must_pass: the same, but only what is in it should be rendered. See markPath.
		const { is_updated, must_render, must_pass, is_recovering, is_refreshing, rendered_entity, props, state, context, element, outlet, rendered } = this;
		const last_element_props = this.element_props;

		if(outlet) { // otherwise it is a new one, and it is dropped
			onRollBack(()=>Object.assign(this, { is_updated, must_render, must_pass, is_refreshing, rendered_entity, props, state, context, element, outlet, rendered, element_props: last_element_props }));
		}

		this.is_updated = this.must_render = this.must_pass = this.is_recovering = false;
		this.element_props = element_props;

		// It isn't rendered, but what is in it may be.
		const skip = ()=>{
			if(!must_pass) return;
			this.outlet = this.renderOutlet(rendered);
			if(this.element) this.change(()=>this.arrangeOutlet());
		};

		const { next_state: state_patch } = this;
		delete this.next_props;
		delete this.next_state;

		let next_state = state_patch? { ...this.state, ...state_patch } : this.state;

		try {

			if(this.outlet && !is_updated && !must_render) {
				if(is_same || this[MEMOIZED] && (this[MEMOIZED].isEqual ?? isSameProps)(this.props, next_props)) return skip();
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
					delete this.next_state;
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
				return skip();
			}

			pass.rendered.add(this);

			if(this.entity===ROOT_ENTITY) {
				if(root_cores.get(this.element)!==this) this.change(()=>this.takeElement());
			}
			else if( typeof(this.entity)==='string' ) {
				checkInnerHTML(next_props);

				if(!(this.element instanceof Element)) {

					if(this.is_svg || this.container.is_svg && this.container.entity!=='foreignObject') {
						this.is_svg = true;
						this.element = document.createElementNS(SVG_NS, this.entity);
					}
					else {
						this.element = document.createElement(this.entity);
					}
					if(next_props?.defaultValue) this.element.value = String(next_props.defaultValue).slice(0, next_props?.maxLength);
					if(next_props?.defaultChecked) this.element.checked = next_props.defaultChecked;
					this.element[COMPONENT] = this.component;
				}

				this.change(()=>this.updateElementProps(next_props));
			}

			// React doesn't call these for the first render
			const has_updates = Boolean(outlet) || !this.is_react;

			if(is_class && has_updates && has_snapshot) {
				pass.snapshots.push([this, ()=>{ this.last_snapshot = this.component.getSnapshotBeforeUpdate(props, state); }]);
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

			this.scheduled_effects?.forEach(x=>x.add());
			this.scheduled_effects = undefined;

			if(this.element) this.change(()=>this.arrangeOutlet());

			// what the component gives to its parent by useImperativeHandle
			if(this.handles) {
				for(const handle of this.handles) this.afterChanges(handle);
				delete this.handles;
			}

			const ref = this.is_react? this.given_ref : next_props.ref;
			if(!this.entity[FORWARDED] && (ref || this.applied_ref)) this.afterChanges(()=>{ if(!this.is_unmounted) this.updateRef(ref); });

			if(this.component.componentDidUpdate && has_updates) {
				this.afterChanges(()=>{
					const { last_snapshot } = this;
					delete this.last_snapshot;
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

	// Calls one of the older methods of the class components.
	call(name, ...args)
	{
		(this.component[name] ?? this.component[`UNSAFE_${name}`])?.apply(this.component, args);
	}

	// Renders the component and what is in it, and returns the cores of its children.
	renderChildren(props)
	{
		// a component that doesn't use forwardRef gets a reference to itself
		if(!this.entity[FORWARDED] && !this.is_react) this.own_ref = {current: this.element || this.component};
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

		this.cache?.begin();

		const cores = [];

		// The slot is the place of the item in the tree. As in react, the empty ones have a place too.
		const renderItem = (item, slot)=> {
			if(item===undefined || item===null || typeof(item)==='boolean') return;

			if(typeof(item)==='function') {
				renderItem(this.childFunctionHandler(item), slot);
			}
			else if(typeof(item)==='object' && item[Symbol.iterator]) {
				(Array.isArray(item)? item : [...item]).forEach((x, i)=>renderItem(x, `${slot}.${item[SLOTS]?.[i] ?? i}`));
			}
			else {
				if(typeof(item)!=='object') item = { [TEXT]: item };

				const core = prepareCore(this, item, slot);
				cores.push(core);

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
		};

		renderItem(outlet, this.is_react && !Array.isArray(outlet)? '.0' : ''); // in React, a single child is the same as the first one

		const { cache } = this;

		if(cache) {
			const { current_map } = cache;
			if(current_map.size) onRollBack(()=>{ cache.current_map = current_map; });

			for(const core of cache.commit()) {
				pass.removals.push([this, ()=>removeCore(core)]);
			}
		}

		return cores;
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
		const componentStack = this.is_react? `\n${componentStackLog}` : error.componentStack;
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

	/*
		As in React, a component is cleaned before what is in it, and the passive effects after everything else.

		is_inside: an element that contains it is going to be removed.
	*/
	async cleanup(is_inside = false, passive_effects)
	{
		if(this.is_unmounted) return;

		this.is_unmounted = true;
		this.resume();
  		unregisterComponentCore(this);

		this.providers?.forEach(x=>x.consumers.delete(this));

		const promises = [];
		const errors = [];

		// a crash should not leave the rest of the component in the page
		const attempt = (func)=> {
			try { 
				promises.push(func());
			}
			catch(e) { 
				errors.push(e);
			}
		};

		const is_first = !passive_effects;
		passive_effects ??= [];

		attempt(()=>this.updateRef(null));
		attempt(()=>this.component.componentWillUnmount?.());

		this.hooks?.forEach((h, i)=>{
			if(typeof(h.cleanup)!=='function') return;
			if(this.hook_kinds[i]==='Effect') passive_effects.push(h);
			else attempt(()=>h.cleanup());
		});

		const is_removed = this.element && !this.portal && this.entity!==ROOT_ENTITY;

		for(const core of this.outlet ?? []) attempt(()=>removeCore(core, is_removed || is_inside && !this.portal, passive_effects));

		for(const c of [this.props?.children].flat()) {
			if(c?.cleanup) attempt(()=>c.cleanup());
		}

		if(is_removed && !is_inside) removeElement(this.element);
		if(is_first) for(const h of passive_effects) attempt(()=>h.cleanup?.());

		await Promise.all(promises);
		throwAll(errors);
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
		const previous = this.applied_props ?? {};

		if(this.entity==="input") {
			if(!patch?.type) patch.type = 'text';
			if(patch.type!==element.type) {
				element.type=patch.type;
			}
		}
		else if(this.entity==="select") {
			if(typeof(patch.value)==='string' && patch.value!==element.value) {
				element.value=patch.value;
			}
		}
		else if(this.entity==="option") {
			if(this.container?.props?.value?.constructor?.name==='Array') {
				patch.selected = this.container.props.value.indexOf(patch.value)!==-1;
			}
			else if(typeof(this.container?.props?.value)==='string') {
				patch.selected = this.container.props.value===patch.value;
			}
		}

		for(const a in {...previous, ...patch}) {
			const al = a.toLowerCase();

			if( special_attributes.has(al) || !force && Lilact.defaultIsEqual(patch[a], previous[a]) ) continue;

			this.updateElementProp(a, al, patch[a], previous[a]);
		}

		// it is written only if it is different, as writing moves the caret to the end.
		this.writeValue(patch);

		if(this.entity==='form') {
			const { action } = patch;
			element.onsubmit = typeof(action)==='function'? event=>{ this.submit(event, action); } : null;
		}

		this.updateElementClass(patch);

		this.applied_props = patch;
	}

	writeValue({ value, maxLength })
	{
		const { element, entity } = this;
		if(value===undefined || value===null || entity!=="input" && entity!=="textarea") return;

		// a number can be written in several ways, like 1 and 1.0
		const text = String(value).slice(0, maxLength);
		if(element.type==='number' && text!=='' && element.value!=='' && Number(text)===Number(element.value)) return;
		if(text!==element.value) element.value = text;
	}

	// After the user changes a field, it shows what is given to it again. So it only changes if the component accepts it.
	restoreField()
	{
		const { element, entity, applied_props = {} } = this;
		const { value, checked } = applied_props;

		if(isHeld(this)) return;

		if(entity==="select" && value!==undefined && value!==null) {
			for(const x of element.options) x.selected = Array.isArray(value)? value.map(String).includes(x.value) : String(value)===x.value;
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
	async submit(event, action)
	{
		const { target, submitter } = event;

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

	updateElementProp(a, al, value, previous)
	{
		const element = this.element;
		if(al==='ondoubleclick') al = 'ondblclick';

		// in React, these also reach the parents
		const bubbling = typeof(value)==='function' && al.startsWith('on') && { onfocus: 'onfocusin', onblur: 'onfocusout' }[al.replace('capture', '')];
		if(bubbling) {
			const [handler, type] = [value, al.slice(2).replace('capture', '')];
			value = event=>{
				if(is_removing) return; // the element that has the focus is being removed
				event.type = type;
				return handler(event);
			};
		}
		const event = events_set.has(al)? al : capture_events_set[al];
		const is_empty = value===undefined || value===null || typeof(value)==='function'; // a function is not an attribute

		if(event) {
			this.event_detachers ??= {};
			this.event_detachers[al]?.();
			delete this.event_detachers[al];

			if(typeof(value)==='function') {
				const options = event===al? {} : {capture: true};

				const [types, listener] = event==='onchange'? [["input", "change"], changeListener(value)] : [[(bubbling || event).substring(2)], value];
				const detachers = types.map(type=>Lilact.addWrappedEventListener(element, type, listener, options));

				this.listeners ??= {}; // see watchPortals in react.js
				this.listeners[al] = { types, listener, is_capture: Boolean(options.capture) };

				this.event_detachers[al] = ()=>{
					detachers.forEach(x=>x());
					delete this.listeners[al];
				};
			}
		}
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
		else if(boolean_html_attributes_set.has(a)) { // not lower cased(al), as it is set as a js property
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

			if(is_empty || value===false && !a.startsWith('data-') && !a.startsWith('aria-')) {
				element.removeAttribute(name);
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

		for(const x in {...previous, ...patch}) {
			let value = patch[x] ?? '';

			if(value!=='' && length_css_attributes_set.has(x) && isFinite(value)) value += 'px';

			if(x.startsWith('--')) style.setProperty(x, value);
			else style[x] = value;
		}
	}

	updateElementClass(patch=this.props) 
	{
		const given = patch?.className ?? patch?.class;
		const text = `${typeof given==='boolean' ? '' : given ?? ''} ${this.parent?.[CHILD_CLASS_ADDENDUM] ?? ''}`.trim();
		if(text===(this.applied_class ?? '')) return;
		this.applied_class = text;

		const names = new Set(text.split(/\s+/g).filter(Boolean));
		const { classList } = this.element;

		for(const n of Array.from(classList)) {
			if(!names.has(n)) classList.remove(n);
		}

		for(const n of names) {
			if(!classList.contains(n)) classList.add(n);
		}
	}

	appendElement(core)
	{
		if(core.portal) return;

		const is_new = core.element.parentNode===null;

		if(core.element===this.next_node) {
			this.next_node = core.element.nextSibling;
		}
		else {
			this.element.insertBefore(core.element, this.next_node);						
		}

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

				// todo: is there a way to remove this useless flag?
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
	return !parent[CHILD_CLASS_ADDENDUM] && !parent.component?.context && !parent.component?.getChildContext;
}

// Calls the function for the outermost elements of the cores.
function forElements(cores, func)
{
	for(const core of cores ?? []) {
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

function removeCore(core, is_inside, passive_effects)
{
	if(core.cleanup) return core.cleanup(is_inside, passive_effects);
	if(!is_inside && core.element) removeElement(core.element);
}

function removeElement(element)
{
	is_removing = true;
	element.remove();
	is_removing = false;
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

function prepareCore(parent, core, slot) 
{
	try {
		parent.cache ??= new ComponentCache(parent);

		const isText = core[TEXT] !== undefined;
		const isExistingCore = core instanceof ComponentCore;

		const entity = isText
		? undefined
		: resolveHotEntity(core.entity);

		// the element may have moved to another line after a reload
		const loc = core.props?.[LOCATION];

		const given_key = isText ? undefined : keyOf(core);

		let key;

		if (isText) {
			key = '::text';
		}
		else if (given_key !== undefined && given_key !== null) {
			key = given_key;

			// the lists that are beside each other can have the same keys
			const list = slot.slice(0, slot.lastIndexOf('.'));
			if(list && isKeyed(core) && typeof(key)!=='object') key = `${list}/${String(key)}`;
		}
		else if (typeof entity === "function") {
			key = getHotEntityCacheToken(entity);
		}
		else {
			key = entity;
		}

		const isMatchedByOrder = is_reloading || isKeyed(core);

		const picked = parent.cache.pick(
			key,
			isMatchedByOrder ? undefined : slot,
			() => (
				isText
				? { [TEXT]: core[TEXT] } // an element can be used in several places
				: isExistingCore
				? core
				: constructFunc(core, parent)[CORE]
			),
			entity,
			is_reloading
		);

		picked.slot = slot;

		if (loc) picked.location = loc;
		if (!isText) picked.is_react = Boolean(core.$$typeof);
		if (!isText && core.entity?.[MEMOIZED]) picked[MEMOIZED] = core.entity;

		return picked;
	}
	catch (e) {
		if (core?.component?.componentDidCatch) {
			core.component.componentDidCatch(e);
		}
		else {
			throw e;
		}
	}
}



function constructFunc(core, parent) {
	let comp = core;

	if (core[TEXT] === undefined) {
		let entity = core.entity;
		let memoized = false;

		if (typeof entity === "object") {
			if (entity[MEMOIZED]) {
				memoized = entity;
				entity = entity.component;
			} else {
				throw new Error("Invalid component.");
			}
		}

		entity = resolveHotEntity(entity);

		if (typeof entity === "string") {
			comp = new HTMLComponent(entity, core.props);
		} 
		else if (isClass(entity)) {
			const props = withDefaults(propsOf(core, { entity }), entity.defaultProps);

			comp = new entity(props, entity.contextType && findContext(entity.contextType, parent));

			const desc = Object.getOwnPropertyDescriptor(comp, "state");

			if (desc) {
				if (
					typeof desc.get !== "function" &&
					typeof desc.set !== "function"
				) {
					comp[CORE].state = comp.state;

					Object.defineProperty(comp, "state", {
						get() {
							return this[CORE].state;
						},
						set(value) {
							if (this[CORE].state === undefined || this[CORE].is_react) {
								this[CORE].state = value;
							} else {
								throw new Error(
									"Assigning component state this way is not allowed."
								);
							}
						},
					});
				}
			}
		} 
		else if (typeof entity === "function") {
			comp = new Component(withDefaults(core.props, entity.defaultProps));
			comp.render = entity.bind(comp);
			comp[CORE].hooks = [];
			comp[CORE].hook_kinds = [];
			comp[CORE].hook_index = 0;
		}
		else {
			throw new Error(`Error in constructing component (${String(core.entity)}).`);
		}

		comp[CORE].entity = entity;
		registerComponentCore(comp[CORE]);
		if (typeof entity === "function") onRollBack(()=>unregisterComponentCore(comp[CORE]));

		if (core.container) {
			comp[CORE].container = core.container;
		}

		if (memoized) {
			comp[CORE][MEMOIZED] = memoized;
		}
	}

	if (parent instanceof ComponentCore) {
		comp[CORE].parent = parent;
	}

	return comp;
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

/** @ignore */
export const boolean_html_attributes_set = new 
	Set(["disabled", "readOnly", "required", "checked", "multiple", "selected",
			 "hidden","open","loop","muted","controls","playsInline","allowFullScreen"]);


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
