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
	Running the effects, and stopping the ones that are hidden.

	Suspense and Activity hide what is in them, and show it again. As in React, the hidden part keeps its state, but its layout
	effects, its refs and its componentDidMount are undone, and are done again when it is shown. Activity also stops the other
	effects. What has never been shown has not run any of them.

	The core of an Activity has a gate, that tells which kinds are running in it: "layout" and "passive".
*/

import Lilact from "./lilact.jsx";
import { isThenable } from "./misc.jsx";
import { TEXT } from "./symbols.jsx";
import { ComponentCore, catchLateError, forElements, onRollBack } from "./core.jsx";

let is_hiding_used = false; // the pages that don't hide anything don't look for it
let are_gates_used = false;

export const isHidingUsed = ()=>is_hiding_used;

/** What the removed components leave to be cleaned up with the passive effects. */
export const passive_removals = [];

/** The effects usually run at the end of an update. This is for the other cases, like a hot reload. */
export function scheduleEffects()
{
	Lilact.effect_timeout ??= NATIVE_TIMERS.setTimeout( Lilact.processEffects, 0 );
}

export class ScheduledEffect
{
	constructor(core, hk, effects, effect)
	{
		this.core = core;
		this.hk = hk;
		this.effects = effects;
		this.effect = effect;
		this.kind = effects===Lilact.layout_effects? "layout" : effects===Lilact.passive_effects? "passive" : undefined;
		this.previous_deps = hk.deps;
		this.previous_ref = hk.ref;
	}

	add()
	{
		this.effects.add(this);
	}

	undo() { this.cancel(); }

	cancel()
	{
		this.hk.deps = this.previous_deps;
		this.hk.ref = this.previous_ref;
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

		if(this.kind && are_gates_used) {
			hk.scheduled = this;
			if(hk.is_off = isOff(core, this.kind)) return; // it runs when it is shown
		}

		if(hk.cleanup) this.cleanup();

		attempt(core, this.effect, result=>{
			hk.cleanup = result;
			if(core.is_unmounted || hk.is_dropped) this.cleanup();
		});
	}
}

// An error boundary can catch the errors of the effects. The other ones are reported as unhandled rejections, so a crash in an
// effect doesn't stop the others.
export function attempt(core, func, callback)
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
 * It is called when an Activity is rendered.
 *
 * @param {ComponentCore} core
 * @param {boolean} is_hidden
 * @param {Suspense} [suspense] - The one that it belongs to.
 */
export function setHidden(core, is_hidden, suspense)
{
	const { is_hidden_outlet } = core;

	if(Boolean(is_hidden_outlet)!==is_hidden) {
		onRollBack(()=>{ core.is_hidden_outlet = is_hidden_outlet; });
		core.is_hidden_outlet = is_hidden;
		is_hiding_used = true;
		core.change(()=>forElements(core.outlet, updateVisibility));
	}

	core.gate ??= { layout: false, passive: false, was_closed: false };
	are_gates_used = true;

	core.change(()=>{
		const { gate } = core;
		const layout = !is_hidden && (gate.layout || !suspense?._pending.size);

		setGate(core, "layout", layout);
		setGate(core, "passive", layout || Boolean(suspense) && gate.passive);
	});
}

function setGate(core, kind, is_open)
{
	const { gate } = core;

	if(gate[kind]===is_open) gate.was_closed ||= !is_open;
	else if(!is_open) {
		gate[kind] = false;
		gate.was_closed = true;
		if(kind==="layout") disconnect(core, kind);
		else schedule(core, kind, { cleanup: ()=>disconnect(core, kind) });
	}
	else if(!gate.was_closed) gate[kind] = true;
	else schedule(core, kind, {
		run() {
			if(core.is_unmounted || core.is_hidden_outlet) return;
			gate[kind] = true;
			if(!isOff(core, kind)) connect(core, kind);
		}
	});
}

// They run in the order of the effects, after the ones that are inside it.
function schedule(core, kind, { cleanup = ()=>{}, run = ()=>{} })
{
	Lilact[`${kind}_effects`].add({ core, cleanup, run });
	scheduleEffects();
}

/** Whether the effects of a component are stopped, as it is in a hidden part. */
export function isOff(core, kind)
{
	if(are_gates_used) while(core = core.parent) if(core.gate && !core.gate[kind]) return true;
	return false;
}

function forChildren(core, kind, func)
{
	for(const child of core.outlet ?? []) {
		if(child instanceof ComponentCore && (!child.gate || child.gate[kind])) func(child);
	}
}

function forHooks(core, kind, func)
{
	core.hooks?.forEach(hk=>{ if(hk.scheduled?.kind===kind) func(hk); });
}

function disconnect(core, kind)
{
	forChildren(core, kind, child=>{
		if(kind==="layout" && !child.is_off) {
			child.is_off = true;
			if(child.applied_ref) attempt(child, ()=>child.updateRef(null));
			if(child.component.componentWillUnmount) attempt(child, ()=>child.component.componentWillUnmount());
		}
		forHooks(child, kind, hk=>{
			if(!hk.is_off) hk.scheduled.cleanup();
			hk.is_off = true;
		});
		disconnect(child, kind);
	});
}

function connect(core, kind)
{
	forChildren(core, kind, child=>{
		connect(child, kind);

		forHooks(child, kind, hk=>{ if(hk.is_off) hk.scheduled.run(); });

		if(kind==="layout" && child.is_off) {
			child.is_off = false;
			if(child.component.componentDidMount) attempt(child, ()=>child.component.componentDidMount());
			attempt(child, ()=>child.attachRef());
		}
	});
}

export function updateVisibility(core)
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
