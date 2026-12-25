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

import * as emotion_css from "@emotion/css";
import { isRendering } from "./core.jsx";
import { required_scripts } from "./run.jsx";

/*
	The global styles belong to the module that adds them, by injectGlobal or by being a css file.

	When a module runs again, its new styles replace the old ones, in the same place. If the run fails, the old ones 
	remain. The styles of a module that is not imported anymore are turned off, until it is imported again.

	The styles and the imports are kept apart by when they are added, as the effects and the event handlers don't
	necessarily run again after a reload. Theirs are kept until the new code adds something at the same stage.
*/

const STAGES = ["evaluate", "render", "later"];

const evaluating = []; // the modules that are running now, innermost last

const { cache } = emotion_css;

function stageOf(module)
{
	return evaluating.includes(module) ? "evaluate" : isRendering() ? "render" : "later";
}

function createGroup(replaced)
{
	const sheet = new cache.sheet.constructor({
		key: `${cache.key}-global`,
		nonce: cache.sheet.nonce,
		container: cache.sheet.container,
		speedy: cache.sheet.isSpeedy,
	});

	// the new styles come right after the ones that they replace
	sheet.before = replaced?.sheet.tags[replaced.sheet.tags.length - 1]?.nextSibling ?? null;

	return { sheet, inserted: {}, imports: new Set() };
}

/** Gives the group of the current stage. The one of the previous run is replaced when it is asked for the first time. */
function currentGroup(module)
{
	const groups = module.groups ??= {};
	const stage = stageOf(module);
	const previous = module.previous_groups?.[stage];

	if (!groups[stage] || groups[stage].is_old) {
		const old = groups[stage] ?? previous;
		groups[stage] = createGroup(old);
		if (old && !module.previous_groups) old.sheet.flush();
	}

	return groups[stage];
}

function addStyles(module, args)
{
	const { sheet, inserted } = currentGroup(module);
	const { sheet: main_sheet, inserted: main_inserted } = cache;

	// The classes that are made by emotion come after the global styles.
	if (!sheet.before?.isConnected) sheet.before = main_sheet.tags[0] ?? null;

	cache.sheet = sheet;
	cache.inserted = inserted;

	try {
		emotion_css.injectGlobal(...args);
	}
	finally {
		cache.sheet = main_sheet;
		cache.inserted = main_inserted;
	}

	setActive(module, !module.is_inactive);
}

function setActive(module, is_active)
{
	module.is_inactive = !is_active;

	for (const stage of STAGES) {
		for (const tag of module.groups?.[stage]?.sheet.tags ?? []) {
			// not by its attributes, as Firefox reads the text of the tag again when they change, and loses the added rules
			if (tag.sheet) tag.sheet.disabled = !is_active;
		}
	}
}

/** Turns the styles of the modules on or off, by whether they are still imported from somewhere. */
function refresh()
{
	if (evaluating.length) return;

	const used = new Set();

	const visit = module => {
		if (used.has(module)) return;
		used.add(module);
		for (const stage of STAGES) module.groups?.[stage]?.imports.forEach(visit);
	};

	const modules = Object.values(required_scripts);

	for (const module of modules) if (module.is_root) visit(module);

	for (const module of modules) {
		if (used.has(module) === Boolean(module.is_inactive)) setActive(module, used.has(module));
	}
}

/** Notes that a module is imported by another one, or is loaded directly if there is no importer. */
export function addImport(module, importer)
{
	if (importer) {
		currentGroup(importer).imports.add(module);
	}
	else if (!module.is_root) {
		// the modules that are loaded again to be updated are not the roots
		module.is_root = !Object.values(required_scripts)
			.some(x => STAGES.some(stage => x.groups?.[stage]?.imports.has(module)));
	}
	refresh();
}

/** Should be called before a module runs. */
export function beginModule(module)
{
	module.previous_groups = module.groups ?? {};
	module.groups = {};
	evaluating.push(module);
}

/** Should be called after the code of the module is evaluated, and before the components are updated. */
export function endEvaluation(module)
{
	const index = evaluating.lastIndexOf(module);
	if (index !== -1) evaluating.splice(index, 1);
}

/** Keeps the new styles if the run is successful, and the previous ones otherwise. */
export function endModule(module, is_successful)
{
	endEvaluation(module);

	const { groups, previous_groups } = module;
	const removed = is_successful ? previous_groups : groups;

	module.previous_groups = undefined;

	if (!is_successful) module.groups = previous_groups;

	for (const stage of STAGES) {
		if (!removed[stage]) continue;

		if (is_successful && stage !== "evaluate" && !groups[stage]) {
			groups[stage] = previous_groups[stage];
			groups[stage].is_old = true;
		}
		else {
			removed[stage].sheet.flush();
		}
	}

	refresh();
}

/** Replaces the content of a css file. */
export function setStylesheet(module, css)
{
	module.code = String(css);
	module.loaded = true;

	beginModule(module);
	addStyles(module, [module.code]);
	endModule(module, true);
}

export function isStylesheet(path)
{
	return /\.css(\?.*)?$/.test(path);
}

const emotions = new WeakMap();

/** Gives what a module gets when it imports emotion. Its global styles are replaced when the module runs again. */
export function emotionOf(module)
{
	if (!module) return emotion;

	if (!emotions.has(module)) {
		const scoped = { ...emotion, injectGlobal: (...args) => addStyles(module, args) };
		scoped.default = scoped;
		emotions.set(module, scoped);
	}

	return emotions.get(module);
}

/** The whole of `@emotion/css`. */
export const emotion = {
	...emotion_css,

	injectGlobal(...args) {
		const module = evaluating[evaluating.length - 1];

		if (module) addStyles(module, args);
		else emotion_css.injectGlobal(...args);
	},

	flush() {
		emotion_css.flush();

		for (const module of Object.values(required_scripts)) {
			for (const stage of STAGES) {
				const group = module.groups?.[stage];
				group?.sheet.flush();
				if (group) group.inserted = {};
			}
		}
	},
};

emotion.default = emotion;
