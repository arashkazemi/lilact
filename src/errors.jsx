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
 * Showing the errors, with the place in the source where they happened. In the debug mode, the ones that nobody catches are shown in a dialog.
 */

/*
Lilact
Copyright (C) 2024-2026 Arash Kazemi <contact.arash.kazemi@gmail.com>
BSD-2-Clause
*/

import Lilact from "./lilact.jsx";
import { required_scripts } from "./run.jsx";
import { css } from "@emotion/css";

function number(value) {
	const result = value == null ? NaN : Number(value);
	return Number.isFinite(result) ? result : null;
}

function isObject(value) {
	return Object(value) === value;
}

/**
 * Gives an `Error` for anything that is thrown. An `Error` is returned as it is, and an object with an `error` member
 * gives that member.
 *
 * @param {any} value - What is thrown.
 * @returns {Error}
 */
export function asError(value) {
	if (value instanceof Error) return value;
	if (value?.error instanceof Error) return value.error;

	const error = new Error(
		value?.message == null
			? String(value)
			: String(value.message)
	);

	if (isObject(value)) {
		if (value.name) error.name = value.name;
		if (value.stack) error.stack = value.stack;

		for (const key of Object.keys(value)) {
			if (!(key in error)) error[key] = value[key];
		}
	}

	return error;
}

/*
 * Evaluated code
 *
 * Old code may still be running after a module is evaluated again (in a
 * timer, or because the new code has failed), so every evaluation has its own
 * name in the stack, and its source and mappings are kept for a while.
 */

const MAX_VERSIONS = 10;
const scripts = new Map();

/** @ignore */
export function registerScript(script) {
	const versions = [...scripts.values()].filter(x => x.path === script.path);
	const version = (versions.at(-1)?.version ?? 0) + 1;

	if (versions.length > MAX_VERSIONS) forgetScript(versions[0]);

	script.version = version;
	script.name = version === 1 ? script.path : `${script.path}?version=${version}`;
	scripts.set(script.name, script);

	return script;
}

/** @ignore */
export function forgetScript(script) {
	const { labels } = Lilact.blocksInfo;

	scripts.delete(script.name);

	for (const id of Object.keys(labels)) {
		if (labels[id].script === script) delete labels[id];
	}
}

/** @ignore Collects the positions of the labels that are put in the code by the transpiler. */
export function scanBlockLabels(code, path, script) {
	for (const match of String(code).matchAll(
		/LILACTBLOCK(\d+):(\d+),(\d+):([^*]+)\*\//gm
	)) {
		Lilact.blocksInfo.labels[match[1]] = {
			path,
			line: Number(match[2]),
			column: Number(match[3]),
			desc: match[4],
			script,
		};
	}
}

/** @ignore */
export const blocksInfo = {
	counter: 0,
	labels: {},
};

/*
 * Block traces
 *
 * The functions of the evaluated code pass what they throw to traceBlock. The
 * first one that does so is where the value is thrown.
 */

const traces = new WeakMap();
let thrown_primitive = null;

/** @ignore */
export function traceBlock(value, id) {
	if (!isObject(value)) {
		if (!thrown_primitive || thrown_primitive.value !== value) {
			thrown_primitive = { value, id };
			// an equal value may be thrown later from somewhere else
			NATIVE_TIMERS.setTimeout(() => { thrown_primitive = null; }, 0);
		}
		return value;
	}

	if (!traces.has(value)) traces.set(value, id);

	if (Object.isExtensible(value)) {
		value.lilact_trace = Lilact.transpilerConfig.enableLabelStack
			? [id, value.lilact_trace]
			: traces.get(value);
	}

	return value;
}

/** @ignore */
export function isTracedByBlock(value) {
	return isObject(value) ? traces.has(value) : thrown_primitive?.value === value;
}

function blockOf(value) {
	const id = isObject(value)
		? traces.get(value)
		: thrown_primitive?.value === value ? thrown_primitive.id : undefined;

	return Lilact.blocksInfo.labels[id];
}

/*
 * Locations
 */

/** Maps a position of the generated code to { path, line, column, code }. */
function mapLocation(script, line, column) {
	const { mappings, path, code } = script;

	let low = 0;
	let high = mappings.length;

	while (low < high) {
		const mid = (low + high) >> 1;
		const [l, c] = mappings[mid];

		if (l < line || (l === line && c <= column)) low = mid + 1;
		else high = mid;
	}

	const mapping = mappings[Math.max(0, low - 1)];
	if (!mapping) return { path, line, column, code };

	const [generatedLine, generatedColumn, sourceLine, sourceColumn, exact] = mapping;

	return {
		path,
		line: sourceLine,
		column: exact && line === generatedLine
			? sourceColumn + Math.max(0, column - generatedColumn)
			: sourceColumn,
		code,
	};
}

