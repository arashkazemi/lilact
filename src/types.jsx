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
 * Checking the types of the TypeScript files that are loaded in the page, while the debug mode is on.
 */

/* Checks the types of the TypeScript modules that are loaded in the page. See typecheck.js for the checker itself. */

import Lilact from "./lilact.jsx";
import { joinPaths, required_scripts, sourceOf } from "./run.jsx";
import { showDialog, escapeHtml } from "./errors.jsx";
import { parseTypeScript } from "./typescript.js";
import { findTypeErrors, lilactTypes } from "./typecheck.js";

const type_modules = {}; // the modules that are imported only for their types, so they don't run
let timer, dialog;
let last_report = "";

function moduleOf(path)
{
	const module = required_scripts[path];
	if(module?.meta.tree) return { path, tree: module.meta.tree };
	if(module?.loaded) return { path, names: module.exports };
	if(!/\.tsx?$/.test(path)) return;

	if(!(path in type_modules)) {
		type_modules[path] = undefined;
		try { type_modules[path] = { path, tree: parseTypeScript(sourceOf(path)) }; } catch(e) {} // it is reported when it runs
	}
	return type_modules[path];
}

const host = {
	isGlobal: name=>name in globalThis,
	load(from, path) {
		const object = Lilact.importObjectPaths[from];
		if(object) return { path: from, names: object, tree: object===Lilact? lilactTypes() : undefined };
		return moduleOf(joinPaths(path, from));
	}
};

/**
 * Checks the types of the TypeScript modules that are loaded. If `Lilact.debug` is on, it is done after they run, and the
 * errors are given to `Lilact.typeErrorHandler`. The README has the list of what is checked.
 *
 * @param {string} [path] - The path of a module. If it isn't given, all of them are checked.
 * @returns {Array<{name: string, message: string, fileName: string, lineNumber: number, columnNumber: number}>} The errors.
 * The lines and columns are counted from zero.
 *
 * @example
 * Lilact.run(`const size: number = "large";`, "a.ts");
 * Lilact.checkTypes("a.ts"); // [{ message: "Type '\"large\"' is not assignable to type 'number'.", lineNumber: 0, ... }]
 */
export function checkTypes(path)
{
	const paths = path===undefined? Object.keys(required_scripts) : [path];

	return paths.flatMap(fileName=>{
		const { code, meta } = required_scripts[fileName] ?? {};
		if(!meta?.tree) return [];
		return findTypeErrors(fileName, code, meta.tree, host).map(x=>({ name: "TypeError", ...x, fileName, lilact_source: { path: fileName, code } }));
	});
}

/** @ignore It is called after a TypeScript module runs. */
export function scheduleTypeCheck(path)
{
	delete type_modules[path];
	if(!Lilact.debug || timer) return;

	timer = NATIVE_TIMERS.setTimeout(()=>{
		timer = undefined;
		const errors = checkTypes();
		const report = errors.map(x=>[x.fileName, x.lineNumber, x.message].join()).join();
		if(report===last_report) return;
		last_report = report;
		Lilact.typeErrorHandler(errors);
	}, 0);
}

/**
 * Shows the type errors in the console and in a dialog. It is called when they change, also with an empty list when they
 * are fixed. It can be replaced to show them in another way. The page works in any case, as the types are not used when the
 * code runs.
 *
 * @param {Array} errors - What `checkTypes` returns.
 *
 * @example
 * Lilact.typeErrorHandler = errors => { list.textContent = errors.map(x => x.message).join("\n"); };
 */
export function typeErrorHandler(errors)
{
	dialog?.remove();
	dialog = undefined;
	if(!errors.length) return;

	const placeOf = ({ fileName, lineNumber })=>`At ${fileName}: Line ${lineNumber+1}`;
	for(const x of errors) console.error(`${placeOf(x)}: ${x.message}`);

	dialog = showDialog(`<h3><red>${errors.length>1? `${errors.length} type errors` : "Type error"}</red></h3>` + errors.slice(0, 20).map(x=>`
		<b>${escapeHtml(placeOf(x))}</b><br>
		<span>${escapeHtml(x.message)}</span>
		<code><pre>${escapeHtml(x.lilact_source.code.split("\n")[x.lineNumber])}</pre></code><br>`).join(""));
}
