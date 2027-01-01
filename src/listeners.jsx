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

/** The listeners of the elements. */

import { wrapListener } from "./events.jsx";

// The event that is being handled. The listeners that are replaced in the meantime, for example by flushSync, still receive it with
// the function that they had when it was sent, as in React. There, it is sent twice: on its way to the target, and on its way back.
let current_event;
const older_listeners = new WeakMap; // for each event
const returning_events = new WeakSet;

export function handle(event, callback)
{
	const outer_event = current_event;
	current_event = event;
	try { return callback(); } finally { current_event = outer_event; }
}

// A listener of an element. Its function is usually a new one in every render, so it is replaced without touching the document.
// The same lists are used by all the listeners
export const change_events = ["input", "change"];
export const event_types = {};

const mouse_events = new Set(["click", "dblclick", "mousedown", "mousemove", "mouseup", "mouseenter"]);
const isDisabled = ({ type, currentTarget })=>currentTarget.disabled && mouse_events.has(type) && currentTarget.matches("button,input,select,textarea");

// In the browser, these don't reach the parents of their target, but in React they do.
/** @ignore */
export const target_events = new Set(`load error invalid cancel close toggle beforetoggle abort canplay canplaythrough durationchange emptied encrypted ended loadeddata
	loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting`.split(/\s+/));

const waiting_listeners = new WeakMap; // for each event

// The listeners of the parents receive the event on its way to the target, so they are called after that, from the innermost one.
function callAfterTarget(event, listener)
{
	const waiting = waiting_listeners.get(event);
	if(waiting) return waiting.push(listener);

	const list = [listener];
	waiting_listeners.set(event, list);
	event.target.addEventListener(event.type, ()=>{
		while(list.length && !event.cancelBubble) list.pop()();
	}, { once: true });
}

// The function in the action of a form is called after every onSubmit, as each of them can prevent it. It is also called if one of them only
// stops the event.
const form_actions = new WeakMap; // for each event
const watched_pages = new WeakSet;

function endSubmit(event)
{
	const callback = form_actions.get(event);
	form_actions.delete(event);
	if(!event.defaultPrevented) callback?.();
}

export function callAfterSubmit(event, callback)
{
	form_actions.set(event, callback);
	if(event.cancelBubble) return endSubmit(event);

	const page = event.target.getRootNode();
	if(!watched_pages.has(page)) page.addEventListener("submit", endSubmit);
	watched_pages.add(page);
}

export class ElementListener
{
	constructor(element, name, types, is_capture, listener, next)
	{
		this.name = name;
		this.next = next; // of the same element
		this.types = types;
		this.is_capture = is_capture;
		this.replace(listener);
		this.is_of_target = !is_capture && target_events.has(types[0]);
		for(const type of types) element.addEventListener(type, this, is_capture || this.is_of_target);
	}

	replace(listener)
	{
		if(current_event) {
			const older = older_listeners.get(current_event) ?? new Map;
			older_listeners.set(current_event, older);
			if(!older.has(this)) older.set(this, this.listener);
		}
		this.listener = listener;
	}

	handleEvent(event)
	{
		if(isDisabled(event) || event.is_sent_by_react) return; // see watchPortals in react.js

		const { currentTarget } = event;
		const call = ()=>this.send(currentTarget, event);

		if(this.is_of_target) callAfterTarget(event, call);
		else call();

		// As in React, an event that is stopped on its way doesn't reach the listeners that are added to the element by others.
		if(this.is_capture && event.cancelBubble) event.stopImmediatePropagation();
	}

	send(element, event)
	{
		if(!this.is_capture && !returning_events.has(event)) {
			returning_events.add(event);
			older_listeners.delete(event);
		}
		const older = older_listeners.get(event);
		const listener = older?.has(this)? older.get(this) : this.listener;
		try { if(listener) wrapListener(listener).call(element, event); }
		finally { if(event.cancelBubble) endSubmit(event); }
	}

	removeFrom(element)
	{
		for(const type of this.types) element.removeEventListener(type, this, this.is_capture || this.is_of_target);
	}
}
