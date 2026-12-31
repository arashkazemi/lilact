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

// Converts the import and export statements, and helps to find where an expression ends.
// It works on the nodes that are made in jsx.js.

const continuing_keywords = new Set(["in", "instanceof"]);

const unary_keywords = new Set(["typeof", "void", "delete", "new", "await", "yield", "extends", ...continuing_keywords]);

const isIdentifier = (text)=> /^[$_\p{ID_Start}][$_\u200C\u200D\p{ID_Continue}]*$/u.test(text);

const isOperator = (text)=> /^[^\w$\s\]})"'`#\\\u0080-\uffff]/.test(text) && text!=='++' && text!=='--';

const hasNewline = (node)=> node.type==='comment' || node.text.includes('\n');

/** Whether the node is only a space or a comment. */
export function isBlank(node)
{
	return node.type==='comment' || node.type==='token' && node.text.trim()==='';
}

/**
 * Finds the end of the expression that begins at the given index of the nodes: the index of the comma, semicolon,
 * or bracket after it. In a statement it can also be a newline, if the next line can't be its continuation.
 */
export function expressionEnd(nodes, index, is_statement)
{
	let brackets = 0, conditions = 0, last, newline = -1;

	for(let i=index; i<nodes.length; i++) {
		const node = nodes[i];

		if(isBlank(node)) {
			if(hasNewline(node) && newline===-1) newline = i;
			continue;
		}

		if(node.type==='code') return i;

		const text = node.type==='token'? node.text : '';

		if(is_statement && newline!==-1 && !brackets && last) {
			const is_open = last.type==='token' && (isOperator(last.text) || unary_keywords.has(last.text));
			const is_continued = text? isOperator(text) && text!=='!' && text!=='~' || continuing_keywords.has(text)
										: node.type==='parenthesis' || node.is_template;
			if(!is_open && !is_continued) return newline;
		}
		newline = -1;

		if(text==='[') brackets++;
		else if(text===']' && --brackets<0) return i;
		else if(!brackets) {
			if(text===',' || text===';' || text==='}') return i;
			if(text==='?' || text==='?.' && /^\d/.test(nodes[i+1]?.text)) conditions++; // a?.5:b
			else if(text===':' && --conditions<0) return i;
		}

		last = node;
	}

	return nodes.length;
}


