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


import { flushUpdates } from "./components.jsx";

export class SyntheticEvent {
	constructor(nativeEvent, currentTarget) {
		this.nativeEvent = nativeEvent;
		this.type = nativeEvent.type;
		this.target = nativeEvent.target || nativeEvent.srcElement || null;
		this.currentTarget = currentTarget || nativeEvent.currentTarget || null;
		this.timeStamp = nativeEvent.timeStamp ?? Date.now();
		this.defaultPrevented = !!nativeEvent.defaultPrevented;

		let propagationStopped = false;

		this.isDefaultPrevented = () => this.defaultPrevented;
		this.isPropagationStopped = () => propagationStopped;
		this.preventDefault = () => {
			nativeEvent.preventDefault?.();
			this.defaultPrevented = true;
		};
		this.stopPropagation = () => {
			nativeEvent.stopPropagation?.();
			propagationStopped = true;
		};

		// Modern React doesn't pool events, so persist is a no-op.
		this.persist = () => {};
		this.isPersistent = () => true;

		for (
			let source = nativeEvent;
			source && source !== Object.prototype;
			source = Object.getPrototypeOf(source)
		) {
			for (const key of Object.getOwnPropertyNames(source)) {
				if (key === "constructor" || key in this) continue;

				Object.defineProperty(this, key, {
					configurable: true,
					enumerable: true,
					get() {
						const value = nativeEvent[key];
						return typeof value === "function"
							? value.bind(nativeEvent)
							: value;
					},
				});
			}
		}
	}
}

export function createSyntheticEvent(nativeEvent, currentTarget) {
	return new SyntheticEvent(nativeEvent, currentTarget);
}

export function releaseSyntheticEvent(event) {
	if (event) event.currentTarget = null;
}

// As in React, the updates that are requested by these events are made before the next key can be pressed.
// Otherwise a field may get back an older value.
const urgent_events = new Map;

/** @ignore */
export function addUrgentEvents(types, update) {
	for (const type of types) {
		urgent_events.set(type, update);
		window.addEventListener(type, () => update());
	}
}
addUrgentEvents(["input", "change"], flushUpdates);

export function wrapListener(fn, opts = {}) {
	const { stopPropagationOnTrueReturn = false } = opts;

	return function handler(nativeEvent) {
		const event = createSyntheticEvent(
			nativeEvent,
			this || nativeEvent.currentTarget || null
		);

		try {
			const result = fn(event);
			if (stopPropagationOnTrueReturn && result === true) {
				event.stopPropagation();
			}
		} finally {
			releaseSyntheticEvent(event);
		}

		// it doesn't reach the window
		if (nativeEvent.cancelBubble) urgent_events.get(nativeEvent.type)?.();
	};
}

// The fields that a text is typed in, or a value is picked by moving something.
function isTypedField(element) {
	return element?.tagName === "TEXTAREA" ||
		(element?.tagName === "INPUT" && !["checkbox", "radio", "file"].includes(element.type));
}

/**
 * Adds a listener for `onChange`. As in React, it is called on every change of a field while it is being typed in, and
 * not when it loses the focus. The other elements only have the `change` event of the browser.
 * It also works for the elements that contain the fields.
 *
 * @ignore
 */
export function addChangeListener(target, fn, options = {}) {
	const listener = event => {
		if ((event.nativeEvent.type === "input") !== isTypedField(event.target)) return;
		event.type = "change";
		return fn(event);
	};

	const detachers = ["input", "change"].map(type => addWrappedEventListener(target, type, listener, options));

	return () => detachers.forEach(detach => detach());
}

export function addWrappedEventListener(target, type, fn, options = {}) {
	const handler = wrapListener(fn, options);
	target.addEventListener(type, handler, options);

	return () => target.removeEventListener(type, handler, options);
}
