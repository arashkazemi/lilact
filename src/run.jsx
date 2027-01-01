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
 * Loading and running the code in the page: files, packages from other servers, and texts. JSX and TypeScript are transpiled on the way.
 */

import Lilact from "./lilact.jsx";
import { isEmpty, isThenable } from "./misc.jsx";
import { LAZY, MEMOIZED } from "./symbols.jsx";
import { replaceAllComponentInstances } from "./cache.jsx";
import { asError, traceError, scanBlockLabels, registerScript, forgetScript, locateSyntaxError, isTracedByBlock } from "./errors.jsx";
import { evaluate, makeEvaluator } from "./evaluate.js";
import { scheduleTypeCheck } from "./types.jsx";
import { addImport, beginModule, endEvaluation, endModule, setStylesheet, isStylesheet, emotionOf } from "./styles.jsx";

/** @ignore */
export function joinPaths(basePath, relativePath) {
	// a complete address, or a file that is imported by one
	if (/^(\w[\w+.-]*:|\/\/)/.test(relativePath)) return relativePath;
	if (/^\w[\w+.-]*:\/\//.test(basePath)) return new URL(relativePath, basePath).href;
	if (basePath.startsWith("//")) return new URL(relativePath, `https:${basePath}`).href.slice(6);

	const base = relativePath.startsWith("/") ? "/" : basePath;
	const absolute = base.startsWith("/");
	const parts = base.split("/").filter(Boolean);

	if (!base.endsWith("/")) {
		parts.pop();
	}

	for (const part of relativePath.split("/")) {
		if (!part || part === ".") continue;

		if (part === ".." && (absolute || parts.length && parts.at(-1) !== "..")) {
			parts.pop();
		} else {
			parts.push(part);
		}
	}

	return `${absolute ? "/" : ""}${parts.join("/")}`;
}

/*
* The path is only a fallback. An error that comes from an evaluated code is
* always reported where it is thrown.
*/
function report(value, path) {
	return traceError(value, path);
}

/** @ignore */
export const required_scripts = {};

function createModule(path, {
	code = ""
} = {}) {
	const module = {
		path,
		code: String(code),
		mappings: [],
		meta: {},
		exports: {},
		loaded: false,
		request: undefined,
		error: undefined,
	};

	required_scripts[path] = module;
	return module;
}

function loadModule(path, options = {}) {
	const object = Lilact.importObjectPaths?.[path];

	if (object) {
		return object === Lilact.emotion ? emotionOf(options.requirer) : object;
	}

	const name = path;
	if (options.requirer?.path) {
		path = joinPaths(options.requirer.path, path);
	}

	const loadAsync = Boolean(Lilact[LAZY]) ||
										Boolean(options.isLazy);

	const module = getOrCreateModule(path, {});
	const isImported = true; // addImport should not be called again by run

	addImport(module, options.requirer);
	if (options.requirer) module.is_in_react = options.requirer.is_react; // the JSX of an app of React usually doesn't import it

	// the files that import each other get what is exported until now
	if (module.is_running || module.loaded && !options.forceReload) {
		return module.exports;
	}

	if (path.startsWith("#")) {
		const element = document.getElementById(path.slice(1));

		if (!element) {
			throw report(
				new Error(`Required element not found (${path})`),
				path
			);
		}

		return run(
			element.textContent || "",
			path,
			{forceReload: options.forceReload, isImported}
		);
	}

	if (loadAsync) {
		Lilact[LAZY] = false;

		const request = !options.forceReload && module.request || loadAsyncResource(path, module, package_errors.get(name), options);
		return options.isWhole ? request : request.then(result => result?.default ?? result);
	}

	const isResolved = Lilact.resolver?.(path) != null;

	return run(
		sourceOf(path, package_errors.get(name)),
		path,
		{forceReload: options.forceReload || !isResolved, isImported}
	);
}

/** @ignore Gives the source of a module from the resolver, or loads it from the server. */
export function sourceOf(path, packageError) {
	const resolved = Lilact.resolver?.(path);
	if (resolved != null) return String(resolved);

	if (sources.has(path)) return takeSource(path);

	const request = new XMLHttpRequest();

	try {
		request.open("GET", path, false);
		request.send(null);
	} catch (value) {
		throw report(value, path);
	}

	if (request.status >= 200 && request.status < 300) return request.responseText;

	throw report(notLoaded(path, request.status || 0, packageError), path);
}

const notLoaded = (path, status, packageError) =>
	new Error(`Unable to load ${path}: HTTP ${status}${packageError ? `. It can't be imported as a package either: ${packageError.message}` : ""}`);

// The files that are loaded ahead. Each of them is used once, so a reload always goes to the server.
const sources = new Map();

function takeSource(path) {
	const source = sources.get(path);
	sources.delete(path);
	return source;
}

const imports = /(?:^|;)[ \t]*(?:import\s*(?!type\s+[\w{*])(?:[^"'`;()]*?\sfrom\s*)?|export\s[^"'`;()]*?\sfrom\s*)["']([^"'\n]+)["']/gm;
const importsOf = code => Array.from(code.matchAll(imports), x => x[1]);

// Whether the browser should load it: a name, that the import map of the page may have, or a module of another server, like a CDN.
function isPackage(name) {
	if (!/^(?:https?:)?\/\//.test(name)) return !/^(?:[./#]|\w[\w+.-]*:)/.test(name);
	return new URL(name, location.href).origin !== location.origin && !/\.(?:jsx|tsx?|css)(?:[?#]|$)/.test(name);
}

// The ones that the browser has loaded, and the errors of the ones that it couldn't.
const packages = new Set();
const package_errors = new Map();

const importFile = name => import(/* webpackIgnore: true */ /* @vite-ignore */ name);

async function loadPackage(name) {
	try {
		const module = await importFile(name);
		Lilact.importObjectPaths[name] ??= module;
		packages.add(name);
	} catch (error) {
		package_errors.set(name, error);
		return false;
	}

	if (name === "react" && !Lilact.foreign.createElement) {
		console.warn(`The "react" of the import map should be lilact.react.min.js, and its "lilact" should have the same address as the script of the page.`);
	}
	return true;
}

// Loads what a code imports, and what that imports, all at the same time. What can't be loaded is left to sourceOf, that reports it
// when it is really needed.
async function loadAhead(code, path, known) {
	await Promise.all(importsOf(code).map(async name => {
		if (Lilact.importObjectPaths?.[name]) return;

		const file = name.startsWith("#") ? name : joinPaths(path, name);

		if (isPackage(name) && Lilact.resolver?.(file) == null && await loadPackage(name)) return;
		await loadFileAhead(file, known);
	}));
}

async function loadFileAhead(path, known) {
	if (known.has(path) || required_scripts[path]) return;
	known.add(path);

	let code = path.startsWith("#") ? document.getElementById(path.slice(1))?.textContent : Lilact.resolver?.(path);
	if (code == null) {
		if (!/\.\w+$/.test(path)) return;

		const response = await fetch(path).catch(() => {});
		if (!response?.ok) return;

		code = await response.text();
		sources.set(path, code);
	}
	if (!isStylesheet(path)) await loadAhead(String(code), path, known);
}

const forgetSources = known => known.forEach(path => sources.delete(path));

// The libraries of React need its elements. Lilact's own ones are used in the files that import lilact, but not react.
function needsReactElements(code) {
	const { createElement } = Lilact.foreign;
	if (!createElement) return false;

	const names = importsOf(code);
	return names.includes("react") && Lilact.importObjectPaths.react?.createElement === createElement || !names.includes("lilact") && names.some(name => packages.has(name));
}


/**
 * Loads a module using Lilact's module loader.
 *
 * This function provides the runtime `require()` implementation used by
 * transpiled Lilact modules.
 *
 * @param {string} path - Module path or URL to load.
 * @param {object} [options] - Module-loading options.
 * @param {{path: string}} [options.requirer] - Module that requested this
 * resource.
 * @param {boolean} [options.isLazy=false] - Forces asynchronous loading.
 * @param {boolean} [options.forceReload=false] - Reloads the module even if
 * it has already been evaluated.
 * @returns {*} The module exports, or a Promise for asynchronous modules.
 * @throws {Error} If the module cannot be loaded or evaluated.
 */
export function require(path, options)
{
	if(!options || typeof options!=="object") options = {};

	const exports = loadModule(path, options);
	if(options.checkExport && !isThenable(exports)) checkExports(path, exports, options);
	return exports ?? (options.checkExport && {}); // a file that has only types
}

/** @ignore What `import()` becomes in the code that runs in the page. */
export async function importModule(requirer, name)
{
	name = String(name);
	if(!Lilact.importObjectPaths?.[name] && isPackage(name) && Lilact.resolver?.(joinPaths(requirer.path, name))==null) await loadPackage(name);
	return await loadModule(name, { requirer, isLazy: true, isWhole: true }) ?? {}; // a stylesheet, or a file that has only types
}

// Throws an error if an import names something that the other file doesn't export.
function checkExports(path, exports, { checkExport, requirer })
{
	const names = exports && /^(object|function)$/.test(typeof exports)? exports : {};
	const file = required_scripts[joinPaths(requirer?.path ?? "", path)];
	// a type can be imported and exported without the word "type"
	const isType = x=>/\.tsx?$/.test(file?.path) && RegExp(`\\b(type|interface)\\s+${x}\\b`).test(file.code);
	const missing = checkExport.find(x=>!(x in names) && !isType(x));
	if(missing===undefined) return;

	const all = Object.keys(names);
	const is_circular = file?.is_running;

	const error = new Error(is_circular
		? `"${path}" and this file import each other, so its "${missing}" isn't ready yet.`
		: `"${path}" doesn't export "${missing}".${all.length? ` It exports ${all.slice(0, 10).join(", ")}${all.length>10? ", ..." : ""}.` : ""}`);

	// Safari doesn't tell where it is thrown
	const begin = requirer?.meta.import_places?.[path]?.[missing];
	if(begin!==undefined) {
		const lines = requirer.code.slice(0, begin).split("\n");
		error.lilact_position = { path: requirer.path, line: lines.length-1, column: lines.at(-1).length, code: requirer.code };
	}
	throw error;
}


function exportEntries(value) {
	return value && typeof value === "object"
			? value
			: { default: value };
}

function isComponentEntity(value) {
	return typeof value === "function" || Boolean(value?.[MEMOIZED]);
}

function replaceReloadedExports(previousExports, nextExports) {
	if (!previousExports) return;

	const oldExports = exportEntries(previousExports);
	const newExports = exportEntries(nextExports);
	const replacements = [];

	for (const name of Object.keys(oldExports)) {
		if (isComponentEntity(oldExports[name]) && isComponentEntity(newExports[name])) {
			replacements.push([oldExports[name], newExports[name]]);
		}
	}

	replaceAllComponentInstances(replacements);
}


/**
 * Transpiles and evaluates JSX source code as a Lilact module.
 *
 * The source is registered under the supplied path, transpiled with source
 * mappings and runtime tracing enabled, evaluated in the global Lilact
 * runtime, and returned as module exports. Reloaded component exports are
 * compared with their previous versions to support hot loading. So are its
 * global styles: the ones that are added by `injectGlobal` of `@emotion/css`,
 * and the css files that are not imported anymore, are removed.
 *
 * If the path ends with `.ts` or `.tsx`, the code is TypeScript. Its types are removed, and are checked if `Lilact.debug` is
 * on. See {@link types.checkTypes}.
 *
 * If the path ends with `.css`, the code is a style sheet. It replaces what is
 * loaded before from the same path.
 *
 * @param {string} jsx - JSX or JavaScript source code to evaluate.
 * @param {string} [path=`InlineJSX-${Lilact.eval_num + 1}`] - Module path
 * used for caching, diagnostics, and source mapping.
 * @param {object} [options] - Evaluation options.
 * @param {boolean} [options.forceReload=false] - Forces dependent resources
 * to reload when they are required.
 * @returns {*} The evaluated module exports.
 * @throws {object} The description of the error, with `fileName` and `lineNumber`. See {@link errors.traceError}. The
 * components of the previous run remain in the page, and the next successful run updates them.
 *
 * @example
 * const { default: App } = Lilact.run(code, "app.jsx");
 * Lilact.render(Lilact.createElement(App), "#app");
 *
 * // later, with the changed code. The components in the page are updated and keep their state.
 * Lilact.run(changedCode, "app.jsx");
 */

export function run(
	jsx,
	path = `InlineJSX-${++Lilact.eval_num}`,
	options = {}
) {
	let module = required_scripts[path];

	if (isStylesheet(path)) {
		module ??= createModule(path);
		if (!options.isImported) addImport(module);
		setStylesheet(module, jsx);
		return undefined;
	}

	if (!module) {
		module = createModule(path, {
			code: jsx,
		});
	} else {
		module.path = path;
		module.code = String(jsx);
		module.mappings = [];
		module.exports = {};
		module.loaded = false;
		module.error = undefined;
		module.meta = {};
	}

	if (!options.isImported) addImport(module);

	module.is_react = needsReactElements(module.code) || module.is_in_react && !importsOf(module.code).includes("lilact");

	const script = registerScript({
		path,
		code: module.code,
		mappings: module.mappings,
	});

	let processed;

	try {
		makeEvaluator();
		processed = Lilact.transpileJSX(module.code, {
			path,
			sourceURL: script.name,
			mappings: module.mappings,
			meta: module.meta,
			factory: module.is_react ? "Lilact.foreign.createElement" : "createComponent",
			appendSourcemap: true,
			injectTraceLabels: true,
			produceCJS: true,
			addLocationProp: true,
			blocksInfo: Lilact.blocksInfo,
		});
	} catch (value) {
		forgetScript(script);
		throw transpileError(value, module);
	}

	scanBlockLabels(processed, path, script);
	beginModule(module);

	let isSuccessful = false;
	module.is_running = true;

	try {
		globalThis.Lilact = Lilact;
		globalThis.createComponent = Lilact.createComponent;
		globalThis.Fragment = Lilact.Fragment;

		const result = evaluate(module, processed);

		module.loaded = true;
		endEvaluation(module);

		const nextExports = isEmpty(module.exports)
		? result
		: module.exports;

		// The previous runs may have failed, or have exported nothing.
		const previousExports = module.last_exports;
		if (!isEmpty(module.exports)) module.last_exports = module.exports;

		replaceReloadedExports(previousExports, nextExports);
		isSuccessful = true;
		if (module.meta.tree) scheduleTypeCheck(path);

		return nextExports;
	} catch (value) {
		// A syntax error is thrown before any code is executed.
		if (value instanceof SyntaxError && !isTracedByBlock(value)) {
			forgetScript(script);

			try {
				module.meta.raiseUnclosed?.();
			} catch (error) {
				throw transpileError(error, module);
			}
			value.lilact_position = locateSyntaxError(processed, script);
		}

		const error = report(value, path);

		error.sourcePhase ??= "runtime";
		module.error = error;

		throw error;
	} finally {
		module.is_running = false;
		endModule(module, isSuccessful);
	}
}

function transpileError(value, module) {
	const error = asError(value);

	if (error.lilact_trace !== "parse") { // in Firefox, every error has these, and they are the ones of the library
		error.fileName = module.path;
		error.lineNumber = error.columnNumber = undefined;
	}
	error.lilact_source ??= { path: module.path, code: module.code };
	error.sourcePhase = "transpile";

	module.error = error;
	Lilact.error = error;

	return error;
}

function getOrCreateModule(path, options = {}) {
	return required_scripts[path] || createModule(path, options);
}

function loadAsyncResource(path, module, packageError, options)
{
	let source;

	try {
		const resolved = Lilact.resolver?.(path);

		if (resolved == null) {
			if (module.code && !module.loaded) {
				source = Promise.resolve(module.code);
			} else {
				source = fetch(path).then(response => {
					if (!response.ok) {
						throw report(notLoaded(path, response.status, packageError), path);
					}

					return response.text();
				});
			}
		} else {
			source = Promise.resolve(resolved);
		}
	} catch (value) {
		source = Promise.reject(report(value, path));
	}

	/*
	* Always convert the source to a promise. The promise is assigned to the
	* module before any caller can make another require() call.
	*/
	let request;

	request = Promise.resolve(source)
		.then(async sourceText => {
			module.code = String(sourceText);

			const known = new Set([path]);
			await loadAhead(module.code, path, known);
			try {
				return run(module.code, path, {...options, isImported: true});
			} finally {
				forgetSources(known);
			}
		})
		.catch(error => {
			module.error = report(error, path);
			throw module.error;
		})
		.finally(() => {
			/*
			* Do not remove a newer request accidentally if a future forceReload
			* request replaced this one.
			*/
			if (module.request === request) {
				module.request = undefined;
			}
		});

	module.request = request;
	return request;
}

/**
 * Makes a component whose code is loaded when it is first needed. A {@link accessories.Suspense} above it shows something in the meantime.
 *
 * The factory is called at once, so the file is loaded ahead.
 *
 * @param {Function} factory - Gives the component, the module that has it as its default export, or a promise of one of them.
 * @returns {Function} The component. If its code can't be loaded, the error is given to the error boundary above it.
 *
 * @example
 * const Page = lazy(() => import("./page.jsx"));
 *
 * const App = () => <Suspense fallback={<Spinner/>}><Page/></Suspense>;
 */
export function lazy(factory)
{
	let status = "pending";
	let result;

	Lilact[LAZY] = true;

	try {
		result = factory();
	} catch (error) {
		status = "error";
		result = error;
	} finally {
		Lilact[LAZY] = false;
	}

	if (Lilact.isThenable(result)) {
		result.then(
			value => {
				status = "success";
				result = value;
			},
			error => {
				status = "error";
				result = error;
			}
		);
	} else if (status !== "error") {
		status = "success";
	}

	function LazyComponent(props) {
		if (status === "pending" || status === "error") {
			throw result;
		}

		const Component = result?.default ?? result;
		return <Component {...props} />;
	}

	return LazyComponent;
}

function scriptTags()
{
	return Array.from(
		document.querySelectorAll('script[type="text/jsx"], script[type="text/tsx"]')
	).map(element => ({
		isTyped: element.type === "text/tsx",
		src: element.getAttribute("src"),
		content: element.textContent || "",
	}));
}

/**
 * Loads and evaluates every JSX script in the current document.
 *
 * This is done by itself when the script of Lilact is loaded by a page. For example, a single file that loads it from a CDN and has
 * its code in it is
 * [examples/cdn.html](https://github.com/arashkazemi/lilact/blob/HEAD/examples/cdn.html).
 *
 * External scripts are loaded through {@link require}. Inline scripts are
 * evaluated directly through {@link run}. Scripts are processed in document
 * order. All of the files that they import are loaded at the same time.
 *
 * @returns {Promise<void>} A promise that resolves after all scripts finish.
 * @throws {Error} If an external or inline script cannot be loaded or
 * evaluated.
 */

export async function runScripts() {
	const known = new Set();
	const scripts = scriptTags().map(script => ({ ...script, isReady: script.src ? loadFileAhead(script.src, known) : loadAhead(script.content, "", known) }));

	try {
		for (const script of scripts) {
			await script.isReady;

			if (script.src) {
				await require(script.src);
			} else if (script.content) {
				run(script.content, script.isTyped ? `InlineTSX-${++Lilact.eval_num}.tsx` : undefined);
			}
		}
	} finally {
		forgetSources(known);
	}
}

async function loadInspector() {
	if (globalThis.LILACT_INSPECTOR) return globalThis.LILACT_INSPECTOR;

	const address = import.meta.url.replace(/[?#].*$/, "").replace(/[^/]*$/, "lilact.inspector.min.js");
	try { await importFile(address); }
	catch { throw new Error(`The inspector of Lilact isn't at ${address}. Add import "lilact/inspector" to the code of the page instead.`); }
	return globalThis.LILACT_INSPECTOR;
}

/**
 * Opens the inspector: a panel that shows the components of the page, their props, states and hooks, and why they were drawn. If
 * `Lilact.debug` is on, <kbd>Ctrl</kbd> <kbd>Shift</kbd> <kbd>L</kbd> opens and closes it too.
 *
 * It is the file `lilact.inspector.min.js`, that is loaded from beside the script of Lilact. With a bundler that doesn't put it there,
 * import `lilact/inspector` once.
 *
 * @param {object} [options] - What a development environment can add to it, like `onOpenSource`. See `lilact/inspector`.
 * @returns {Promise<object>} The panel, with `selected`, `select`, `pick` and `close`.
 */
export async function openInspector(options) {
	return (await loadInspector()).open(options);
}

/** @ignore */
export async function toggleInspector() {
	(await loadInspector()).toggle();
}

/** @ignore It stays open when the page is loaded again. */
export function reopenInspector() {
	try { if (sessionStorage[`lilact-inspector:${location.pathname}`]) openInspector().catch(() => {}); } catch { /* the page isn't allowed to keep anything */ }
}
