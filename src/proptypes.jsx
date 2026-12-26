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

import Lilact from "./lilact.jsx";
import { isValidComponent } from "./misc.jsx";
import { MEMOIZED, TEXT } from "./symbols.jsx";

/*
	A checker is called like in prop-types: checker(props, propName, componentName, location, propFullName). It returns null, or an
	error if the prop is wrong. The messages are the same as there.
*/

const isMissing = x => x === null || x === undefined;

const isObject = x => typeof x === "object" && x !== null && !Array.isArray(x);

// null in a list is not an error of the list
const isFailed = x => x instanceof Error;

const typeName = x => x === null ? "null" : Array.isArray(x) ? "array" : typeof x;

// What Lilact can draw. The ones that don't draw anything are also accepted.
function isNode(x) {
	if (isMissing(x) || ["string", "number", "bigint", "boolean"].includes(typeof x)) return true;
	if (typeof x !== "object") return false;
	return isElement(x) || x[TEXT] !== undefined || typeof x[Symbol.iterator] === "function" && [...x].every(isNode);
}

const isElement = x => !x[MEMOIZED] && isValidComponent(x);

/**
 * Makes a checker, and its isRequired.
 *
 * @param {Function} findError - Receives the value and what is said about it, like "prop `size`" and "`Box`", and then what the
 * checker is called with. It returns an error, or nothing if the value is right. It isn't called if there is no value.
 */
function createChecker(findError) {
	const check = is_required => (props, propName, componentName, location = "prop", propFullName) => {
		const value = props[propName];
		const component = `\`${componentName || "<<anonymous>>"}\``;
		const place = `${location} \`${propFullName || propName}\``;

		if (isMissing(value)) {
			return is_required ? new Error(`The ${place} is marked as required in ${component}, but its value is \`${value}\`.`) : null;
		}
		return findError(value, place, component, componentName, location, propFullName || propName, props, propName) ?? null;
	};

	return Object.assign(check(false), { isRequired: check(true) });
}

/** Makes a checker for a type. What is in the value can also be checked. */
const createTypeChecker = (expected, isValid, findInside) => createChecker((value, place, component, ...rest) => {
	if (!isValid(value)) return new Error(`Invalid ${place} of type \`${typeName(value)}\` supplied to ${component}, expected ${expected}.`);
	return findInside?.(value, place, component, ...rest);
});

const createShapeChecker = (types, is_exact) => createTypeChecker("`object`", isObject, (value, place, component, ...rest) => {
	const extra = is_exact && Object.keys(value).find(key => !Object.hasOwn(types, key));
	if (extra) {
		return new Error(`Invalid ${place} key \`${extra}\` supplied to ${component}. Valid keys: ${JSON.stringify(Object.keys(types))}`);
	}
	return checkMembers(value, Object.keys(types), key => types[key], key => `.${key}`, ...rest);
});

// Returns the first error in the members of an array or an object.
function checkMembers(value, keys, checkerOf, pathOf, componentName, location, propFullName) {
	for (const key of keys) {
		const error = checkerOf(key)?.(value, key, componentName, location, propFullName + pathOf(key));
		if (isFailed(error)) return error;
	}
}

function createPropTypes() {
	const warnings = new Set;

	return {
		any: createChecker(() => null),
		array: createTypeChecker("`array`", Array.isArray),
		bool: createTypeChecker("`boolean`", x => typeof x === "boolean"),
		func: createTypeChecker("`function`", x => typeof x === "function"),
		number: createTypeChecker("`number`", x => typeof x === "number"),
		object: createTypeChecker("`object`", isObject),
		string: createTypeChecker("`string`", x => typeof x === "string"),
		symbol: createTypeChecker("`symbol`", x => typeof x === "symbol"),
		component: createTypeChecker("a component", isElement),
		element: createTypeChecker("a single element", isElement),
		elementType: createTypeChecker("a single element type", x => typeof x === "function" || typeof x === "string" || Boolean(x[MEMOIZED])),
		node: createTypeChecker("something that can be drawn", isNode),

		instanceOf: expected => createChecker((value, place, component) => {
			if (value instanceof expected) return;
			const name = value.constructor?.name || "<<anonymous>>";
			return new Error(`Invalid ${place} of type \`${name}\` supplied to ${component}, expected instance of \`${expected.displayName || expected.name || "<<anonymous>>"}\`.`);
		}),

		oneOf: values => createChecker((value, place, component) => {
			if (values.some(x => Object.is(x, value))) return;
			return new Error(`Invalid ${place} of value \`${String(value)}\` supplied to ${component}, expected one of [${values.map(String).join(", ")}].`);
		}),

		oneOfType: checkers => createChecker((value, place, component, componentName, location, propFullName, props, propName) => {
			if (checkers.some(check => !isFailed(check(props, propName, componentName, location, propFullName)))) return;
			return new Error(`Invalid ${place} supplied to ${component}, none of the allowed types matched.`);
		}),

		arrayOf: checker => createTypeChecker("an array", Array.isArray, (value, place, component, ...rest) =>
			checkMembers(value, value.keys(), () => checker, i => `[${i}]`, ...rest)),

		objectOf: checker => createTypeChecker("an object", isObject, (value, place, component, ...rest) =>
			checkMembers(value, Object.keys(value), () => checker, key => `.${key}`, ...rest)),

		shape: types => createShapeChecker(types, false),
		exact: types => createShapeChecker(types, true),

		/** Checks the props if Lilact.debug is on. Every message is shown only once. */
		checkPropTypes(types, values, location = "prop", componentName) {
			if (!Lilact.debug) return;

			for (const name of Object.keys(types ?? {})) {
				if (typeof types[name] !== "function") continue;

				let error;
				try { error = types[name](values ?? {}, name, componentName || "<<anonymous>>", location, name); }
				catch (e) { error = e; } // a mistake in a checker should not stop the page

				const message = isFailed(error) && `Warning: Failed ${location} type: ${error.message}`;
				if (!message || warnings.has(message)) continue;

				warnings.add(message);
				console.error(message);
			}
		}
	};
}

export const PropTypes = createPropTypes();
