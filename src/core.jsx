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
import { shallowEqual, toBool, isClass, isThenable, isKeyed } from "./misc.jsx";
import { traceError } from "./errors.jsx";
import { addChangeListener } from "./events.jsx";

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

const beginPass = ()=> ({ 
	undos: [],          // functions that restore the cores
	removals: [],       // changes of the document that should be made before the others
	changes: [],        // the other ones, and the calls that should be made after them
	rendered: new Set   // the cores that are rendered
});

const savePoint = ()=> [pass.undos.length, pass.removals.length, pass.changes.length];

function rollBack([undos, removals, changes])
{
	while(pass.undos.length>undos) pass.undos.pop()();
	pass.removals.length = removals;
	pass.changes.length = changes;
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

	for(const list of [current.removals, current.changes]) {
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

let paused_count = 0;

// Keeps an update of a component that is paused, or is in a paused one, for when it is resumed.
function holdUpdate(core, is_reload)
{
	if(!paused_count) return false;

	let holder = core;
	while(holder && !holder.held_updates) holder = holder.parent;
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
	apply(next_props = this.next_props ?? this.props)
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
		const { is_updated, must_render, is_recovering, props, state, context, element, outlet } = this;

		if(outlet) { // otherwise it is a new one, and it is dropped
			onRollBack(()=>Object.assign(this, { is_updated, must_render, props, state, context, element, outlet }));
		}

		this.is_updated = this.must_render = this.is_recovering = false;

		const { next_state: state_patch } = this;
		delete this.next_props;
		delete this.next_state;

		let next_state = state_patch? { ...this.state, ...state_patch } : this.state;

		try {

			if(this.outlet && this[MEMOIZED] && !is_updated && !must_render) {
				if( shallowEqual(this.props, next_props, "children") && 
					shallowEqual(this.props?.children, next_props?.children) ) return;
			}

			if(Lilact.debug) {
				if(this.entity?.propTypes) {
					PropTypes.checkPropTypes( this.entity.propTypes, next_props, 'prop', this.entity.name );
				}
				else if(this.component?.propTypes) {
					PropTypes.checkPropTypes( this.component.propTypes, next_props, 'prop', this.component.name );
				}
			}

			const defaultProps = this.entity?.defaultProps || this.component?.constructor?.defaultProps;

			if (defaultProps) {
				next_props = {
					...defaultProps,
					...(next_props || {}),
				};
			}

			if(next_props?.style && typeof next_props.style === 'object' && !next_props.style[CLONED_STYLE]) {
				next_props.style = { ...next_props.style, [CLONED_STYLE]: true };
			}

			if(this?.parent?.component?.context || this?.parent?.component?.getChildContext ) {
				this.context = { ...this.parent.component.context, ...this.parent.component.getChildContext?.() };

				if(Lilact.debug && this.component.constructor.contextTypes) {
					PropTypes.checkPropTypes(this.component.constructor.contextTypes, this.context, 'context', this.entity.name);
				}
			}

			if(this.entity?.getDerivedStateFromProps) {
				const derived_state = this.entity.getDerivedStateFromProps(next_props, next_state ?? {});
				if(derived_state) next_state = { ...next_state, ...derived_state };
			}

			if( this.component.shouldComponentUpdate && this.outlet && !must_render &&
				!this.component.shouldComponentUpdate(next_props, next_state, this.context) ) {
				this.props = next_props;
				this.state = next_state;
				return;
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

			if(this.component.componentWillReceiveProps) {
				this.component.componentWillReceiveProps(next_props);
			}

			if(this.component.componentWillUpdate) {
				this.component.componentWillUpdate(next_props, next_state);
			}

			this.props = next_props;
			this.state = next_state;

			this.outlet = this.renderChildren(next_props);

			this.scheduled_effects?.forEach(x=>x.add());
			this.scheduled_effects = undefined;

			if(this.element) this.change(()=>this.arrangeOutlet());

			// what the component gives to its parent by useImperativeHandle
			if(this.handles) {
				for(const handle of this.handles) this.change(handle);
				delete this.handles;
			}

			const { ref } = next_props;

			if(ref && !this.entity[FORWARDED]) {
				this.change(()=>{
					if(typeof(ref)==='function') ref(this.element || this.component);
					else ref.current = this.element || this.component;
				});
			}

			if(this.component.componentDidUpdate) {
				const { last_snapshot } = this;
				this.change(()=>this.component.componentDidUpdate(props, state, last_snapshot));
			}

			delete this.last_snapshot;
		}
		catch(e) {
			const error = describeError(this, e);

			// its effects should wait until it is rendered completely
			this.scheduled_effects?.forEach(x=>x.cancel());
			this.scheduled_effects = undefined;

			if(isThenable(e)) {
				// the component waits, but the others can go on
				if(catchError(this, error, e)) return;
				throw e;
			}

			rollBack(start);

			// if the fallback of a component crashes too, it is left to its parents
			if(is_recovering || !this.handleError(error, e)) throw e;
		}
	}

	// Renders the component and what is in it, and returns the cores of its children.
	renderChildren(props)
	{
		// a component that doesn't use forwardRef gets a reference to itself
		const ref = this.entity[FORWARDED]? props.ref ?? null : {current: this.element || this.component};
		let outlet;

		if(this.hooks!==undefined) {
			this.hook_index = 0;
			Lilact.current_component = [this, Lilact.current_component];

			try {
				outlet = this.component.render(props, ref);
			}
			finally {
				Lilact.current_component = Lilact.current_component[1];
			}
		}
		else {
			outlet = this.component.render(ref);
		}

		if(this.portal) this.element = this.portal;

		this.cache?.begin();

		const cores = [];

		// The slot is the place of the item in the tree. As in react, the empty ones have a place too.
		const renderItem = (item, slot)=> {
			if(item===undefined || item===null || typeof(item)==='boolean') return;

			if(typeof(item)==='function') {
				renderItem(this.childFunctionHandler(item), slot);
			}
			else if(item.constructor.name==='Array') {
				item.forEach((x, i)=>renderItem(x, `${slot}.${item[SLOTS]?.[i] ?? i}`));
			}
			else {
				if(typeof(item)!=='object') item = { [TEXT]: String(item) };

				const core = prepareCore(this, item, slot);
				cores.push(core);

				if(item[TEXT]===undefined) {
					core.container = this.element? this : this.container;
					core.apply(item.props);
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

		renderItem(outlet, '');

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
		this.is_updated = false;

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

		component.componentDidCatch?.(error, {componentStack: error.componentStack, componentStackLog: error.componentStackLog});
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

	async cleanup()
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

		const ref = this.entity?.[FORWARDED]? null : this.props?.ref;

		attempt(()=>{
			if(typeof(ref)==='function') ref(null);
			// it may already be given to the element that has replaced this one
			else if(ref && ref.current===(this.element || this.component)) ref.current = null;
		});

		attempt(()=>this.component.componentWillUnmount?.());

		if(!this.portal && this.entity!==ROOT_ENTITY) this.element?.remove();

		for(const core of this.outlet ?? []) attempt(()=>removeCore(core));

		for(const c of this.props?.children ?? []) {
			if(c?.cleanup) attempt(()=>c.cleanup());
		}

		for(const h of this.hooks ?? []) {
			if(typeof(h.cleanup)==='function') attempt(()=>h.cleanup());
		}

		await Promise.all(promises);
		throwAll(errors);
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
		if( (this.entity==="input" || this.entity==="textarea") && patch.value!==undefined && patch.value!==null ) {
			const value = String(patch.value).slice(0, patch.maxLength);
			if(value!==element.value) element.value = value;
		}

		if(patch?.action) {
			element.onsubmit = patch.action;
		}
		else {
			element.onsubmit = undefined;
		}

		this.updateElementClass(patch);

		this.applied_props = patch;
	}

	updateElementProp(a, al, value, previous)
	{
		const element = this.element;
		const event = events_set.has(al)? al : capture_events_set[al];
		const is_empty = value===undefined || value===null;

		if(event) {
			this.event_detachers ??= {};
			this.event_detachers[al]?.();
			delete this.event_detachers[al];

			if(typeof(value)==='function') {
				const options = event===al? {} : {capture: true};

				this.event_detachers[al] = event==='onchange'?
					addChangeListener(element, value, options) :
					Lilact.addWrappedEventListener(element, event.substring(2), value, options);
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
			element['autofocus'] = toBool(value);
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
		const text = `${patch?.className ?? patch?.class ?? ''} ${this.parent?.[CHILD_CLASS_ADDENDUM] ?? ''}`.trim();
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

		if(is_new) this.callDidMount(core);
	}

	// it is called after all the changes are made.
	callDidMount(core)
	{
		if(core.component?.componentDidMount) core.change(()=>core.component.componentDidMount());
	}
	
	arrangeOutlet()
	{
		this.next_node = this.element.firstChild; // the elements are put before it, one after another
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




function removeCore(core)
{
	if(core.cleanup) return core.cleanup();
	core.element?.remove();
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

		const hasExplicitKey =
		!isText &&
		core.props &&
		core.props.key !== undefined &&
		core.props.key !== null;

		let key;

		if (isText) {
			key = '::text';
		}
		else if (hasExplicitKey) {
			key = core.props.key;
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
				memoized = entity[MEMOIZED];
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
			if (entity?.defaultProps) {
				core.props = {
					...entity.defaultProps,
					...core.props,
				};
			}

			comp = new entity(core.props);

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
							if (this[CORE].state === undefined) {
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
			if (entity?.defaultProps) {
				core.props = {
					...entity.defaultProps,
					...core.props,
				};
			}

			comp = new Component(core.props);
			comp.render = entity.bind(comp);
			comp[CORE].hooks = [];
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
			comp[CORE][MEMOIZED] = true;
		}
	}

	if (parent instanceof ComponentCore) {
		comp[CORE].parent = parent;
	}

	return comp;
}


/** @ignore */
export const special_attributes = new Set([
		"classname", "ref", "action", "lilact_jsx_loc", "children", "key",
		"defaultvalue", "defaultchecked"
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
	"onpointerenter", "onpointerleave"
]);

/** @ignore */
export const capture_events_set = {};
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
	htmlFor: "for", acceptCharset: "accept-charset", httpEquiv: "http-equiv",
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