/** Finds the first evaluated code in the stack. */
function stackLocation(stack) {
	for (const text of String(stack ?? "").split(/\r?\n/)) {
		const match = text.match(/eval:\/(.*):(\d+):(\d+)\)?$/);
		if (!match) continue;

		let name = match[1];
		try { name = decodeURI(name); } catch {}

		const script = scripts.get(name) ?? { path: name.replace(/\?version=\d+$/, ""), mappings: [] };
		return mapLocation(script, match[2] - 1, match[3] - 1);
	}

	return null;
}

/*
 * Safari doesn't tell the name of the evaluated code. Its frames look like
 * `name@`, but the error has a line and a column that belong to the first
 * frame that is not native.
 */
function anonymousLocation(error, block) {
	const frame = String(error.stack ?? "")
		.split("\n")
		.find(text => !text.endsWith("[native code]"));

	const line = number(error.line ?? error.lineNumber);

	if (line === null || !/^[^@]*@(.* > (eval|Function).*)?$/.test(frame ?? "")) return null;

	const position = [line - 1, Math.max(0, (number(error.column ?? error.columnNumber) ?? 1) - 1)];

	return block?.script
		? mapLocation(block.script, ...position)
		: { path: null, line: position[0], column: position[1] };
}

function findLocation(value, error, runPath, elementLocation) {
	const { fileName, lineNumber, columnNumber, lilact_source, lilact_position } = error;

	if (error.name === "JSXParserError") {
		return { path: fileName, line: lineNumber, column: columnNumber, code: lilact_source?.code };
	}

	if (lilact_position) return lilact_position;

	const block = blockOf(value);

	return stackLocation(error.stack)
		?? anonymousLocation(error, block)
		?? (block && { ...block, code: block.script?.code })
		?? (elementLocation && {
			path: elementLocation[0],
			line: elementLocation[1],
			column: elementLocation[2],
			code: required_scripts[elementLocation[0]]?.code,
		})
		?? { path: lilact_source?.path ?? runPath };
}

/**
 * Finds the position in the generated code that the engine doesn't accept.
 * The error that eval throws doesn't tell it, but the event of a script
 * element does. The code is put in a function so it is never executed.
 *
 * @ignore
 */
export function locateSyntaxError(code, script) {
	const prefix = "function _(){";
	const frame = document.createElement("iframe");
	let location = null;

	const lines = code.split("\n");
	const locate = (line, column = -1) => {
		const text = lines[line] ?? "";

		location = mapLocation(script, line, column >= 0 && column <= text.length ? column : text.search(/\S|$/));
	};
	const listener = event => {
		event.preventDefault();
		event.stopImmediatePropagation();

		const line = event.lineno - 1;
		if (line >= 0) locate(line, event.colno - 1 - (line === 0 ? prefix.length : 0));
	};

	frame.hidden = true;
	document.documentElement.append(frame);

	// The frame hides the event from the listeners of the page, but Safari only gives the line in the page itself,
	// where the capturing listeners are called first.
	// In a closed frame (sandbox), the inner one can't be reached.
	for (const target of frame.contentDocument ? [frame.contentWindow, window] : [window]) {
		if (location) break;

		const element = target.document.createElement("script");
		element.textContent = `${prefix}${code}\n}`;

		target.addEventListener("error", listener, true);
		target.document.documentElement.append(element);
		target.removeEventListener("error", listener, true);
		element.remove();
	}

	frame.remove();

	// Safari hides the line in the frames that have a srcdoc. It is the last of the lines that are needed for having the same error.
	if (!location) {
		const messageOf = count => { try { new Function(prefix + lines.slice(0, count).join("\n")); } catch (error) { return error.message; } };
		const message = messageOf(lines.length);
		let low = message === messageOf(0) ? lines.length : 0, high = lines.length;

		while (high - low > 1) {
			const middle = low + high >> 1;
			if (messageOf(middle) === message) high = middle;
			else low = middle;
		}
		locate(high - 1);
	}
	return location;
}

const traced_errors = new WeakMap();

/**
 * Finds the source of an error, in the original JSX code.
 *
 * The description has these members:
 * - `name`, `message` and `stack` of the error
 * - `fileName`, `lineNumber` and `columnNumber`, or `null` if they are not known. They are counted from zero.
 * - `lilact_source`, that is the `path` and the `code` of the file
 * - `componentStack` and `componentStackLog`, if it has happened in a component
 * - `_error`, the error itself
 *
 * {@link run.run} throws this description too, and the last one is in `Lilact.error`.
 *
 * @param {any} value - What is thrown.
 * @param {string} [runPath] - The path to be reported if nothing else is known.
 * @param {Array} [elementLocation] - The [path, line, column] of the JSX
 * element that was being processed. It is used when the error doesn't come from
 * the evaluated code itself.
 * @returns {object} The description of the error. Lines and columns are counted
 * from zero.
 */
