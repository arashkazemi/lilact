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
 * Runs the transpiled code of a module, and gives the value of its last expression.
 *
 * The function is made in the global scope, so the code only sees `module` and the globals. If `eval` was called here, the
 * code would also see the names of the library, which hide the globals of the page that have the same names.
 *
 * @ignore
 */
export const evaluate = (module, code) => makeEvaluator()(module, code);

let evaluator;

/** @ignore It is made when it is needed, as some of the security policies of the pages don't allow it. */
export function makeEvaluator() {
	try {
		return evaluator ??= globalThis.eval(`(function(module) { "use strict"; return eval(arguments[1]); })`);
	}
	catch(cause) {
		throw new Error(`The Content-Security-Policy of this page doesn't let Lilact run JSX in the browser. Add 'unsafe-eval' to its script-src, or bundle the code with lilact-bundler, that doesn't need it.`, { cause });
	}
}
