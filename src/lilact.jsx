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
	note:

	If you are reading the code, keep in my mind that in the development of `Lilact`,
	I have used a naming convention that is a little different from the standard way:

	I use underscored all lowercase names for internal variables.
	I use all caps for constants that are used similar to C defined macros.	e.g. shared
	symbols.

	And I use the standard convention for exposed user space variables and arguments, and
	functions.

	So if a variable name is in the format `aaa_bbb`, it means I am counting on it to be
	used internally. And if it is `AAA_BBB`, I'm counting on it to be constant in the whole
	application lifetime.
*/


// The similar parts are beside each other in this order, so the compressed file is smaller
import "@emotion/css";
import "./typecheck.js";
import "./jsx.js";

import * as redux from "redux";
import { emotion } from "./styles.jsx";
import { PropTypes } from './proptypes.jsx';

import * as components from './components.jsx';
import * as hooks from './hooks.jsx';
import * as run from './run.jsx';
import {checkTypes, typeErrorHandler} from './types.jsx';
import * as transition from './transition.jsx';
import * as events from './events.jsx';
import * as redux_wrapper from './redux.jsx';
import * as timers from './timers.jsx';
import * as misc from './misc.jsx';
import { current_core, inspection } from './core.jsx';
import * as errors from './errors.jsx';
import * as router from './router.jsx';
import * as accessories from './accessories.jsx';
import * as symbols from './symbols.jsx';
import {transpileJSX, transpilerConfig} from "./jsx.js";


export {redux, emotion, PropTypes};

export * from './components.jsx';
export * from './hooks.jsx';
export * from './run.jsx';
export {checkTypes, typeErrorHandler} from './types.jsx';
export * from './transition.jsx';
export * from './events.jsx';
export * from './redux.jsx';
export * from './timers.jsx';
export * from './misc.jsx';
export * from './errors.jsx';
export * from './router.jsx';
export * from './accessories.jsx';
export * from './symbols.jsx';
export {transpileJSX, transpilerConfig} from "./jsx.js";


/**
 * @namespace Lilact
 *
 * @property PropTypes - Handle to the PropTypes runtime type-checking library (https://github.com/facebook/prop-types).
 * @property Redux - Handle to Redux’s public API (https://github.com/reduxjs/redux).
 * @property emotion - Handle to Emotion’s CSS-in-JS package for styling (https://github.com/emotion-js/emotion).
 */
export const Lilact =
{

	VERSION: LILACT_VERSION, // it is replaced by the one of package.json, see build.mjs

	// Configuration

	// Shows the errors that are not caught in a dialog, and checks the PropTypes and the types of TypeScript. It can be changed at any time. It is on
	// from the beginning if the script is loaded like lilact.min.js?debug, or globalThis.LILACT_DEBUG is set before it.
	debug: Boolean(globalThis.LILACT_DEBUG ?? /[?&]debug(=true|=1)?(&|#|$)/.test(import.meta.url)),

	// These can be set before anything is rendered, and can be changed later too.
	defaultTransitionTimeout: 300,
	defaultIsEqual: Object.is,

	// Units

	...misc,
	...run,
	...components,
	...hooks,
	...transition,
	...redux_wrapper,
	...timers,
	...events,
	...errors,
	...symbols,

	...router,
	...accessories,

	transpileJSX,
	transpilerConfig,
	checkTypes,
	typeErrorHandler,

	inspection,

	// Dependencies
	PropTypes,
	redux,
	emotion,
}

// the names of the functions are lost when the library is minified
for(const [name, value] of Object.entries({ ...misc, ...router, ...accessories, ...transition, ...redux_wrapper })) {
	if(typeof(value)==='function' && /^[A-Z]/.test(name)) value.displayName = name;
}

Lilact.default = Lilact;

// The core of the component that is being rendered, in a list
Object.defineProperty(Lilact, "current_component", { enumerable: true, get: ()=>current_core? [current_core] : [] });
export default Lilact;

Lilact.importObjectPaths = {
	"lilact": Lilact,
	"@emotion/css": Lilact.emotion,
	"redux": { ...redux, default: redux }
}

globalThis.Lilact = Lilact;

globalThis.window?.addEventListener("keydown", event => {
	if(!Lilact.debug || event.code!=="KeyL" || !event.ctrlKey || !event.shiftKey || event.altKey || event.metaKey) return;
	event.preventDefault();
	run.toggleInspector().catch(error => console.warn(error.message));
});
if(Lilact.debug) run.reopenInspector();
globalThis.createComponent = Lilact.createComponent;
globalThis.Fragment = Lilact.Fragment;
globalThis.require = Lilact.require;

document.addEventListener("DOMContentLoaded", () => {
	Lilact.grabTimers();

	if(Lilact.debug) {
		console.info(`Lilact (Version: ${Lilact.VERSION}) - Debug Mode`);
		console.info(`Copyright(C) 2024-2026 Arash Kazemi <contact.arash.kazemi@gmail.com>`);
		console.info("Ctrl+Shift+L opens the inspector: the components, what they have, and why they were drawn.");
	}

	Lilact.runScripts().catch(error => {
		if(!Lilact.debug) throw error; // the browser logs it
		Lilact.globalErrorHandler(error);
	});
});

for(const type of ["error", "unhandledrejection"]) {
	globalThis.window?.addEventListener(type, (e) => {
		if(Lilact.debug) Lilact.globalErrorHandler(e);
	});
}