export function traceError(value, runPath, elementLocation) {
	if (value?.isTraced) return value;

	const error = asError(value);

	if (traced_errors.has(error)) {
		return Lilact.error = traced_errors.get(error);
	}

	const { path, line, column, code, desc } = findLocation(value, error, runPath, elementLocation);

	const result = {
		fileName: path || null,
		lineNumber: line ?? null,
		columnNumber: column ?? null,
		message:
			error.message == null
				? String(error)
				: String(error.message),
		name: error.name || "Error",
		stack: error.stack || null,
		lilact_source: path ? { path, code } : null,
		_error: error,
		isTraced: true,
	};

	if (desc) result.label = desc;

	traced_errors.set(error, result);

	return Lilact.error = result;
}

/** @ignore */
export function escapeHtml(value) {
	return String(value ?? "")
		.replaceAll("&", "&amp;")
		.replaceAll("<", "&lt;")
		.replaceAll(">", "&gt;")
		.replaceAll('"', "&quot;")
		.replaceAll("'", "&#39;");
}

function sourceExcerpt(code, line) {
	if (code == null || !Number.isFinite(line)) return null;

	const lines = String(code).split(/\r?\n/);

	return {
		before: lines[line - 1] ?? "",
		current: lines[line] ?? "",
		after: lines[line + 1] ?? "",
	};
}

/** @ignore */
export function showDialog(html) {
	const dialog = document.createElement("dialog");

	dialog.innerHTML = html;
	dialog.className = css(`
		background: #fff;
		text-shadow: 0 0 3px #fff;
		-backdrop-filter: blur(20px);
		border: 1px solid rgba(255,255,255,.25);
		border-radius: 5px;
		box-shadow: 0 10px 30px rgba(0,0,0,.35);
		overflow: auto;
		min-width: min(400px, 90vw);
		max-height: 90vh;
		width: 66%;

		red {
			color: #d00;
		}

		code {
			background: #0001;
			overflow: auto;
			padding: 10px;
			display: block;
			border-radius: 3px;
		}
	`);

	document.body.appendChild(dialog);

	if (typeof dialog.showModal === "function") {
		dialog.showModal();
	} else {
		dialog.setAttribute("open", "");
	}

	return dialog;
}

/**
 * Shows an error in a dialog, with its file, line, source and component stack. If `Lilact.debug` is on, it is
 * called for all the errors and rejections that are not caught. Call it yourself for the errors that you have caught.
 *
 * @param {any} eventOrError - The event of `error` or `unhandledrejection`, or what is thrown.
 * @returns {object} The description of the error. See {@link traceError}.
 *
 * @example
 * try { Lilact.run(code, "main.jsx"); } catch (error) { Lilact.globalErrorHandler(error); }
 */
export function globalErrorHandler(eventOrError) {
	let value = eventOrError;

	if (value instanceof PromiseRejectionEvent) value = value.reason;
	else if (value instanceof ErrorEvent && (value.error != null || isTracedByBlock(value.error))) value = value.error;

	const error = traceError(
		value,
		eventOrError?.fileName || eventOrError?.filename || null
	);

	const excerpt = sourceExcerpt(
		error.lilact_source?.code ?? required_scripts[error.fileName]?.code,
		error.lineNumber
	);

	const location = error.fileName
		? `At ${escapeHtml(error.fileName)}`
		: "";

	const line = Number.isFinite(error.lineNumber)
		? `: Line ${error.lineNumber + 1}`
		: "";

	const componentStack =
		error.componentStackLog ||
		error._error?.componentStackLog ||
		"";

	const dialog = showDialog(`
		<h3><red>Error!</red></h3>
		<b>${location}${line}</b><br><br>
		<b>${escapeHtml(error.name)}</b>:
		<span>${escapeHtml(error.message)}</span>
		<br><br>

		${
			excerpt
				? "<code><pre></pre><red><pre></pre></red><pre></pre></code>"
				: ""
		}

		${
			componentStack
				? `
					<br>
					Component Stack:
					<br>
					<code><pre>${escapeHtml(componentStack)}</pre></code>
				`
				: ""
		}
	`);

	if (excerpt) {
		const pre = dialog.querySelectorAll("pre");
		pre[0].innerText = excerpt.before;
		pre[1].innerText = excerpt.current;
		pre[2].innerText = excerpt.after;
	}

	return error;
}

/** The description of the last error. See {@link traceError}. It is available as `Lilact.error`. */
export let error = null;
