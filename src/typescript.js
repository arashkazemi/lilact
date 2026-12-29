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
	A parser for TypeScript and TSX. It makes a small tree for the type checker, and finds the types, so they can be
	replaced by spaces: the rest of the code stays on its line and column.

	It doesn't look for all the mistakes, as the engine finds the ones that remain. The nodes have a type (t), and their
	place in the code (begin and end).
*/

/**
 * Parses the code of a module.
 *
 * @param {string} code
 * @param {Function} raise - Throws an error, given its message and its index in the code.
 * @returns {{body: Array, used: Set, tested: Set, js: string}} The tree, and the code without the types.
 * @ignore
 */
export function parseTypeScript(code, raise)
{
	const PUNCTUATION = /\?\?=|\.\.\.|===|!==|\*\*=|<<=|&&=|\|\|=|=>|\?\?|\?\.(?!\d)|==|!=|<=|<<|\+\+|--|\+=|-=|\*=|\/=|%=|&=|\|=|\^=|\*\*|&&|\|\||[{}()[\];,<>=!~?:.+\-*/%&|^@#]/y;
	const SPACES = /(?:\s|\/\/.*|\/\*[^]*?\*\/)*/y;
	const NAME = /#?(?:[\w$\u0080-\uffff]|\\u\{?\w+\}?)+/y;
	const NUMBER = /0[xob][\da-f_]+n?|(?:\d[\d_]*\.?[\d_]*|\.\d[\d_]*)(?:e[+-]?[\d_]+)?n?/iy;
	// how the parameters and the type parameters of an arrow function can begin, after the bracket
	const PARAMETERS = new RegExp(`${SPACES.source}[^\\s<(\\d"'\`]`, "y");
	const TYPE_PARAMETERS = new RegExp(`${SPACES.source}(?:(?:const|in|out)\\s+)*${NAME.source}${SPACES.source}(?:[,=>]|extends\\b)`, "y");

	const STRING = /"(?:[^"\\\n]|\\[^])*"|'(?:[^'\\\n]|\\[^])*'/y;
	const REGEX = /\/(?:[^\\/[\n]|\\.|\[(?:[^\]\\\n]|\\.)*\])+\/\w*/y;
	const CLOSING_ARROW = />[>=]*/y;
	const PREFIX = /^(?:[!~+-]|\+\+|--|typeof|void|delete|await)$/;
	const MODIFIER = /^(?:public|private|protected|override|abstract|readonly|declare)$/;

	const precedence = {};
	["??", "||", "&&", "|", "^", "&", "== != === !==", "< > <= >= in instanceof as satisfies", "<< >> >>>", "+ -", "* / %", "**"]
		.forEach((names, i)=>names.split(" ").forEach(x=>{ precedence[x] = i+1; }));

	// the current token, and the end of the previous one
	let pos = 0, start = 0, end = 0, text = "", kind = "", has_endline = false;

	const edits = [];          // what is replaced: [begin, end, text]
	const not_arrows = new Set; // the parentheses that don't begin a function
	const used = new Set;       // the names that are used as values. the imports of the others are removed.
	const tested = new Set;     // the ones that are used alone, not only like name.property
	const imports = [], local_exports = [];

	class Mismatch { index = start; constructor(message) { this.message = message; } } // it is thrown often, and an Error takes long to make

	const fail = message=>{ throw new Mismatch(message ?? (text? `Unexpected ${text}` : "Unexpected end of the code")); };

	const match = re=>{ re.lastIndex = pos; return re.exec(code)?.[0]; };

	function next()
	{
		end = pos;
		pos += match(SPACES).length;
		has_endline = code.slice(end, pos).includes("\n");
		start = pos;

		const c = code[pos];
		if(c===undefined) { text = ""; kind = "end"; return; }
		if(c==="`") { text = c; kind = "template"; pos++; return; }

		if(c==='"' || c==="'") { kind = "string"; text = match(STRING); }
		else if((text = /[\d.]/.test(c) && match(NUMBER))) kind = "number";
		else if((text = match(NAME))) kind = "name";
		else { kind = "punctuation"; text = match(PUNCTUATION); }

		if(!text) { text = c; fail(); }
		pos += text.length;
	}

	const is = x=>text===x && kind!=="string";
	const isName = ()=>kind==="name";
	const eat = x=>is(x) && (next(), true);
	const need = x=>eat(x) || fail();
	const take = ()=>{ const x = text; next(); return x; };
	const name = ()=>isName()? take() : fail();
	const save = ()=>[pos, start, end, text, kind, has_endline, edits.length];
	const restore = s=>{ [pos, start, end, text, kind, has_endline] = s; edits.length = s[6]; };
	const node = (t, begin, props)=>({ t, begin, end, ...props }); // the props are parsed before it is called

	// Tells something about the code after this token.
	const peek = (test, skip = next)=>{ const s = save(); try { skip(); return test(); } finally { restore(s); } };

	// Tries something that may not be what it looks like.
	function attempt(parse)
	{
		const s = save();
		try {
			const result = parse();
			if(result) return result;
		}
		catch(e) {
			if(!(e instanceof Mismatch)) throw e;
		}
		restore(s);
	}

	const edit = (begin, end, text = "")=>{ edits.push([begin, end, text]); };

	// Parses something that is removed from the code.
	function remove(parse, text)
	{
		const begin = start, { length } = edits;
		const result = parse();
		edits.length = length;
		edit(begin, end, text);
		return result;
	}

	function list(close, parse)
	{
		const items = [];
		while(!is(close)) {
			items.push(parse());
			if(!eat(",") && !is(close)) fail();
		}
		return items;
	}


	// Types

	function template(parse)
	{
		const parts = [];
		for(;;) {
			const c = code[pos++];
			if(c===undefined) fail("Unterminated string");
			if(c==="\\") pos++;
			else if(c==="`") { next(); return parts; }
			else if(c==="$" && code[pos]==="{") { pos++; next(); parts.push(parse()); if(!is("}")) fail(); }
		}
	}

	function skipBrackets()
	{
		const close = { "{": "}", "[": "]", "(": ")" }[text] ?? fail();
		next();
		while(!is(close)) {
			if(kind==="end") fail();
			if(kind==="template") template(type);
			else if(kind==="punctuation" && "{[(".includes(text)) skipBrackets();
			else next();
		}
		next();
	}

	function typeArguments()
	{
		need("<");
		const args = list(">", type);
		pos = start+1; // the next one may be a part of >>
		next();
		return args;
	}

	function typeParameters()
	{
		if(!eat("<")) return;
		const params = list(">", ()=>{
			while(/^(const|in|out)$/.test(text) && peek(isName)) next();
			return { name: name(), extends: eat("extends") && type(), default: eat("=") && type() };
		});
		next();
		return params;
	}

	function signature(begin = start)
	{
		return node("function type", begin, { type_params: typeParameters(), params: parameters(), returns: (eat(":") || eat("=>")) && type() });
	}

	function members()
	{
		const type_node = node("object type", start, { members: [] });
		need("{");
		while(!eat("}")) {
			const begin = start;
			while(/^(readonly|get|set|static|[+-])$/.test(text) && peek(()=>isName() || kind==="string" || is("["))) next();

			if(is("[") && peek(()=>is(":") || is("in"), ()=>{ next(); next(); })) {
				next(); next();
				if(eat("in")) type_node.is_open = true;
				else next();
				type();
				if(eat("as")) type();
				need("]");
				if(is("+") || is("-")) next();
				eat("?");
				const value = eat(":") && type();
				if(!type_node.is_open) type_node.index = value;
			}
			else if(is("(") || is("<")) (type_node.calls ??= []).push(signature());
			else if(is("new") && peek(()=>is("(") || is("<"))) { next(); signature(); type_node.is_open = true; }
			else {
				if(is("[")) type_node.is_open = true;
				const key = propertyName();
				const optional = eat("?");
				type_node.members.push(node("member", begin, { name: key, optional, type: is("(") || is("<")? signature() : eat(":") && type() }));
			}
			if(!eat(",") && !eat(";") && !is("}") && !has_endline) fail();
		}
		type_node.end = end;
		return type_node;
	}

	// Whether the arguments of a type begin here. The << in Name<<T>() => T> is two of them.
	function isAngle()
	{
		if(is("<<")) { text = "<"; pos = start+1; }
		return is("<");
	}

	function primaryType()
	{
		const begin = start;

		if(is("(")) {
			// (a) => b, but not the end of what an arrow function returns: (): ((a) => b) => ...
			if(peek(()=>is(")") || is("...") || is("{") || is("[") || isName()) && peek(()=>is("=>"), skipBrackets)) return signature();
			next();
			const inner = type();
			need(")");
			return inner;
		}
		if(is("<")) return signature();
		if(is("{")) return members();
		if(is("[")) {
			next();
			const items = list("]", ()=>{
				const rest = eat("...");
				if(isName() && peek(()=>is(":") || is("?") && peek(()=>is(":")))) next();
				let optional = eat("?");
				eat(":");
				const item = type();
				optional = eat("?") || optional;
				return { type: item, optional, rest };
			});
			next();
			return node("tuple type", begin, { items });
		}
		if(kind==="template") { template(type); return node("name type", begin, { name: "string" }); }
		if(kind==="string" || kind==="number" || is("-")) {
			const sign = eat("-")? -1 : 1;
			const value = kind==="string"? unquote(take()) : sign*parseFloat(take().replace(/_/g, ""));
			return node("literal type", begin, { value });
		}
		if(!isName()) fail();

		if((is("abstract") || is("new")) && peek(()=>is("new") || is("(") || is("<"))) { next(); eat("new"); signature(); return node("any type", begin); }
		if(/^(keyof|unique|readonly|infer|asserts)$/.test(text) && peek(()=>!has_endline && (kind!=="punctuation" || /^[{[(]$/.test(text)))) {
			const operator = take();
			const inner = suffixedType();
			if(operator==="infer" && is("extends")) attempt(()=>{ next(); type(true); return is_in_condition || !is("?"); });
			return operator==="readonly"? inner : operator==="asserts"? node("guard type", begin, { is_void: true }) : node(operator==="keyof"? "keyof type" : "any type", begin, { type: inner });
		}
		if(is("typeof") || is("import")) {
			const is_import = is("import");
			next();
			if(is_import || is("import")) { eat("import"); skipBrackets(); while(eat(".")) next(); if(isAngle()) typeArguments(); return node("any type", begin); }
			const path = [take()];
			while(eat(".")) path.push(take());
			if(isAngle() && !has_endline) typeArguments();
			return node("typeof type", begin, { path });
		}

		let full = take();
		while(eat(".")) full += "."+take();
		if(is("is") && !has_endline) { next(); type(); return node("guard type", begin); }
		if(/^(true|false|null|undefined)$/.test(full)) return node("literal type", begin, { value: { true: true, false: false, null: null }[full] });
		return node("name type", begin, { name: full, args: isAngle() && !has_endline? typeArguments() : [] });
	}

	function suffixedType()
	{
		const begin = start;
		let result = primaryType();
		while(is("[") && !has_endline) {
			next();
			if(eat("]")) result = node("array type", begin, { item: result });
			else { const index = type(); need("]"); result = node("index type", begin, { object: result, index }); }
		}
		return result;
	}

	function combinedType(operator, parse)
	{
		const begin = start;
		eat(operator);
		const types = [parse()];
		while(eat(operator)) types.push(parse());
		return types.length===1? types[0] : node(operator==="|"? "union type" : "intersection type", begin, { types });
	}

	let is_in_condition = false; // directly after the extends of a conditional type

	function type(is_condition)
	{
		const begin = start;
		const was_in_condition = is_in_condition;
		let result;

		is_in_condition = is_condition===true;
		try { result = combinedType("|", ()=>combinedType("&", suffixedType)); }
		finally { is_in_condition = was_in_condition; }

		if(is_condition===true || has_endline || !eat("extends")) return result;
		type(true); need("?"); type(); need(":"); type();
		return node("any type", begin);
	}

	const annotation = ()=>is(":")? remove(()=>{ next(); return type(); }) : undefined;
	const removedTypeParameters = ()=>is("<")? remove(typeParameters) : undefined;
	const removedTypeArguments = ()=>remove(typeArguments);


	// Patterns and functions

	function pattern()
	{
		const begin = start;

		if(eat("{")) {
			const items = list("}", ()=>{
				const begin = start;
				if(eat("...")) return { rest: true, target: pattern() };
				const is_name = isName();
				const key = propertyName();
				const target = eat(":")? pattern() : is_name? node("name", begin, { name: key }) : fail();
				return { name: key, begin, target, default: eat("=") && assignment() };
			});
			next();
			return node("object pattern", begin, { items });
		}
		if(eat("[")) {
			const items = [];
			while(!eat("]")) {
				if(eat(",")) { items.push(null); continue; }
				items.push({ rest: eat("..."), target: pattern(), default: eat("=") && assignment() });
				if(!eat(",") && !is("]")) fail();
			}
			return node("array pattern", begin, { items });
		}
		return node("name", begin, { name: name() });
	}

	// It returns undefined for the computed ones.
	function propertyName()
	{
		if(eat("[")) { const inner = assignment(); need("]"); return inner.t==="literal"? String(inner.value) : undefined; }
		if(kind==="punctuation" || kind==="end" || kind==="template") fail();
		return kind==="string"? unquote(take()) : take();
	}

	function parameters()
	{
		const params = [];
		need("(");
		while(!eat(")")) {
			decorators();
			if(is("this")) { remove(()=>{ next(); if(eat(":")) type(); eat(","); }); continue; }

			const begin = start;
			let is_property = false;
			while(MODIFIER.test(text) && peek(()=>isName() || is("{") || is("["))) { remove(next); is_property = true; }

			const rest = eat("...");
			const target = pattern();
			const optional = is("?") && (remove(next), true);
			const type_node = annotation();
			params.push(node("param", begin, { target, rest, optional, is_property, type: type_node, default: eat("=") && assignment() }));
			if(!eat(",") && !is(")")) fail();
		}
		return params;
	}

	const functionBody = ()=>is("{")? block() : assignment();

	function arrow(is_in_condition, props)
	{
		if(not_arrows.has(start) || !match(is("(")? PARAMETERS : TYPE_PARAMETERS)) return;
		const begin = start;

		const result = attempt(()=>{
			const type_params = removedTypeParameters();
			const open = start;
			const params = parameters();
			const close = end-1;
			const returns = annotation();

			if(!is("=>") || has_endline) return;

			// the parenthesis should be on the same line as async
			if(props?.is_async && code.slice(begin, open).includes("\n")) {
				edits.find(x=>x[0]===begin)[2] = "(";
				edit(open, open+1);
			}

			// the arrow should be on the same line as the parenthesis before it
			if(returns && code.slice(close, end).includes("\n")) {
				edits.pop();
				edit(close, end-1);
				edit(end-1, end, ")");
			}
			next();
			const body = functionBody();
			return !(returns && is_in_condition && !is(":")) && node("function", begin, { is_arrow: true, type_params, params, returns, body, ...props });
		});

		if(!result) not_arrows.add(begin);
		return result;
	}

	// A function that has no body is only a declaration.
	function func(props)
	{
		const begin = start;
		need("function");
		const is_generator = eat("*");
		const name_begin = start;
		const fn_name = isName()? take() : undefined;
		return Object.assign(method(), { begin, name: fn_name, name_begin, is_generator, has_own_this: true, ...props });
	}

	function method(has_properties)
	{
		const begin = start;
		const type_params = removedTypeParameters(), params = parameters(), returns = annotation();
		const properties = has_properties? params.filter(x=>x.is_property).map(x=>x.target.name) : [];
		const body = is("{")? block(properties) : undefined;
		return node("function", begin, { type_params, params, returns, body });
	}

	function decorators()
	{
		while(eat("@")) { if(is("(")) primary(); else operand(); }
	}


	// Expressions

	function expression()
	{
		const begin = start;
		const items = [assignment()];
		while(eat(",")) items.push(assignment());
		return items.length===1? items[0] : node("sequence", begin, { items });
	}

	function assignment(is_in_condition)
	{
		const begin = start;

		if(is("yield")) {
			next(); eat("*");
			return node("yield", begin, { value: has_endline || /^[)\]};,:]?$/.test(text)? undefined : assignment() });
		}
		if(is("async") && peek(()=>!has_endline && (is("(") || is("<") || isName() && peek(()=>is("=>"))))) {
			const result = attempt(()=>{
				next();
				if(!isName()) return arrow(is_in_condition, { is_async: true, begin });
				return singleArrow(begin, { is_async: true });
			});
			if(result) return result;
		}
		if(is("(") || is("<")) {
			const result = arrow(is_in_condition);
			if(result) return result;
		}
		if(isName() && peek(()=>is("=>") && !has_endline)) return singleArrow(begin);

		const left = binary(1);

		if(eat("?")) {
			const yes = assignment(true);
			need(":");
			return node("condition", begin, { test: left, yes, no: assignment(is_in_condition) });
		}
		const operator = is(">")? operatorAt() : text;
		if(kind!=="punctuation" || !/^(?:[+\-*/%&|^]|\*\*|<<|>>>?|&&|\|\||\?\?)?=$/.test(operator)) return left;

		pos = start+operator.length;
		next();
		return node("assignment", begin, { operator, left, right: assignment(is_in_condition) });
	}

	function singleArrow(begin, props)
	{
		const params = [node("param", start, { target: node("name", start, { name: name() }) })];
		need("=>");
		const body = functionBody();
		return node("function", begin, { is_arrow: true, params, body, ...props });
	}

	const operatorAt = ()=>{ CLOSING_ARROW.lastIndex = start; return CLOSING_ARROW.exec(code)[0]; };

	function binary(level)
	{
		const begin = start;
		let left = operand();

		for(;;) {
			const operator = is(">")? operatorAt() : text;
			const own = kind==="string"? 0 : precedence[operator];
			if(!own || own<level || !Object.hasOwn(precedence, operator)) return left;

			if(operator==="as" || operator==="satisfies") {
				if(has_endline) return left;
				left = remove(()=>{
					next();
					if(eat("const")) return node("as", begin, { value: left, is_const: true });
					const type_node = type();
					return node("as", begin, { value: left, type: type_node, is_check: operator==="satisfies" });
				});
				continue;
			}
			pos = start+operator.length;
			next();
			const right = binary(own+1);
			left = node("binary", begin, { operator, left, right });
		}
	}

	function operand()
	{
		const begin = start;

		if(kind!=="string" && PREFIX.test(text)) {
			const operator = take();
			const value = operand();
			return node("unary", begin, { operator, value });
		}

		let left = primary();

		for(;;) {
			if(is("!") && !has_endline) { remove(next); left = node("nonnull", begin, { value: left }); }
			else if((is("++") || is("--")) && !has_endline) { next(); left = node("unary", begin, { operator: "++", value: left }); }
			else if(is(".") || is("?.")) {
				const is_optional = eat("?.") || !eat(".");
				if(is_optional && !isName()) { left.is_optional = true; continue; }
				const name_begin = start;
				const property = name();
				left = node("member", begin, { object: left, name: property, name_begin, is_optional: is_optional || left.is_optional });
			}
			else if(is("[")) { next(); const index = expression(); need("]"); left = node("index", begin, { object: left, index, is_optional: left.is_optional }); }
			else if(is("(")) { const args = callArguments(); left = node("call", begin, { callee: left, args, is_optional: left.is_optional }); }
			else if(kind==="template") { template(expression); left = node("unknown", begin, { items: [left] }); }
			else if(is("<")) {
				const type_args = attempt(()=>{
					const args = removedTypeArguments();
					return (is("(") || kind==="template" || kind==="end" || has_endline || kind==="punctuation" && !/^[<\-+/{[!~]/.test(text)) && args;
				});
				if(!type_args) return left;
				if(!is("(")) continue;
				const args = callArguments();
				left = node("call", begin, { callee: left, type_args, args });
			}
			else return left;
		}
	}

	function callArguments()
	{
		need("(");
		const args = list(")", spreadable);
		next();
		return args;
	}

	function spreadable()
	{
		const begin = start;
		if(!eat("...")) return assignment();
		const value = assignment();
		return node("spread", begin, { value });
	}

	function primary()
	{
		const begin = start;

		if(kind==="template") { const items = template(expression); return node("template", begin, { items }); }
		if(kind==="string") { const value = unquote(take()); return node("literal", begin, { value }); }
		if(kind==="number") { const x = take(); return node("literal", begin, { value: x.endsWith("n") && !/^0x/i.test(x)? undefined : Number(x.replace(/_/g, "")) }); }

		if(isName()) {
			switch(text) {
			case "function": return func();
			case "async": if(peek(()=>is("function") && !has_endline)) { next(); return func({ is_async: true, begin }); } break;
			case "class": return classBody();
			case "new": {
				next();
				if(eat(".")) { next(); return node("unknown", begin, { items: [] }); }
				let callee = primary();
				for(;;) {
					if(eat(".")) callee = node("member", begin, { object: callee, name_begin: start, name: name() });
					else if(is("[")) { next(); expression(); need("]"); callee = node("unknown", begin, { items: [callee] }); }
					else break;
				}
				const type_args = is("<")? removedTypeArguments() : undefined;
				const args = is("(")? callArguments() : [];
				return node("new", begin, { callee, type_args, args });
			}
			case "true": case "false": case "null": { const value = { true: true, false: false, null: null }[take()]; return node("literal", begin, { value }); }
			case "import": next(); if(eat(".")) next(); return node("unknown", begin, { items: [] });
			}
			const value = take();
			used.add(value);
			if(!is(".")) tested.add(value);
			return node("name", begin, { name: value });
		}

		switch(text) {
		case "(": { next(); const inner = expression(); need(")"); return inner; }
		case "[": {
			next();
			const items = [];
			while(!eat("]")) {
				if(eat(",")) { items.push(undefined); continue; }
				items.push(spreadable());
				if(!eat(",") && !is("]")) fail();
			}
			return node("array", begin, { items });
		}
		case "{": return object();
		case "<": { const element = jsx(); next(); return element; }
		case "@": decorators(); return classBody();
		case "/": case "/=": pos = start; text = match(REGEX) ?? fail(); pos += text.length; next(); return node("unknown", begin, { items: [] });
		}
		fail();
	}

	function object()
	{
		const begin = start;
		next();
		const items = list("}", ()=>{
			const begin = start;
			if(eat("...")) { const value = assignment(); return node("spread", begin, { value }); }

			let accessor;
			while(/^(async|get|set)$/.test(text) && peek(()=>kind!=="punctuation" || /^[[*]$/.test(text))) accessor = take();
			const is_generator = eat("*");
			const is_name = isName();
			const key = propertyName();
			let value;
			if(is("(") || is("<")) {
				value = Object.assign(method(), { is_async: accessor==="async", is_generator });
				if(accessor==="get" || accessor==="set") value = node("unknown", begin, { items: [value] });
			}
			else if(eat(":")) value = assignment();
			else if(!is_name) fail();
			else {
				value = node("name", begin, { name: key });
				used.add(key);
				if(eat("=")) assignment();
			}
			return node("property", begin, { name: key, value });
		});
		next();
		return node("object", begin, { items });
	}

	// It stops right after the element, as what follows can be a text.
	function jsx()
	{
		const begin = start;
		const close = props=>{ pos = start+1; end = pos; return node("jsx", begin, props); };

		const tagName = ()=>{
			const begin = start;
			if(isName()) next();
			while(kind==="punctuation" && /^(\.|--?|:|-=)$/.test(text)) { next(); if(isName() || kind==="number") next(); }
			return node("tag", begin, { name: code.slice(begin, end) });
		};
		const braces = parse=>{ next(); const value = parse(); if(!is("}")) fail(); return value; };

		next();
		const tag = tagName();
		used.add(tag.name.split(".")[0]);
		const type_args = is("<")? removedTypeArguments() : undefined;
		const attributes = [], children = [];

		while(!is(">") && !is("/")) {
			if(is("{")) { attributes.push(braces(spreadable)); next(); }
			else if(isName()) {
				const attribute = tagName();
				attribute.t = "attribute";
				if(is("=")) {
					pos += match(SPACES).length;
					const c = code[pos];
					if(c==='"' || c==="'") {
						const begin = pos;
						pos = code.indexOf(c, pos+1)+1 || fail("Unterminated string");
						next();
						attribute.value = node("literal", begin, { value: code.slice(begin+1, end-1) });
					}
					else { next(); attribute.value = is("{")? braces(expression) : jsx(); next(); }
				}
				attributes.push(attribute);
			}
			else fail();
		}

		const props = { tag, type_args, attributes, children };
		if(eat("/")) return is(">")? close(props) : fail();
		pos = start+1;

		for(let text_begin = pos;;) {
			const c = code[pos];
			if(c===undefined) { start = begin; fail(`Unclosed tag <${tag.name}>`); }
			if(c!=="{" && c!=="<") { pos++; continue; }
			if(/\S/.test(code.slice(text_begin, pos))) children.push({ t: "literal", begin: text_begin, end: pos, value: "" });
			if(c==="{") { next(); const child = braces(()=>is("}")? undefined : is("...")? spreadable() : expression()); if(child) children.push(child); }
			else {
				next();
				if(peek(()=>is("/"))) {
					next(); next();
					const closing = tagName();
					if(!is(">")) fail();
					if(closing.name!==tag.name) { start = begin; fail(`Unclosed tag <${tag.name}>`); }
					return close(props);
				}
				children.push(jsx());
			}
			text_begin = pos;
		}
	}

	function classBody()
	{
		const begin = start, items = [];
		need("class");
		const name_begin = start;
		const class_name = isName() && !is("extends") && !is("implements")? take() : undefined;
		const type_params = removedTypeParameters();
		let parent, parent_args;
		if(eat("extends")) { parent = operand(); if(is("<")) parent_args = removedTypeArguments(); }
		if(is("implements")) remove(()=>{ do { next(); type(); } while(is(",")); });
		need("{");

		while(!eat("}")) {
			if(eat(";")) continue;
			decorators();

			const begin = start, { length } = edits;
			const isMember = ()=>kind!=="punctuation" || /^[[{*]$/.test(text);
			const modifiers = [];
			while(/^(static|async|get|set|accessor)$/.test(text) || MODIFIER.test(text)) {
				if(!peek(isMember)) break;
				modifiers.push(text);
				if(MODIFIER.test(text)) remove(next);
				else next();
			}
			const has = x=>modifiers.includes(x);
			let is_declared = has("declare") || has("abstract");

			if(is("{")) { items.push({ t: "field", value: block() }); continue; } // static { ... }

			const is_generator = eat("*");
			if(is("[") && peek(()=>is(":"), ()=>{ next(); next(); })) { next(); next(); next(); type(); need("]"); annotation(); is_declared = true; items.push({ t: "index" }); }
			else {
				const member = { name: propertyName(), is_static: has("static"), accessor: has("get")? "get" : has("set")? "set" : undefined };
				if(is("?")) member.optional = true;
				if(is("?") || is("!")) remove(next);
				if(is("(") || is("<")) {
					const value = Object.assign(method(member.name==="constructor"), { is_async: has("async"), is_generator });
					is_declared ||= !value.body;
					items.push(node("method", begin, { ...member, value }));
				}
				else {
					const type_node = annotation();
					items.push(node("field", begin, { ...member, type: type_node, value: eat("=") && assignment() }));
				}
			}
			if(is_declared) { eat(";"); edits.length = length; edit(begin, end, ";"); }
		}
		return node("class", begin, { name: class_name, name_begin, type_params, parent, parent_args, items });
	}


	// Statements

	function block(properties = [])
	{
		const begin = start, items = [];
		need("{");
		let after = end; // the properties that are parameters of the constructor are set here
		while(!is("}")) {
			const is_super = is("super");
			items.push(statement());
			if(is_super) after = end;
		}
		if(properties.length) edit(after, after, ";"+properties.map(x=>`this.${x}=${x};`).join(""));
		next();
		return node("block", begin, { items });
	}

	function variables()
	{
		const begin = start, keyword = take(), items = [];
		do {
			const begin = start;
			const target = pattern();
			if(is("!")) remove(next);
			const type_node = annotation();
			const loop = (is("of") || is("in")) && take();
			items.push(node("variable", begin, { target, type: type_node, loop, value: loop? expression() : eat("=") && assignment() }));
		} while(eat(","));
		return node("variables", begin, { keyword, items });
	}

	function enumeration()
	{
		const begin = start, items = [];
		eat("const");
		need("enum");
		const name_begin = start, enum_name = name();
		need("{");
		const { length } = edits;
		const endlines = (a, b)=>code.slice(a, b).replace(/[^\n]/g, "");
		let out = `var ${enum_name};(function(${enum_name}){let _=-1;`, last = begin;

		while(!is("}")) {
			const begin = start, key = propertyName(), quoted = JSON.stringify(key);
			let value, js = "_+1";
			if(eat("=")) {
				value = assignment();
				js = code.slice(value.begin, value.end);
				if(value.t!=="literal") js = js.replace(/[."'`]?[A-Za-z_$][\w$]*/g, x=>items.some(y=>y.name===x)? `${enum_name}.${x}` : x);
			}
			items.push(node("enum member", begin, { name: key, value }));
			out += `${endlines(last, begin)}_=${enum_name}[${quoted}]=${js};if(typeof _=="number")${enum_name}[_]=${quoted};`;
			last = begin;
			if(!eat(",") && !is("}")) fail();
		}
		next();
		edits.length = length;
		edit(begin, end, `${out}${endlines(last, end)}})(${enum_name}||(${enum_name}={}));`);
		return node("enum", begin, { name: enum_name, name_begin, items });
	}

	// The names in the brackets of import and export.
	function moduleNames()
	{
		need("{");
		const names = list("}", ()=>{
			const begin = start;
			const is_type = is("type") && peek(()=>!is(",") && !is("}") && (!is("as") || peek(()=>is("as") || isName() && peek(()=>is("as")))));
			if(is_type) next();
			const name = moduleName();
			const item = { begin, name, as: eat("as")? moduleName() : name };
			if(is_type) item.is_type = true;
			item.end = is(",")? pos : end;
			return item;
		});
		next();
		return names;
	}

	const moduleName = ()=>kind==="string"? unquote(take()) : take();

	function importStatement(begin)
	{
		next();
		const names = [];
		const is_type = is("type") && peek(()=>is("{") || is("*") || isName() && (!is("from") || peek(()=>is("from"))));
		if(is_type) next();

		if(isName()) {
			names.push({ begin: start, name: "default", as: take(), end: is(",")? pos : end });
			if(is("=")) { // import name = require("...")
				edit(begin, begin+6, "const ");
				next(); expression(); eat(";");
				return node("import", begin, { names, from: undefined });
			}
			eat(",");
		}
		if(is("{")) names.push(...moduleNames());
		else if(eat("*")) { need("as"); names.push({ begin: start, name: "*", as: take() }); }
		if(kind!=="string") need("from");
		const from = unquote(take());
		if(is("with") || is("assert") && !has_endline) { next(); skipBrackets(); }
		eat(";");
		const result = node("import", begin, { names, from });
		if(is_type) { edit(begin, end, ";"); names.forEach(x=>{ x.is_type = true; }); }
		else if(names.length) imports.push(result);
		return result;
	}

	function exportStatement(begin)
	{
		next();

		const is_type = is("type") && peek(()=>is("{") || is("*"));
		if(is_type) next();

		if(is("{") || is("*")) {
			const names = is("{")? moduleNames() : (next(), [{ name: "*", as: eat("as")? moduleName() : undefined }]);
			const from = eat("from")? unquote(take()) : undefined;
			eat(";");
			if(is_type) edit(begin, end, ";");
			else if(!from) {
				names.forEach(x=>used.add(x.name));
				local_exports.push(...names);
			}
			else for(const x of names) if(x.is_type) edit(x.begin, x.end);
			return node("export", begin, { names, from });
		}
		if(eat("=")) { edit(begin, begin+6, "module.exports"); const value = expression(); eat(";"); return value; }

		const is_default = eat("default");
		const { length } = edits, inner = start;
		let value;

		if(is_default && !/^(interface|abstract|class|function|@)$/.test(text) && !(is("async") && peek(()=>is("function")))) {
			value = node("default", begin, { value: assignment() });
			eat(";");
		}
		else value = statement();

		// if all of it is removed, so is the export before it
		const last = edits.at(-1);
		if(edits.length>length && last[0]===inner && last[2]===";") last[0] = begin;
		value.is_exported = true;
		value.is_default = is_default;
		return value;
	}

	// The declarations that are removed completely.
	function typeStatement()
	{
		const begin = start;
		const isBeforeName = ()=>peek(()=>isName() && !has_endline && !/^(in|instanceof|as|satisfies|of)$/.test(text));

		if(is("interface") && isBeforeName()) return remove(()=>{
			next();
			const name = take(), type_params = typeParameters(), parents = [];
			if(eat("extends")) do parents.push(type()); while(eat(","));
			return node("interface", begin, { name, type_params, parents, type: members() });
		}, ";");

		if(is("type") && isBeforeName()) return remove(()=>{
			next();
			const name = take(), type_params = typeParameters();
			need("=");
			const value = type();
			eat(";");
			return node("alias", begin, { name, type_params, type: value });
		}, ";");

		if((is("namespace") || is("module")) && isBeforeName()) return remove(()=>{
			const { length } = text;
			do next(); while(!is("{"));
			const { items } = block();
			if(items.some(x=>!/^(alias|interface|ambient)$/.test(x.t))) { start = begin; text = code.substr(begin, length); fail("A namespace can only have types"); }
			return node("ambient", begin);
		}, ";");

		if(is("declare") && isBeforeName()) return remove(()=>{
			next();
			if(is("global") || is("module") || is("namespace")) {
				while(!is("{") && !eat(";")) next();
				if(is("{")) skipBrackets();
				return node("ambient", begin);
			}
			const value = statement(true);
			value.is_declared = true;
			return value;
		}, ";");
	}

	function group(begin, ...items)
	{
		return node("block", begin, { items: items.filter(Boolean) });
	}

	function condition()
	{
		need("(");
		const value = expression();
		need(")");
		return value;
	}

	function statement(is_declared)
	{
		const begin = start;
		const declaration = isName() && typeStatement();
		if(declaration) return declaration;

		if(isName() || kind==="punctuation") switch(text) {
		case "{": return block();
		case ";": next(); return group(begin);
		case "@": decorators(); return statement();
		case "let": case "using":
			if(!peek(()=>isName() && !is("in") && !is("instanceof") || is("{") || is("["))) break;
		// fallthrough
		case "var": case "const": {
			if(is("const") && peek(()=>is("enum"))) return enumeration();
			const result = variables();
			eat(";");
			return result;
		}
		case "enum": if(peek(isName)) return enumeration(); break;
		case "async": if(!peek(()=>is("function") && !has_endline)) break; next(); return functionStatement(begin, true);
		case "function": return functionStatement(begin);
		case "abstract": if(!peek(()=>is("class"))) break; remove(next); return Object.assign(classBody(), { is_abstract: true });
		case "class": return classBody();
		case "if": { next(); const test = condition(), yes = statement(); return group(begin, test, yes, eat("else") && statement()); }
		case "while": case "with": { next(); const test = condition(); return group(begin, test, statement()); }
		case "do": { next(); const body = statement(); need("while"); const test = condition(); eat(";"); return group(begin, body, test); }
		case "for": {
			next(); eat("await"); need("(");
			const items = [];
			if(/^(var|let|const|using)$/.test(text)) items.push(variables());
			else if(!is(";")) { items.push(expression()); if(eat("of")) items.push(expression()); }
			if(eat(";")) { if(!is(";")) items.push(expression()); need(";"); if(!is(")")) items.push(expression()); }
			need(")");
			return group(begin, ...items, statement());
		}
		case "switch": {
			next();
			const items = [condition()];
			need("{");
			while(!eat("}")) {
				if(eat("case")) { items.push(expression()); need(":"); }
				else if(is("default") && peek(()=>is(":"))) { next(); next(); }
				else items.push(statement());
			}
			return group(begin, ...items);
		}
		case "try": {
			next();
			const items = [block()];
			if(eat("catch")) {
				const param = eat("(") && node("variables", start, { keyword: "let", items: [node("variable", start, { target: pattern() })] });
				if(param) { annotation(); need(")"); }
				items.push(group(start, param, block()));
			}
			if(eat("finally")) items.push(block());
			return group(begin, ...items);
		}
		case "return": case "throw": {
			const is_return = take()==="return";
			const value = !has_endline && !is(";") && !is("}") && kind!=="end"? expression() : undefined;
			eat(";");
			return is_return? node("return", begin, { value }) : Object.assign(group(begin, value), { is_throw: true });
		}
		case "break": case "continue": next(); if(!has_endline && isName()) next(); eat(";"); return group(begin);
		case "debugger": next(); eat(";"); return group(begin);
		case "import": if(peek(()=>is("(") || is("."))) break; return importStatement(begin);
		case "export": return exportStatement(begin);
		}

		if(isName() && peek(()=>is(":"))) { next(); next(); return statement(); }

		const value = expression();
		if(!eat(";") && !has_endline && !is("}") && kind!=="end" && !is_declared) fail();
		return value;
	}

	function functionStatement(begin, is_async)
	{
		const { length } = edits;
		const result = func({ is_async, is_statement: true, begin });
		if(!result.body) { eat(";"); edits.length = length; edit(begin, end, ";"); }
		return result;
	}


	// The text that is removed becomes spaces, but its lines remain.
	function applyEdits(code, edits)
	{
		let out = "", last = 0;

		for(const [begin, end, text] of edits.sort((a, b)=>a[0]-b[0] || b[1]-a[1])) {
			if(begin<last) continue; // it is in another one
			const is_code = text.includes("\n") || text.length>end-begin;
			out += code.slice(last, begin) + text + (is_code? "" : code.slice(begin+text.length, end).replace(/[^\r\n\t]/g, " "));
			last = end;
		}
		return out + code.slice(last);
	}

	function unquote(text)
	{
		return text.slice(1, -1).replace(/\\(u\{[\da-f]+\}|u[\da-f]{4}|x[\da-f]{2}|[^])/gi, (_, x)=>
			/^[ux]./i.test(x)? String.fromCodePoint(parseInt(x.replace(/[^\da-f]/gi, ""), 16)) : { n: "\n", t: "\t", r: "\r" }[x] ?? x);
	}


	const body = [];

	try {
		if(code.startsWith("#!")) pos = code.indexOf("\n");
		next();
		while(kind!=="end") body.push(statement());
	}
	catch(e) {
		if(!(e instanceof Mismatch)) throw e;
		raise?.(e.message, e.index);
		throw Object.assign(new Error(e.message), { index: e.index });
	}

	// the names of the types don't exist when the code is run
	const types = new Set(body.filter(x=>x.t==="alias" || x.t==="interface").map(x=>x.name));
	for(const x of body) if(x.t!=="alias" && x.t!=="interface") types.delete(x.name);

	for(const x of local_exports) if(x.is_type || types.has(x.name)) edit(x.begin, x.end);
	for(const { begin, end, names } of imports) {
		const removed = names.filter(x=>x.is_type || !used.has(x.as));
		if(removed.length===names.length) edit(begin, end, ";");
		else for(const x of removed) edit(x.begin, x.end);
	}

	return { body, used, tested, js: applyEdits(code, edits) };
}