/*
	Replaces the import and export statements, and also gives the module to the require calls. It returns the new
	nodes. The code of the exports that should be set after everything is defined is added to the appendix.
*/
export function processImportExports(nodes, jsx, meta, appendix, raiseError)
{
	meta.imports ??= {};
	meta.imported_names ??= new Set;
	meta.import_places ??= {}; // where each name of a file is imported

	const out = [];

	const next = (i, step=1)=> {
		do i+=step; while( nodes[i] && isBlank(nodes[i]) );
		return i;
	};
	const is = (i, text)=> nodes[i]?.type==='token' && nodes[i].text===text;
	const isName = (i)=> nodes[i]?.type==='token' && isIdentifier(nodes[i].text);
	const isString = (i)=> nodes[i]?.type==='string';
	const source = (i)=> jsx.substring(nodes[i].begin, nodes[i].end);

	// parses { a, b as c, } to [ [a,a], [b,c] ]
	const parseNames = (block, what)=> {
		const names = [];
		const items = (block.out ?? []).filter(x=>!isBlank(x)).slice(1, -1);

		for(let i=0; i<items.length; i++) {
			const name = items[i].text;
			let alias = name;

			if(items[i+1]?.text==='as') alias = items[i+=2]?.text;

			if(!isIdentifier(name ?? '') || !isIdentifier(alias ?? '') || ++i<items.length && items[i].text!==',') {
				raiseError(`Incorrect ${what} properties definition`, block.begin);
			}
			names.push([name, alias]);
		}
		return names;
	};

	// each one of these returns the index after the statement, or undefined if it is something else.

	const setPlaces = (src, names, index)=> {
		const places = meta.import_places[src.slice(1,-1)] ??= {};
		for(const x of names) places[x] ??= nodes[index].begin;
	};

	const processImport = (begin)=> {
		const defaults = [], stars = [], names = [];
		let i = next(begin);

		if(!isString(i)) {
			while(true) {
				if(is(i,'*') && is(next(i),'as') && isName(next(next(i)))) {
					i = next(next(i));
					stars.push(nodes[i].text);
				}
				else if(nodes[i]?.type==='js') names.push(...parseNames(nodes[i], 'import'));
				else if(isName(i)) defaults.push(nodes[i].text);
				else return;

				i = next(i);
				if(!is(i,',')) break;
				i = next(i);
			}
			if(!is(i,'from')) return;
			i = next(i);
			if(!isString(i)) return;
		}

		const src = source(i);
		const code = [
			...stars.map(x=>`const ${x} = require(${src},{requirer:module});`),
			...defaults.map(x=>`const ${x} = require(${src},{requirer:module, checkExport: ['default']}).default;`)
		];

		if(names.length) {
			code.push(`const {${names.map(([a,b])=>a===b? a : `${a}:${b}`)}} = require(${src}, {checkExport: [${names.map(([a])=>`'${a}'`)}],requirer:module});`);
		}
		else if(!code.length) code.push(`require(${src},{requirer:module});`);

		setPlaces(src, [...names.map(x=>x[0]), ...defaults.length? ['default'] : []], begin);

		const imports = meta.imports[src.slice(1,-1)] ??= { import_stars: [], import_defaults: [], named_imports: {} };
		imports.import_stars.push(...stars);
		imports.import_defaults.push(...defaults);
		for(const [name, alias] of names) imports.named_imports[alias] = name;
		if(!stars.length && !defaults.length && !names.length) imports.named_imports[''] = src;

		for(const x of [...stars, ...defaults, ...names.map(x=>x[1])]) meta.imported_names.add(x);

		out.push({ type: "code", text: code.join(' '), begin: nodes[begin].begin });
		return i+1;
	};

	const processExport = (begin)=> {
		const position = nodes[begin].begin;
		const code = (text)=> ({ type: "code", text, begin: position });
		const exportLater = (name, alias=name)=> appendix.push(code(`module.exports.${alias} = ${name};`));

		let i = next(begin);

		if(is(i,'*')) {
			let name;
			if(is(next(i),'as')) {
				i = next(next(i));
				name = nodes[i]?.text;
			}
			if(!is(next(i),'from')) return;
			i = next(next(i));
			if(!isString(i)) return;

			const call = `require(${source(i)},{requirer:module})`;
			out.push(code(name? `module.exports.${name} = ${call};` : `Object.assign(module.exports, ${call});`));
			return i+1;
		}

		if(nodes[i]?.type==='js') {
			const names = parseNames(nodes[i], 'export');

			if(is(next(i),'from') && isString(next(next(i)))) {
				i = next(next(i));
				setPlaces(source(i), names.map(x=>x[0]), begin);
				out.push(code(`{ const from = require(${source(i)},{checkExport: [${names.map(([a])=>`'${a}'`)}],requirer:module}); ${
									names.map(([a,b])=>`module.exports.${b} = from.${a};`).join(' ')} }`));
			}
			else for(const [name, alias] of names) exportLater(name, alias);

			return i+1;
		}

		if(['const','let','var'].some(x=>is(i,x))) {
			out.push({ ...nodes[i] });
			i++;

			// the names are exported as soon as they get their values
			while(true) {
				const first = i;
				i = nodes[i] && isBlank(nodes[i])? next(i) : i;
				out.push(...nodes.slice(first, i));

				if(nodes[i]?.type==='js' || is(i,'[')) {
					// destructuring. it can be nested, so it is evaluated by the engine.
					const pattern_end = nodes[i].type==='js'? i+1 : closingBracket(nodes, i)+1;
					for(const name of patternNames(nodes.slice(i, pattern_end))) exportLater(name);
				}
				else if(is(next(i),'=')) {
					out.push(nodes[i], code(` = module.exports.${nodes[i].text} `));
					i++;
				}
				else if(isName(i)) exportLater(nodes[i].text);

				const end = expressionEnd(nodes, i, true);
				while(i<end) out.push(nodes[i++]);

				if(!is(i,',')) return i;
				out.push(nodes[i++]);
			}
		}

		const is_default = is(i,'default');
		if(is_default) i = next(i);

		let j = is(i,'async') && is(next(i),'function')? next(i) : i;

		if(is(j,'function') || is(j,'class')) {
			const is_class = is(j,'class');
			j = next(j);
			if(is(j,'*')) j = next(j);

			if(isName(j) && !is(j,'extends')) {
				if(is_default && !is_class) out.push(code(`module.exports.default = ${nodes[j].text};`));
				else exportLater(nodes[j].text, is_default? 'default' : undefined);
				return i;
			}
		}

		if(is_default) out.push(code('module.exports.default = '));
		else if(isName(i)) out.push(code(`module.exports.${nodes[i].text} = `));
		else return;

		return i;
	};

	// The files that are asked for by a call. They are loaded from the place of this one.
	nodes.forEach((node, i)=>{
		if(node.type!=='token' || nodes[next(i)]?.type!=='parenthesis' || is(next(i,-1),'.') || is(next(i,-1),'function')) return;
		if(nodes[next(next(i))]?.type==='js') return; // a method with this name
		const { out: args = [] } = nodes[next(i)];

		if(node.text==='import') {
			node.text = 'Lilact.importModule';
			args.unshift({ type: "code", text: 'module, ' });
		}
		else if(node.text==='require' && args.length && expressionEnd(args, 0, false)===args.length) args.push({ type: "code", text: ', {requirer:module}' });
	});

	for(let i=0; i<nodes.length; ) {
		const node = nodes[i];
		let end;

		// it may also be the name of a member, like x.import
		if(node.type==='token' && !is(next(i,-1),'.')) {

			if(node.text==='import') end = processImport(i);
			else if(node.text==='export') end = processExport(i);
		}

		if(end===undefined) {
			out.push(node);
			end = i+1;
		}
		i = end;
	}

	return out;
}


function closingBracket(nodes, i)
{
	for(let depth=0; i<nodes.length; i++) {
		if(nodes[i].text==='[') depth++;
		else if(nodes[i].text===']' && --depth===0) break;
	}
	return i;
}


// the names that are defined by a destructuring pattern
function patternNames(nodes)
{
	const names = [];
	nodes = nodes.filter(x=>!isBlank(x));

	if(nodes.length===1 && nodes[0].type==='js') nodes = nodes[0].out.filter(x=>!isBlank(x));

	for(let i=1; i<nodes.length-1; ) {
		const end = expressionEnd(nodes, i, false); // for { a: b } it is the colon

		if(nodes[end]?.text!==':') {
			const first = nodes[i].text==='...'? i+1 : i;

			if(nodes[first].type==='js') names.push(...patternNames([nodes[first]]));
			else if(nodes[first].text==='[') names.push(...patternNames(nodes.slice(first, closingBracket(nodes, first)+1)));
			else if(isIdentifier(nodes[first].text ?? '')) names.push(nodes[first].text);
		}
		i = end+1;
	}

	return names;
}
