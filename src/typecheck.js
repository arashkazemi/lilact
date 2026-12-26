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

import { parseTypeScript } from "./typescript.js";

/*
	A small type checker, for the common mistakes. It is not a replacement for tsc. What it doesn't understand has the
	type any, so it stays silent instead of being wrong. See "TypeScript" in the README for what it covers.
*/

// The types of what is built in. What is not here, but exists, has the type any.
const LIBRARY = `
interface Array<T>{length:number;at(i:number):T;concat(...x:any[]):T[];every(f:(x:T,i:number,all:T[])=>any):boolean;fill(x:T,a?:number,b?:number):T[];filter(f:(x:T,i:number,all:T[])=>any):T[];find(f:(x:T,i:number,all:T[])=>any):T|undefined;findIndex(f:(x:T,i:number,all:T[])=>any):number;flatMap<U>(f:(x:T,i:number,all:T[])=>U|U[]):U[];forEach(f:(x:T,i:number,all:T[])=>any):void;includes(x:T,a?:number):boolean;indexOf(x:T,a?:number):number;join(x?:string):string;map<U>(f:(x:T,i:number,all:T[])=>U):U[];pop():T|undefined;push(...x:T[]):number;reverse():T[];shift():T|undefined;slice(a?:number,b?:number):T[];some(f:(x:T,i:number,all:T[])=>any):boolean;sort(f?:(a:T,b:T)=>number):T[];unshift(...x:T[]):number}
interface String{length:number;charAt(i:number):string;charCodeAt(i:number):number;endsWith(x:string,a?:number):boolean;includes(x:string,a?:number):boolean;indexOf(x:string,a?:number):number;padEnd(n:number,x?:string):string;padStart(n:number,x?:string):string;repeat(n:number):string;slice(a?:number,b?:number):string;split(x:any,n?:number):string[];startsWith(x:string,a?:number):boolean;substring(a:number,b?:number):string;toLowerCase():string;toUpperCase():string;trim():string}
interface Number{toFixed(n?:number):string;toString(n?:number):string}
interface Promise<T>{then:any;catch:any;finally:any}
function parseInt(x:string,n?:number):number
function parseFloat(x:string):number
function isNaN(x:number):boolean
`;

const LILACT = `
interface RefObject<T>{current:T}
type FC<P={}>=(props:P)=>any
type FunctionComponent<P={}>=FC<P>
class Component<P,S>{props:P;state:S;context:any;setState(x:any,f?:()=>void):void;forceUpdate(f?:()=>void):void;constructor(props:P)}
class PureComponent<P,S> extends Component<P,S>{}
function createRef<T>():RefObject<T|null>
function use<T>(x:Promise<T>|{Provider:any,default:T}):T
function useSyncExternalStore<T>(a:any,f:()=>T,g?:any):T
function useState<T>(x:T|(()=>T)):[T,(x:T|((x:T)=>T))=>void]
function useState<T=undefined>():[T|undefined,(x:T|undefined|((x:T|undefined)=>T|undefined))=>void]
function useRef<T>(x?:T|null|undefined):RefObject<T>
function useMemo<T>(f:()=>T,d:any):T
function useCallback<T>(f:T,d:any):T
function useEffect(f:()=>any,d?:any):void
function useLayoutEffect(f:()=>any,d?:any):void
function useInsertionEffect(f:()=>any,d?:any):void
function useEffectEvent<T>(f:T):T
function useOptimistic<S>(x:S,f?:any):[S,(x:any)=>void]
function useFormStatus():{pending:boolean,data:any,method:any,action:any}
function flushSync<T>(f:()=>T):T
function useReducer<S,A>(f:(s:S,a:A)=>S,x:S,g?:any):[S,(a:A)=>void]
function useId(x?:string):string
function useDeferredValue<T>(x:T):T
function createContext<T>(x?:T):{Provider:FC<{value:T,children?:any}>,default:T,Consumer:any,displayName?:any}
function useContext<T>(x:{default:T}):T
function memo<T>(x:T,f?:(a:any,b:any)=>any):T
function forwardRef<R,P>(f:(props:P,ref:any)=>any):FC<P>
`;

let library_tree, lilact_tree;

/** @ignore The tree of the types of Lilact. */
export const lilactTypes = ()=>lilact_tree ??= { ...parseTypeScript(LILACT), is_partial: true };

/**
 * Checks the types of a module. See checkTypes for the parameters.
 *
 * @returns {Array<{message: string, lineNumber: number, columnNumber: number}>}
 * @ignore
 */
export function findTypeErrors(path, code, tree, host)
{
	if(/^\s*\/\/\s*@ts-nocheck/m.test(code)) return [];
	const lines = code.split("\n");

	return checkTypes(path, tree, host).map(({ index, message })=>{
		const before = code.slice(0, index).split("\n");
		return { message, lineNumber: before.length-1, columnNumber: before.at(-1).length };
	}).filter(x=>!/@ts-(ignore|expect-error)/.test(lines[x.lineNumber-1]));
}

/**
 * Checks the types of a module.
 *
 * @param {string} path - The path of the module, for its imports.
 * @param {{body: Array}} tree - What `parseTypeScript` gives.
 * @param {Object} host
 * @param {Function} host.load - Gives `{ path, tree }` of another TypeScript module, given its path and the path of the
 * module that imports it, or `{ names }` of a module that is not TypeScript, or undefined.
 * @param {Function} [host.isGlobal] - Whether a name exists without being declared in the module.
 * @returns {Array<{index: number, message: string}>}
 * @ignore
 */
export function checkTypes(path, tree, host)
{
	// Everything is inside of this function, as the code that is run by Lilact can see the names that are outside.

	const primitive = name=>({ k: "primitive", name });
	const ANY = primitive("any"), NEVER = primitive("never"), VOID = primitive("void"), OBJECT = primitive("object");
	const STRING = primitive("string"), NUMBER = primitive("number"), BOOLEAN = primitive("boolean");
	const literal = value=>({ k: "literal", value });
	const NULL = literal(null), UNDEFINED = literal(undefined);
	const PRIMITIVES = { any: ANY, unknown: ANY, never: NEVER, void: VOID, object: OBJECT, string: STRING, number: NUMBER, boolean: BOOLEAN,
		bigint: primitive("bigint"), symbol: primitive("symbol") };
	const PROTOTYPES = { string: String.prototype, number: Number.prototype, boolean: Boolean.prototype, bigint: BigInt.prototype, symbol: Symbol.prototype,
		array: [], tuple: [], function: Function.prototype };

	const lazy = get=>({ k: "lazy", get });
	const array = item=>({ k: "array", item });
	const object = (props, more)=>({ k: "object", props, ...more });
	const signature = more=>({ params: [], returns: ANY, ...more });
	const func = (...signatures)=>({ k: "function", signatures });

	// The type itself, if it is made later.
	function real(type)
	{
		while(type?.k==="lazy") {
			if(type.is_busy) return ANY; // it depends on itself
			if(!type.value) {
				type.is_busy = true;
				try { type.value = type.get() ?? ANY; } finally { type.is_busy = false; }
			}
			type = type.value;
		}
		return type || ANY;
	}

	const isAny = type=>real(type)===ANY;
	const isNothing = type=>type===NULL || type===UNDEFINED || type===VOID;
	const membersOf = type=>(type = real(type)).k==="union"? type.types : [type];
	const withoutNothing = type=>union(membersOf(type).filter(x=>!isNothing(x)));

	function union(types)
	{
		const all = [];
		for(const x of types.flatMap(membersOf)) {
			if(x===ANY) return ANY;
			if(x!==NEVER && !all.some(y=>y===x || x.k===y.k && (x.k==="literal"? x.value===y.value : x.k==="primitive" && x.name===y.name))) all.push(x);
		}
		return all.length>1? { k: "union", types: all } : all[0] ?? NEVER;
	}

	// The type of a variable that is made from a value. TypeScript would know more about where it is used, so it is_loose.
	function widen(type)
	{
		type = real(type);
		if(isNothing(type)) return ANY;
		if(type.k==="literal") return type.enum? type.enum() : { ...primitive(typeof type.value), is_loose: true };
		return type.k==="union"? union(type.types.map(widen)) : type;
	}

	const nameOf = type=>type.k==="literal"? typeof type.value : type.name;

	function show(type, depth = 0)
	{
		type = real(type);
		const inner = x=>show(x, depth+1);
		const params = ({ params, returns })=>`(${params.map(x=>`${x.rest? "..." : ""}${x.name}${x.optional? "?" : ""}: ${inner(x.type)}`).join(", ")}) => ${inner(returns)}`;

		if(type.name && !(type.k==="object" && depth>9)) return type.name;
		if(depth>3) return "...";
		switch(type.k) {
		case "literal": return typeof type.value==="string"? JSON.stringify(type.value) : String(type.value);
		case "union": return type.types.map(inner).join(" | ");
		case "array": return real(type.item).k==="union"? `(${inner(type.item)})[]` : `${inner(type.item)}[]`;
		case "tuple": return `[${type.items.map(inner).join(", ")}]`;
		case "function": return params(type.signatures[0]);
		case "object": {
			if(type.of) return `Promise<${inner(type.of)}>`;
			const props = Object.entries(type.props).map(([name, x])=>`${name}${x.optional? "?" : ""}: ${inner(x.type)};`);
			return props.length? `{ ${props.slice(0, 5).join(" ")}${props.length>5? " ..." : ""} }` : "{}";
		}
		}
		return "any";
	}

	let steps; // the large types are not compared completely

	const has = (object, name)=>Object.hasOwn(object, name);

	// Says why a value of the first type can't be used as the second one. See mismatch.
	function explain({ a, b, missing, name, reason })
	{
		if(missing) return `Property '${missing}' is missing in type '${show(a)}' but required in type '${show(b)}'.`;
		return `Type '${show(a)}' is not assignable to type '${show(b)}'.${reason? ` The types of '${name}' are incompatible: ${explain(reason)}` : ""}`;
	}

	// Finds why a value of the first type can't be used as the second one. It returns undefined if it can, or if it isn't sure.
	function mismatch(a, b)
	{
		steps = 0;
		return compare(a, b, 0);
	}

	// The number of the arguments that a function needs. The ones that may accept nothing are not counted.
	const required = ({ params })=>params.filter(x=>!x.optional && !x.rest && !(x.is_typed && membersOf(x.type).some(y=>y===VOID || y===ANY || y.k==="parameter"))).length;

	function compare(a, b, depth)
	{
		a = real(a);
		b = real(b);
		if(a===b || ++steps>999 || a===ANY || b===ANY || a===NEVER || b===NEVER || a.k==="parameter" || b.k==="parameter" || depth>4) return;

		const no = more=>({ a, b, ...more });

		// it doesn't follow the conditions of the code, so one of the possible types is enough
		if(a.k==="union") return a.types.some(x=>!compare(x, b, depth))? undefined : no();
		if(b.k==="union") {
			if(b.types.some(x=>!compare(a, x, depth))) return;
			const types = b.types.filter(x=>!isNothing(x));
			return types.length===1? compare(a, types[0], depth) : no();
		}

		if(b===VOID) return a===UNDEFINED? undefined : no();
		if(isNothing(a) || isNothing(b)) return a.k==="literal" && b.k==="literal" && a.value===b.value || a===VOID && b===UNDEFINED? undefined : no();

		if(b.k==="literal") return a.k==="literal"? a.value===b.value? undefined : no() : a.k==="primitive" && a.is_loose && a.name===typeof b.value? undefined : no();
		if(b===OBJECT) return PROTOTYPES[nameOf(a)] && a.k!=="object"? no() : undefined;
		if(b.k==="primitive") return nameOf(a)===b.name && a.k!=="object"? undefined : no();
		if(a===OBJECT) return;

		if(b.k==="function") {
			if(a.k==="class" || a.k==="object" && (a.is_open || a.signatures)) return;
			if(a.k!=="function") return no();
			const [x, y] = [a.signatures[0], b.signatures[0]];
			if(a.signatures.length>1 || b.signatures.length>1 || x.type_params || y.type_params) return;
			if(!y.params.some(p=>p.rest) && required(x)>y.params.length) return no();
			if(x.params.some((p, i)=>y.params[i] && !p.rest && !y.params[i].rest && compare(p.type, y.params[i].type, depth+1) && compare(y.params[i].type, p.type, depth+1))) return no();
			const returns = real(y.returns);
			return returns!==VOID && compare(x.returns, returns, depth+1)? no() : undefined;
		}

		const items = b.k==="array"? ()=>b.item : i=>b.items[i];
		if(b.k==="array" || b.k==="tuple") {
			if(a.k==="array") return b.k==="array" && compare(a.item, b.item, depth+1)? no() : undefined;
			if(b.is_open) return;
			if(a.k==="tuple") return b.k==="tuple" && a.items.length<b.required || a.items.some((x, i)=>items(i) && compare(x, items(i), depth+1)) || b.k==="tuple" && !b.is_open && a.items.length>b.items.length? no() : undefined;
			return a.k==="object" && a.is_open? undefined : no();
		}
		if(b.k!=="object") return;

		// a value of another kind, that may have the needed properties
		if(a.k!=="object") {
			if(a.k==="function" || a.k==="class" || b.is_open) return;
			const prototype = PROTOTYPES[a.k==="primitive" || a.k==="literal"? nameOf(a) : a.k] ?? {};
			return Object.keys(b.props).some(x=>!b.props[x].optional && !(x in prototype))? no() : undefined;
		}

		for(const name in b.props) {
			const { type, optional } = b.props[name];
			if(!has(a.props, name)) {
				if(optional || a.is_open || a.index) continue;
				return no({ missing: name });
			}
			const { type: own, optional: is_own_optional } = a.props[name];
			const reason = compare(own, optional || is_own_optional? union([type, UNDEFINED]) : type, depth+1);
			if(reason) return no({ name, reason });
		}
		if(b.index) for(const name in a.props) if(compare(a.props[name].type, b.index, depth+1)) return no();
	}

	// Replaces the type parameters.
	function instantiate(type, map)
	{
		type = real(type);
		const inner = x=>x && lazy(()=>instantiate(x, map));

		if(type.is_closed) return type;
		switch(type.k) {
		case "parameter": return map.has(type)? map.get(type) : type;
		case "union": return union(type.types.map(x=>instantiate(x, map)));
		case "array": return array(inner(type.item));
		case "tuple": return { ...type, items: type.items.map(inner) };
		case "function": return func(...type.signatures.map(x=>({ ...x, params: x.params.map(p=>({ ...p, type: inner(p.type) })), returns: inner(x.returns) })));
		case "object":
			if(type.is_open && !Object.keys(type.props).length) return type;
			return { ...type, name: undefined, index: inner(type.index), of: inner(type.of),
				props: Object.fromEntries(Object.entries(type.props).map(([name, x])=>[name, { ...x, type: inner(x.type) }])) };
		}
		return type;
	}

	// Finds the type parameters by comparing the declared type with what is given.
	function infer(type, given, map, depth = 0)
	{
		type = real(type);
		given = real(given);
		if(!depth) steps = 0;
		if(depth>4 || ++steps>999) return;
		const go = (a, b)=>infer(a, b, map, depth+1);
		if(given===NEVER) return;

		if(type.k==="parameter") {
			if(!map.has(type)) return;
			const known = map.get(type);
			map.set(type, !known? given : !mismatch(given, known)? known : union([known, given]));
		}
		else if(type.k==="union") {
			const others = type.types.filter(x=>x.k!=="parameter" && x!==ANY);
			const rest = union(membersOf(given).filter(x=>!others.some(y=>x===y || x.k===y.k && /^(function|array)$/.test(x.k))));
			for(const x of type.types) if(x.k!=="parameter") go(x, given); else if(rest!==NEVER) go(x, rest);
		}
		else if(type.k==="array") go(type.item, given.k==="tuple"? union(given.items) : given.item ?? ANY);
		else if(type.k==="tuple" && given.k==="tuple") type.items.forEach((x, i)=>given.items[i] && go(x, given.items[i]));
		else if(type.k==="function" && given.k==="function") {
			const [a, b] = [type.signatures[0], given.signatures[0]];
			a.params.forEach((x, i)=>b.params[i] && !isAny(b.params[i].type) && go(x.type, b.params[i].type));
			go(a.returns, b.returns);
		}
		else if(type.k==="object" && given.k==="object") {
			for(const name in type.props) if(has(given.props, name)) go(type.props[name].type, given.props[name].type);
			if(type.of && given.of) go(type.of, given.of);
		}
		else if(given===ANY) for(const x of [type.item, ...type.items ?? [], type.of]) if(x) go(x, ANY);
	}

	class Scope
	{
		values = new Map;
		types = new Map;

		// home is the scope of the module, and body is the one of the function, that has the variables that are declared by var
		constructor(parent, more)
		{
			const { home = this, body = this, this_type } = parent?.path===""? {} : parent ?? {};
			Object.assign(this, { parent, home, body, this_type, ...more });
		}

		find(kind, name)
		{
			return this[kind].get(name) ?? this.parent?.find(kind, name);
		}
	}


	// The checker

	const errors = [];
	const known = new Map;     // the types of the nodes
	const modules = new Map;   // the ones that are imported
	const patterns = new Map;  // the types that are taken out by the patterns of a statement
	const pending = [];        // the bodies of the functions
	let depth = 0;
	let library, root;
	let home;                  // the module of the code that is being read. only the mistakes of the root are reported.

	const report = ({ begin }, message)=>{
		if(home===root && !errors.some(x=>x.index===begin)) errors.push({ index: begin, message });
	};

	function within(scope, read)
	{
		const outer = home;
		home = scope.home;
		depth++;
		try { return read(); } finally { home = outer; depth--; }
	}


	// Modules

	function moduleOf(path, tree)
	{
		const scope = new Scope(path? library : undefined, { path, tree });
		declareAll(tree.body, scope);
		return scope;
	}

	function importedModule(from, scope)
	{
		const loaded = from===undefined? undefined : host.load(from, scope.home.path);
		if(!loaded?.tree) return loaded;
		if(loaded.path===root?.path) return root;
		if(!modules.has(loaded.path)) modules.set(loaded.path, Object.assign(moduleOf(loaded.path, loaded.tree), { names: loaded.names }));
		return modules.get(loaded.path);
	}

	// Finds a type or a value that is exported by a module.
	function exported(module, kind, name, seen = [])
	{
		if(!module?.tree || seen.includes(module)) return;

		const unknown = { type: ANY, make: ()=>ANY };
		if(module.tree.is_partial) return module[kind].get(name) ?? (module.names && !(name in module.names)? undefined : unknown);

		for(const x of module.tree.body) {
			if(x.t==="default" && name==="default") return kind==="values"? { type: lazy(()=>widen(typeOf(x.value, module))) } : x.value.t==="name"? module.find(kind, x.value.name) : undefined;
			if(x.t==="export") for(const y of x.names) {
				if((y.as ?? name)!==name) continue;
				if(x.from===undefined) { const own = module.find(kind, y.name); if(own) return own; continue; }
				if(y.name==="*" && y.as) return unknown;
				const source = importedModule(x.from, module);
				const other = source?.tree && exported(source, kind, y.name==="*"? name : y.name, [...seen, module]) || y.name!=="*" && !source?.tree && unknown;
				if(other) return other;
			}
			else if(x.is_exported) {
				if(x.is_default? name==="default" : x.name===name) {
					const own = module[kind].get(x.name ?? "default");
					if(own) return own;
				}
				if(x.t==="variables" && !x.is_default && module[kind].has(name) && x.items.some(y=>namesOf(y.target).includes(name))) return module[kind].get(name);
			}
		}
	}

	// Whether everything that the module exports is known.
	const isComplete = (module, seen = [])=>module?.tree && (seen.includes(module) || module.tree.body.every(x=>x.t!=="ambient" && !(x.t==="export" && x.from!==undefined && x.names.some(y=>y.name==="*" && !isComplete(importedModule(x.from, module), [...seen, module])))));


	// Declarations

	function namesOf(target)
	{
		return target.t==="name"? [target.name] : target.items.flatMap(x=>x? namesOf(x.target) : []);
	}

	function declareAll(items, scope)
	{
		for(const x of items) declare(x, scope, items);
	}

	function declare(x, scope, items)
	{
		const { name = "default" } = x;

		switch(x.t) {
		case "variables": {
			const items = [];
			patterns.set(x, items);
			for(const y of x.items) {
				const type = lazy(()=>{
					if(y.type) return convert(y.type, scope);
					if(y.loop) return y.loop==="in"? STRING : itemOf(typeOf(y.value, scope));
					if(!y.value) return ANY;
					const given = typeOf(y.value, scope);
					return x.keyword==="const" && !isNothing(real(given))? given : widen(given);
				});
				declarePattern(y.target, type, x.keyword==="var"? scope.body : scope, items, { is_constant: x.keyword==="const", may_be_tested: x.keyword!=="const" || !y.type && !/call|unary/.test(y.value?.t) });
			}
			break;
		}

		case "function": {
			const type = functionType(x, scope);
			const others = scope.values.get(name)?.signatures;
			if(others) { if(!x.body || !others.is_overloaded) others.push(type.signatures[0]); }
			else {
				const signatures = [type.signatures[0]];
				signatures.is_overloaded = !x.body;
				scope.values.set(name, { type: { k: "function", signatures }, signatures });
			}
			break;
		}
		case "class": {
			const type = lazy(()=>classType(x, scope));
			scope.values.set(name, { type });
			if(items.some(y=>y.t==="interface" && y.name===name)) x.is_merged = true;
			scope.types.set(name, { params: x.type_params, make: args=>instanceOf(real(type), args) });
			break;
		}
		case "alias": case "interface": {
			const previous = scope.types.get(name);
			const make = args=>{
				const inner = withTypeParameters(x.type_params, scope, args);
				let type = convert(x.type, inner);
				if(x.t==="interface") for(const y of [...x.parents.map(y=>convert(y, inner)), previous?.make(args)]) if(y) type = merge(y, type);
				return args.length? type : named(type, name, scope===scope.home && !x.type_params);
			};
			let own;
			scope.types.set(name, { params: x.type_params, make: args=>args.length? make(args) : own ??= lazy(()=>make(args)) });
			break;
		}
		case "enum": {
			let last = -1;
			const props = {};
			for(const y of x.items) {
				last = !y.value? typeof last==="number"? last+1 : undefined : y.value.t==="literal"? y.value.value : undefined;
				props[y.name] = { type: last===undefined? ANY : { ...literal(last), name: `${name}.${y.name}`, enum: ()=>all } };
			}
			const all = union(Object.values(props).map(y=>y.type));
			if(!isAny(all)) all.name = name;
			scope.values.set(name, { type: object(props, { name: `typeof ${name}` }), is_constant: true });
			scope.types.set(name, { make: ()=>all });
			break;
		}
		case "import":
			for(const { begin, name, as } of x.names) {
				const get = kind=>{
					const module = importedModule(x.from, scope);
					if(!module) return;
					if(name==="*") return kind==="values" && module.tree? { type: ANY } : undefined;
					const found = exported(module, kind, name);
					const other = kind==="types"? "values" : "types";
					if(!found && kind==="values" && (module.names? tree.used.has(as) && !(name in module.names) : isComplete(module) && !exported(module, other, name))) {
						if(scope===root) report({ begin }, `Module '${JSON.stringify(x.from)}' has no exported member '${name}'.`);
					}
					return found;
				};
				scope.values.set(as, { type: lazy(()=>get("values")?.type), is_constant: true });
				scope.types.set(as, { make: args=>get("types")?.make(args) ?? ANY });
			}
			break;
		}
		if(x.is_default && name!=="default" && !scope.values.has("default")) for(const kind of ["values", "types"]) if(scope[kind].has(name)) scope[kind].set("default", scope[kind].get(name));
	}

	// If it is closed, there is no type parameter in it.
	function named(type, name, is_closed)
	{
		type = real(type);
		return type.k!=="parameter" && !type.name? { ...type, name, is_closed } : type;
	}

	// The types that are taken out of another one are added to the items, so they can be checked at their place.
	function declarePattern(target, type, scope, items, more)
	{
		if(target.t==="name") { scope.values.set(target.name, { type, ...more }); return; }

		target.items.forEach((x, i)=>{
			if(!x) return;
			const item = lazy(()=>within(scope, ()=>{
				const whole = real(type);
				if(whole===ANY || x.rest) return x.rest && (whole.k==="array")? whole : ANY;
				let found = target.t==="array pattern"? whole.k==="tuple"? whole.items[i] : itemOf(whole)
					: x.name===undefined? ANY : property(whole, x.name, x);
				if(x.default) found = union([withoutNothing(found), widen(typeOf(x.default, scope, found))]);
				return found;
			}));
			items.push(item);
			declarePattern(x.target, item, scope, items, more);
		});
	}

	const itemOf = type=>{
		type = real(type);
		return type.k==="array"? type.item : type.k==="tuple"? union(type.items) : nameOf(type)==="string"? STRING : ANY;
	};

	function withTypeParameters(params, scope, args)
	{
		if(!params?.length) return scope;
		const inner = new Scope(scope);
		inner.type_params = params.map((x, i)=>{
			const type = args? args[i] ?? (x.default? lazy(()=>convert(x.default, inner)) : ANY) : { k: "parameter", name: x.name, default: x.default && lazy(()=>convert(x.default, inner)) };
			inner.types.set(x.name, { make: ()=>type });
			return type;
		});
		return inner;
	}

	function merge(a, b)
	{
		a = real(a);
		b = real(b);
		if(a.k!=="object" || b.k!=="object") return a===ANY || b===ANY || a.k==="parameter" || b.k==="parameter"? object({ ...a.props, ...b.props }, { is_open: true }) : ANY;
		const props = { ...a.props, ...b.props };
		for(const x in props) if(has(a.props, x) && has(b.props, x)) {
			const [y, z] = [a.props[x], b.props[x]];
			props[x] = { type: lazy(()=>real(y.type).k==="object" && real(z.type).k==="object"? merge(y.type, z.type) : z.type), optional: y.optional && z.optional };
		}
		return object(props, { is_open: a.is_open || b.is_open, index: a.index ?? b.index, signatures: a.signatures ?? b.signatures });
	}


	// The types that are written

	function convert(node, scope)
	{
		const type = !node || depth>200? ANY : within(scope, ()=>convertNode(node, scope));
		return type===NEVER && node.name!=="never"? ANY : type; // something is missing
	}

	function convertNode(node, scope)
	{
		const later = x=>x && lazy(()=>convert(x, scope));

		switch(node.t) {
		case "literal type": return node.value===null? NULL : node.value===undefined? UNDEFINED : literal(node.value);
		case "array type": return array(later(node.item));
		case "tuple type": return { k: "tuple", items: node.items.filter(x=>!x.rest).map(x=>x.optional? lazy(()=>union([convert(x.type, scope), UNDEFINED])) : later(x.type)),
			required: node.items.filter(x=>!x.rest && !x.optional).length, is_open: node.items.some(x=>x.rest) };
		case "union type": return union(node.types.map(x=>convert(x, scope)));
		case "intersection type": return node.types.map(x=>convert(x, scope)).reduce(merge);
		case "guard type": return node.is_void? VOID : BOOLEAN;
		case "function type": return func(signatureOf(node, scope));
		case "object type": {
			const props = {};
			for(const x of node.members) {
				if(x.name===undefined) continue;
				const type = later(x.type);
				const { type: other } = has(props, x.name)? props[x.name] : {};
				props[x.name] = { type: other? lazy(()=>func(...real(other).signatures ?? [], ...real(type).signatures ?? [])) : type, optional: x.optional };
			}
			return node.calls && !node.members.length? func(...node.calls.map(x=>signatureOf(x, scope))) : object(props, { is_open: node.is_open, index: later(node.index), signatures: node.calls });
		}
		case "keyof type": {
			const type = real(convert(node.type, scope));
			return type.k==="object" && !type.is_open && !type.index? union(Object.keys(type.props).map(literal)) : ANY;
		}
		case "typeof type": {
			const [first, ...rest] = node.path;
			return rest.reduce((type, name)=>property(type, name) ?? ANY, scope.find("values", first)?.type ?? ANY);
		}
		case "index type": {
			const type = real(convert(node.object, scope)), index = real(convert(node.index, scope));
			if(index===NUMBER) return itemOf(type);
			return type.k==="object"? union(membersOf(index).map(x=>x.k==="literal" && property(type, x.value) || ANY)) : ANY;
		}
		case "name type": {
			const { name } = node;
			if(has(PRIMITIVES, name)) return PRIMITIVES[name];
			const args = node.args.map(later);
			const [a, b] = args;
			const found = scope.find("types", name);
			if(found && !found.is_builtin && scope.find("types", name)!==library?.types.get(name)) return found.make(args);
			switch(name) {
			case "Array": case "ReadonlyArray": return array(a);
			case "Promise": return object({}, { is_open: true, of: a ?? ANY });
			case "Record": {
				const keys = membersOf(a);
				return keys.every(x=>x.k==="literal")? object(Object.fromEntries(keys.map(x=>[x.value, { type: b }]))) : object({}, { index: b });
			}
			case "Partial": case "Required": case "Readonly": case "Pick": case "Omit": {
				const type = real(a);
				if(type.k!=="object" || type.signatures) return ANY;
				const names = b && membersOf(b).map(x=>x.value);
				if(names?.includes(undefined)) return ANY;
				const props = {};
				for(const x in type.props) if(!names || names.includes(x)===(name==="Pick")) props[x] = { ...type.props[x], optional: name==="Partial" || name!=="Required" && type.props[x].optional };
				return object(props, { is_open: type.is_open, index: type.index && (name==="Partial"? ANY : type.index) });
			}
			case "NonNullable": return withoutNothing(a);
			case "Exclude": case "Extract": return membersOf(b).includes(ANY)? a : union(membersOf(a).filter(x=>Boolean(mismatch(x, b))===(name==="Exclude")));
			case "ReturnType": return real(a).signatures?.[0].returns ?? ANY;
			}
			return found?.make(args) ?? ANY;
		}
		}
		return ANY;
	}

	function signatureOf(node, scope)
	{
		const inner = withTypeParameters(node.type_params, scope);
		return signature({
			type_params: inner===scope? undefined : inner.type_params,
			params: node.params.map((x, i)=>parameter(x, i, lazy(()=>x.type? convert(x.type, inner) : ANY))),
			returns: node.returns? lazy(()=>convert(node.returns, inner)) : ANY,
			is_guard: node.returns?.t==="guard type"
		});
	}

	const parameter = (x, i, type)=>({ name: x.target.name ?? `x${i}`, type, optional: x.optional || Boolean(x.default), rest: x.rest, is_typed: Boolean(x.type) });


	// Functions and classes

	function functionType(node, scope, expected)
	{
		if(known.has(node)) return known.get(node);

		const inner = new Scope(withTypeParameters(node.type_params, scope));
		inner.body = inner;
		if(node.has_own_this) inner.this_type = ANY;
		const wanted = real(expected).signatures?.[0];
		const items = [];

		const params = node.params.map((x, i)=>{
			const given = wanted?.params[i] ?? wanted?.params.findLast(y=>y.rest);
			const from = lazy(()=>x.type? convert(x.type, inner)
				: given? given.rest && !x.rest? itemOf(given.type) : given.type
				: x.default && x.target.t==="name"? widen(typeOf(x.default, inner)) : x.rest? array(ANY) : ANY);
			declarePattern(x.target, x.optional && !x.default? lazy(()=>union([from, UNDEFINED])) : from, inner, items);
			return parameter(x, i, from);
		});

		const promise = type=>object({}, { is_open: true, of: type });
		const declared = node.returns && lazy(()=>convert(node.returns, inner));
		const wanted_return = lazy(()=>{
			const type = real(declared ?? wanted?.returns);
			return node.is_generator? ANY : node.is_async? type.of ?? ANY : type;
		});

		// what it returns is found when it is needed, and all of it is checked once
		let returned, is_analyzed;
		const analyze = ()=>returned ?? within(inner, ()=>{
			returned = [];
			if(!node.body) return returned;
			items.forEach(real);
			for(const x of node.params) if(x.default) verify(x.default, inner, x.type? convert(x.type, inner) : undefined);
			inner.returned = returned;
			inner.wanted_return = declared? wanted_return : undefined;
			inner.expected_return = wanted_return;
			if(node.body.t==="block") check(node.body.items, inner);
			else {
				returned.push(typeOf(node.body, inner, wanted_return));
				if(declared && !real(returned[0]).of) verify(node.body, inner, wanted_return);
			}
			is_analyzed = true;
			return returned;
		});

		const type = func(signature({
			type_params: inner.parent===scope? undefined : inner.parent.type_params,
			params,
			is_guard: node.returns?.t==="guard type",
			returns: node.is_generator || node.body?.items?.at(-1)?.is_throw? ANY : declared ?? lazy(()=>{
				const types = analyze().map(x=>real(x));
				if(!is_analyzed) return ANY; // it calls itself
				const result = types.length? union(types.map(x=>x.of && node.is_async? x.of : x)) : node.body? VOID : ANY;
				return node.is_async? promise(widenLiterals(result)) : widenLiterals(result);
			})
		}));

		known.set(node, type);
		if(node.body) pending.push([scope.home, analyze]);
		return type;
	}

	const widenLiterals = type=>membersOf(type).length>1 || isNothing(real(type))? type : widen(type);

	function classType(node, scope)
	{
		const type = { k: "class", name: node.name && `typeof ${node.name}`, node, scope, statics: {} };
		type.parent = node.parent? lazy(()=>typeOf(node.parent, scope)) : undefined;
		for(const x of node.items) if(x.is_static && x.name!==undefined) type.statics[x.name] = { type: lazy(()=>memberType(x, scope, type)) };
		return type;
	}

	function memberType(x, scope, this_type, is_generic)
	{
		const inner = new Scope(scope, { this_type });
		if(x.t==="method") {
			// the known type of the node is for the type parameters themselves
			const type = is_generic? func(signatureOf(x.value, inner)) : functionType(x.value, inner);
			return x.accessor? x.accessor==="get"? type.signatures[0].returns : ANY : type;
		}
		return x.type? convert(x.type, inner) : x.value? widen(typeOf(x.value, inner)) : ANY;
	}

	function instanceOf(type, args = [])
	{
		if(type.k!=="class") return ANY;
		const { node, scope } = type;
		if(!args.length && type.instance) return type.instance;

		const props = {};
		const result = object(props, { name: node.name, is_open: node.is_merged, is_closed: scope===scope.home && !node.type_params });
		if(!args.length) type.instance = result;
		const inner = withTypeParameters(node.type_params, scope, args);

		if(node.parent) {
			const parent = real(type.parent);
			const base = real(instanceOf(parent, (node.parent_args ?? []).map(x=>lazy(()=>convert(x, inner)))));
			Object.assign(props, base.props);
			result.is_open ||= base.k!=="object" || base.is_open;
			type.base = base;
		}
		for(const x of node.items) {
			if(x.t==="index" || x.name===undefined && x.t) result.is_open ||= x.t==="index" || x.value?.t!=="block";
			else if(x.name==="constructor") { for(const y of x.value.params) if(y.is_property) props[y.target.name] = { type: lazy(()=>convert(y.type, inner)) }; }
			else if(!x.is_static && !(x.accessor==="set" && has(props, x.name))) {
				const { type: other } = has(props, x.name)? props[x.name] : {};
				props[x.name] = { type: x.t==="field" && !x.type && !x.value && other? other : lazy(()=>memberType(x, inner, result, args.length)), optional: x.optional };
			}
		}
		return result;
	}

	function constructorsOf(type)
	{
		for(let x = real(type); x.k==="class"; x = real(x.parent)) {
			const nodes = x.node.items.filter(y=>y.name==="constructor" && y.value);
			const scope = withTypeParameters(x.node.type_params, x.scope, x.node.type_params?.map(()=>ANY));
			if(nodes.length) return (nodes.length>1? nodes.filter(y=>!y.value.body) : nodes).map(y=>signatureOf({ ...y.value, returns: undefined }, scope));
			if(!x.parent) return [signature()];
		}
	}


	// The types of the values

	// The type of a property. If it surely doesn't exist, it is reported at the node.
	function property(type, name, node)
	{
		type = real(type);
		if(type===ANY || type.k==="parameter" || type===OBJECT) return ANY;

		if(type.k==="union") {
			const found = [];
			for(const x of type.types) if(!isNothing(x)) { const y = property(x, name); if(y) found.push(y); }
			if(found.length || type.types.every(isNothing)) return found.length? union(found) : ANY;
		}
		else if(isNothing(type)) return ANY;
		else if(type.k==="object" || type.k==="class") {
			const props = type.props ?? type.statics;
			if(has(props, name)) return props[name].optional? union([props[name].type, UNDEFINED]) : props[name].type;
			if(type.index) return type.index;
			if(type.props && !Object.keys(props).length) return ANY;
			if(type.is_open || type.signatures || name in {} || type.k==="class" && (type.parent || name in Function.prototype)) return ANY;
		}
		else {
			const kind = type.k==="literal" || type.k==="primitive"? nameOf(type) : type.k;
			const builtin = { string: "String", number: "Number", array: "Array", tuple: "Array" }[kind];
			const declared = builtin && real(library.types.get(builtin).make(builtin==="Array"? [itemOf(type)] : [])).props;
			if(declared && has(declared, name)) return declared[name].type;
			if(kind==="function" || !PROTOTYPES[kind] || name in PROTOTYPES[kind]) return ANY;
		}
		if(node) {
			const names = Object.keys(type.props ?? {});
			report({ begin: node.name_begin ?? node.begin }, `Property '${name}' does not exist on type '${show(type)}'.${suggest(name, names)}`);
		}
		return node? ANY : undefined;
	}

	function suggest(name, names)
	{
		const letters = x=>[...x.toLowerCase()].sort().join("");
		const isNear = x=>{
			if(letters(x)===letters(name)) return true;
			const [long, short] = x.length>name.length? [x, name] : [name, x];
			let i = 0;
			while(short[i]===long[i] && i<short.length) i++;
			return name.length>2 && (long.slice(i+1)===short.slice(i) || long.slice(i+1)===short.slice(i+1));
		};
		const found = names.find(isNear);
		return found? ` Did you mean '${found}'?` : "";
	}

	function typeOf(node, scope, expected)
	{
		if(!node) return UNDEFINED;
		if(known.has(node)) return known.get(node);
		if(depth>200) return ANY;
		const type = within(scope, ()=>typeOfNode(node, scope, expected)) ?? ANY;
		known.set(node, type);
		return type;
	}

	function typeOfNode(node, scope, expected)
	{
		const of = (x, wanted)=>typeOf(x, scope, wanted);

		switch(node.t) {
		case "literal": return node.value===null? NULL : node.value===undefined? ANY : literal(node.value);
		case "template": node.items.forEach(x=>of(x)); return STRING;
		case "unknown": node.items.forEach(x=>of(x)); return ANY;
		case "yield": of(node.value); return ANY;
		case "sequence": return node.items.map(x=>of(x)).at(-1);
		case "spread": return of(node.value);
		case "function": return functionType(node, scope, expected && union(membersOf(expected).filter(x=>x.signatures)));
		case "class": { const type = classType(node, scope); checkClass(node, scope, type); return type; }
		case "jsx": return elementType(node, scope);
		case "nonnull": return withoutNothing(of(node.value));

		case "name": {
			const { name } = node;
			if(name==="undefined") return UNDEFINED;
			if(name==="this") return scope.this_type ?? ANY;
			const found = scope.find("values", name);
			if(!found && host.isGlobal && scope.home===root && !/^(arguments|super)$/.test(name) && !host.isGlobal(name)) report(node, `Cannot find name '${name}'.`);
			return found?.type;
		}
		case "as": {
			const type = node.type && convert(node.type, scope);
			if(node.is_check) { verify(node.value, scope, type); return of(node.value); }
			if(node.is_const) return of(node.value, { k: "constant" });
			of(node.value, type);
			return type;
		}
		case "object": {
			const props = {}, wanted = real(expected);
			let is_open = false;
			for(const x of node.items) {
				if(x.t==="spread") {
					const type = real(of(x.value));
					if(type.k==="object" && !type.is_open) Object.assign(props, type.props);
					else is_open = true;
				}
				else {
					const known_type = x.name!==undefined && wanted!==ANY && wanted.k!=="constant"? union(membersOf(wanted).map(y=>y.props && has(y.props, x.name)? y.props[x.name].type : y.index ?? NEVER)) : wanted.k==="constant"? wanted : undefined;
					const type = of(x.value, known_type===NEVER? undefined : known_type);
					if(x.name===undefined) is_open = true;
					else props[x.name] = { type: known_type && known_type!==NEVER? type : widenLiteral(type) };
				}
			}
			return object(props, { is_open });
		}
		case "array": {
			const wanted = real(expected);
			const candidates = membersOf(wanted);
			const tuple = wanted.k==="constant"? wanted : candidates.find(x=>x.k==="tuple");
			const item = candidates.find(x=>x.k==="array")?.item;
			const types = node.items.map((x, i)=>{
				const type = of(x, wanted.k==="constant"? wanted : tuple? tuple.items[i] : item);
				return x?.t==="spread"? itemOf(type) : tuple || item? type : widenLiteral(type);
			});
			if(tuple && !node.items.some(x=>x?.t==="spread")) return { k: "tuple", items: types, required: types.length };
			return array(types.length? union(types) : ANY);
		}
		case "member": {
			const type = of(node.object);
			// the conditions are not followed, so it is reported only if there is no other use that can be a test
			if(node.object.t==="name" && !node.is_optional && !tree.tested?.has(node.object.name) && !scope.find("values", node.object.name)?.may_be_tested) {
				const nothing = membersOf(type).find(isNothing);
				if(nothing) { report(node.object, `'${node.object.name}' is possibly '${show(nothing)}'.`); return ANY; }
			}
			return node.object.name==="super"? ANY : property(type, node.name, node);
		}
		case "index": {
			const type = real(of(node.object)), index = real(of(node.index));
			if(index.k==="literal" && typeof index.value==="string") return property(type, index.value) ?? ANY;
			if(type.k==="tuple" && index.k==="literal") return type.items[index.value];
			return nameOf(index)==="number"? itemOf(type) : type.index;
		}
		case "unary": {
			const type = of(node.value);
			switch(node.operator) {
			case "await": return union(membersOf(type).map(x=>x.of ?? x));
			case "!": case "delete": return BOOLEAN;
			case "typeof": return STRING;
			case "void": return UNDEFINED;
			case "-": if(typeof node.value.value==="number") return literal(-node.value.value);
			}
			return NUMBER;
		}
		case "condition": of(node.test); return union([of(node.yes, expected), of(node.no, expected)]);
		case "binary": {
			const { operator } = node;
			const a = real(of(node.left)), b = real(of(node.right, /^(\|\||&&|\?\?)$/.test(operator)? expected : undefined));
			if(operator==="&&") return union([...membersOf(a).filter(x=>x!==BOOLEAN && !/^(object|function|class|array|tuple)$/.test(x.k)), b]);
			if(operator==="||" || operator==="??") return union([withoutNothing(a), b]);
			if(/^[=!]==?$/.test(operator)) {
				// a string can be compared with some of the possible ones, before it is used as one of them
				for(const x of [node.left, node.right]) if(x.t==="name") {
					const found = scope.find("values", x.name), type = real(found?.type);
					if(type.k==="primitive" && type!==ANY) found.type = { ...type, is_loose: true };
				}
				if(![...membersOf(a), ...membersOf(b)].some(x=>isNothing(x) || x===ANY || x===OBJECT || x.k!=="literal" && x.k!=="primitive") && mismatch(a, b) && mismatch(b, a)) {
					report(node, `This comparison appears to be unintentional because the types '${show(a)}' and '${show(b)}' have no overlap.`);
				}
				return BOOLEAN;
			}
			if(/^i/.test(operator)) loosen(operator==="in"? node.right : node.left, scope);
			if(/^([<>]=?|in|instanceof)$/.test(operator)) return BOOLEAN;
			if(operator==="+") {
				const names = [a, b].map(x=>membersOf(x).every(y=>nameOf(y)==="number")? "number" : membersOf(x).every(y=>nameOf(y)==="string") && "string");
				return names.includes("string")? STRING : names[0]==="number" && names[1]==="number"? NUMBER : ANY;
			}
			[a, b].forEach((x, i)=>{
				if(membersOf(x).every(y=>/^(string|boolean)$/.test(nameOf(y)) && (y.k==="literal" || y.k==="primitive"))) report(i? node.right : node.left, `The ${i? "right" : "left"}-hand side of an arithmetic operation must be of type 'any', 'number', 'bigint' or an enum type.`);
			});
			return NUMBER;
		}
		case "assignment": {
			const { left, right, operator } = node;
			const found = left.t==="name"? scope.find("values", left.name) : undefined;
			if(found?.is_constant) report(left, `Cannot assign to '${left.name}' because it is a constant.`);
			const wanted = left.t==="object" || left.t==="array"? ANY : of(left);
			if(!/^([&|?]{2})?=$/.test(operator)) { of(right); return ANY; }
			if(!(left.name==="current" && isNothing(real(of(right))))) verify(right, scope, wanted); // a ref can always be emptied
			return of(right);
		}
		case "call": case "new": return callType(node, scope, expected);
		}
	}

	const widenLiteral = type=>{ const x = real(type); return x.k==="literal" && !isNothing(x)? widen(x) : type; };

	function callType(node, scope, expected)
	{
		const is_new = node.t==="new";
		const callee = real(typeOf(node.callee, scope));

		let signatures = callee.signatures;
		if(is_new) signatures = callee.k==="class"? constructorsOf(callee) : undefined;
		else if(callee.k==="class" && node.callee.name!=="super") report(node, `Value of type '${show(callee)}' is not callable. Did you mean to include 'new'?`);
		else if(callee.k==="literal" && !isNothing(callee) || callee===STRING || callee===NUMBER || callee===BOOLEAN || callee.k==="array") report(node, `This expression is not callable. Type '${show(callee)}' has no call signatures.`);

		const instance = ()=>callee.k==="class"? instanceOf(callee, node.type_args?.map(x=>convert(x, scope)) ?? callee.node.type_params?.map(()=>ANY)) : ANY;
		if(!signatures?.length || typeof signatures[0].params?.[0]==="string") { node.args.forEach(x=>typeOf(x, scope)); return is_new? instance() : ANY; }

		const { args } = node, has_spread = args.some(x=>x.t==="spread");
		const accepts = x=>has_spread || args.length>=required(x) && (args.length<=x.params.length || x.params.some(p=>p.rest));
		const [chosen, ...others] = signatures.filter(accepts);
		if(others.length) { args.forEach(x=>typeOf(x, scope)); return is_new? instance() : ANY; } // it isn't sure which one is used

		if(!chosen) {
			const counts = signatures.flatMap(x=>[required(x), x.params.length]);
			const [least, most] = [Math.min(...counts), Math.max(...counts)];
			report(args.length>most? args[most] : node.callee.name_begin? { begin: node.callee.name_begin } : node, `Expected ${least===most? least : `${least}-${most}`} arguments, but got ${args.length}.`);
			args.forEach(x=>typeOf(x, scope));
			return is_new? instance() : signatures[0].type_params? ANY : signatures[0].returns;
		}

		const { type_params, params, returns } = chosen;

		// what is tested by a function has another type after it
		if(chosen.is_guard) for(let x = args[0]; x; x = x.object) if(x.t==="name") loosen(x, scope);
		const map = new Map;
		type_params?.forEach((x, i)=>map.set(x, node.type_args?.[i] && convert(node.type_args[i], scope)));
		const is_free = type_params && !node.type_args;
		const known_map = ()=>new Map([...map].filter(x=>x[1]));
		const wantedOf = i=>{
			const param = params[i] ?? params.at(-1);
			return !param? ANY : param.rest? itemOf(param.type) : param.type;
		};
		if(is_free && expected && !isAny(expected)) {
			const hint = new Map(map);
			infer(returns, expected, hint);
			for(const [x, y] of hint) if(y && !isAny(y) && real(y).k!=="parameter" && real(y).k!=="constant") map.set(x, y);
		}
		const hinted = new Set(known_map().keys());

		// the functions wait for the others, so the types of their parameters are known
		const isFunction = x=>x.t==="function" && x.params.some(p=>!p.type);
		for(const x of [...args.filter(x=>!isFunction(x)), ...args.filter(isFunction)]) {
			if(x.t==="spread") { typeOf(x, scope); break; }
			const wanted = wantedOf(args.indexOf(x));
			const given = typeOf(x, scope, type_params? isFunction(x)? instantiate(wanted, new Map([...map].map(([a, b])=>[a, b? widenLiteral(widenAll(b)) : ANY]))) : instantiate(wanted, known_map()) : wanted);
			if(is_free) {
				const own = new Map([...map].map(([a, b])=>[a, hinted.has(a)? undefined : b]));
				infer(wanted, given, own);
				for(const [a, b] of own) if(b && !(hinted.has(a) && !mismatch(b, map.get(a)))) { map.set(a, b); hinted.delete(a); }
			}
		}
		for(const [x, y] of map) map.set(x, !y? x.default || ANY : hinted.has(x) || node.type_args? y : isNothing(real(y))? ANY : widenLiteral(widenAll(y)));

		if(!has_spread) args.forEach((x, i)=>{
			const wanted = wantedOf(i), type = type_params? instantiate(wanted, map) : wanted;
			if(is_free && membersOf(wanted).some(y=>y.k==="parameter")) return; // its type is found from what is given
			verify(x, scope, params[i]?.optional && real(type)!==NEVER? union([type, UNDEFINED]) : type, (a, b)=>`Argument of type '${show(a)}' is not assignable to parameter of type '${show(b)}'.`);
		});
		return is_new? instance() : type_params? instantiate(returns, map) : returns;
	}

	// The type of a variable isn't followed after a test that changes it.
	function loosen(node, scope)
	{
		const found = node.t==="name" && scope.find("values", node.name);
		if(found && !found.signatures) found.type = ANY;
	}

	const widenAll = type=>{ const x = real(type); return x.k==="union"? union(x.types.map(widenLiteral)) : type; };

	// Reports if the value of the node can't be used where the type is expected. The mistakes inside of it are reported at
	// their own place.
	function verify(node, scope, expected, message)
	{
		const given = typeOf(node, scope, expected);
		if(!expected) return true;
		const wanted = real(expected), target = withoutNothing(wanted);

		if(node.t==="condition") return [node.yes, node.no].every(x=>verify(x, scope, expected, message));

		if(node.t==="object" && target.k==="object") {
			let is_right = true;
			const names = Object.keys(target.props);
			for(const x of node.items) {
				if(x.t!=="property" || x.name===undefined) continue;
				if(has(target.props, x.name)) is_right = verify(x.value, scope, target.props[x.name].optional? union([target.props[x.name].type, UNDEFINED]) : target.props[x.name].type) && is_right;
				else if(names.length && !target.index && !target.is_open && !target.signatures && !(x.name in {})) {
					report(x, `Object literal may only specify known properties, and '${x.name}' does not exist in type '${show(target)}'.${suggest(x.name, names)}`);
					is_right = false;
				}
			}
			if(!is_right) return false;
		}
		if(node.t==="array" && target.k==="array" && !node.items.every(x=>!x || x.t==="spread" || verify(x, scope, target.item))) return false;
		if(node.t==="function" && node.is_arrow && node.body.t!=="block" && !node.returns && !node.is_async && target.k==="function" && target.signatures.length===1) {
			const returns = real(target.signatures[0].returns);
			if(returns!==VOID && !verify(node.body, functionScope(node, scope), returns)) return false;
		}

		const reason = mismatch(given, wanted);
		if(!reason) return true;
		report(node, !reason.missing && message?.(given, wanted) || explain(reason));
		return false;
	}

	// The body is already typed, so its names are not looked up again.
	const functionScope = (node, scope)=>{ real(functionType(node, scope).signatures[0].returns); return scope; };


	// JSX

	function elementType(node, scope)
	{
		const { tag, attributes, children } = node;
		const path = tag.name.split(".");
		const is_html = !tag.name || path.length===1 && !/^[A-Z_$]/.test(tag.name);
		const attributeType = x=>x.value? undefined : literal(true);

		let props;
		if(!is_html) {
			const names = path.slice(1).reduce((x, name)=>({ t: "member", object: x, name, begin: tag.begin }), { t: "name", name: path[0], begin: tag.begin });
			props = propsOf(real(typeOf(names, scope)), node, scope);
		}

		const target = props && real(props);
		const is_known = target?.k==="object";
		const given = {};
		let is_open = false, is_wrong = false;

		for(const x of attributes) {
			if(x.t==="spread") {
				const type = real(typeOf(x.value, scope));
				if(type.k==="object" && !type.is_open) Object.assign(given, type.props);
				else is_open = true;
				continue;
			}
			const name = x.name;
			if(is_known && has(target.props, name)) {
				const { type, optional } = target.props[name];
				const wanted = optional? union([type, UNDEFINED]) : type;
				given[name] = { type: ANY };
				if(x.value) verify(x.value, scope, wanted, (a, b)=>`Type '${show(a)}' is not assignable to type '${show(b)}'.`);
				else { const reason = mismatch(literal(true), wanted); if(reason) report(x, explain(reason)); }
				continue;
			}
			const type = attributeType(x) ?? typeOf(x.value, scope);
			given[name] = { type: widenLiteral(type) };
			if(is_html) {
				if(/^on[A-Z]/.test(name) && !isAny(type) && membersOf(type).every(y=>!isNothing(y) && (y.k==="literal"? y.value!==false : y===STRING || y===NUMBER))) report(x, `Type '${show(type)}' is not assignable to a function.`);
			}
			else if(is_known && !target.is_open && !target.index && !/^(key|ref)$|-/.test(name)) {
				report(x, `Property '${name}' does not exist on type '${show(target)}'.${suggest(name, Object.keys(target.props))}`);
				is_wrong = true; // it can be the missing one
			}
		}

		for(const x of children) typeOf(x, scope, is_known && has(target.props, "children")? target.props.children.type : undefined);

		if(is_known && !target.is_open) {
			if(children.length) {
				if(has(target.props, "children")) given.children = { type: ANY };
				else if(!target.index) report(tag, `Property 'children' does not exist on type '${show(target)}'.`);
			}
			const missing = Object.keys(target.props).filter(x=>!target.props[x].optional && !has(given, x) && !membersOf(target.props[x].type).includes(UNDEFINED));
			if(missing.length && !is_open && !is_wrong) report(tag, missing.length===1? `Property '${missing[0]}' is missing in type '${show(object(given))}' but required in type '${show(target)}'.`
				: `Type '${show(object(given))}' is missing the following properties from type '${show(target)}': ${missing.join(", ")}`);
		}
		return ANY;
	}

	function propsOf(component, node, scope)
	{
		if(component.k==="class") return property(instanceOf(component, node.type_args?.map(x=>convert(x, scope)) ?? component.node.type_params?.map(()=>ANY)), "props");
		if(component.k!=="function" || component.signatures.length>1) return;

		const { params, type_params } = component.signatures[0];
		if(!params.length) return object({}, { name: "{}" });
		if(!type_params) return params[0].type;

		const map = new Map(type_params.map((x, i)=>[x, node.type_args?.[i] && convert(node.type_args[i], scope)]));
		if(!node.type_args) for(const x of node.attributes) {
			const declared = real(params[0].type).props?.[x.name];
			if(declared && x.value && x.value.t!=="function") infer(declared.type, widenLiteral(typeOf(x.value, scope)), map);
		}
		return instantiate(params[0].type, new Map([...map].map(([a, b])=>[a, b ?? ANY])));
	}


	// Statements

	function check(items, scope)
	{
		if(scope!==root) declareAll(items, scope);
		for(const x of items) checkStatement(x, scope);
	}

	function checkStatement(x, scope)
	{
		switch(x.t) {
		case "alias": case "interface": case "ambient": case "export": return;
		case "import": for(const y of x.names) if(!y.is_type) real(scope.values.get(y.as)?.type); return;
		case "block": check(x.items, new Scope(scope)); return;
		case "function": functionType(x, scope); return;
		case "class": checkClass(x, scope, real(scope.values.get(x.name ?? "default").type)); return;
		case "enum": x.items.forEach(y=>y.value && y.value.t!=="name" && y.value.t!=="binary" && typeOf(y.value, scope)); return;
		case "default": typeOf(x.value, scope); return;
		case "return": {
			let home = scope;
			while(home && !home.returned) home = home.parent;
			if(!home) { typeOf(x.value, scope); return; }
			if(home.wanted_return && x.value && !real(typeOf(x.value, scope, home.expected_return)).of) verify(x.value, scope, home.wanted_return);
			home.returned.push(x.value? typeOf(x.value, scope, home.expected_return) : UNDEFINED);
			return;
		}
		case "variables":
			if(!x.is_declared) for(const y of x.items) {
				if(y.loop || !y.type) typeOf(y.value, scope);
				else if(y.value) verify(y.value, scope, convert(y.type, scope));
			}
			patterns.get(x)?.forEach(real);
			return;
		}
		typeOf(x, scope);
	}

	function checkClass(node, scope, type)
	{
		const instance = instanceOf(type);
		for(const x of node.items) {
			if(x.t==="index") continue;
			const inner = new Scope(withTypeParameters(node.type_params, scope), { this_type: x.is_static? type : instance });
			if(x.t==="method") functionType(x.value, inner);
			else if(x.value?.t==="block") check(x.value.items, inner);
			else if(x.value) verify(x.value, inner, x.type && convert(x.type, inner));
		}
	}


	library = moduleOf("", library_tree ??= parseTypeScript(LIBRARY));
	home = root = moduleOf(path, tree);

	check(tree.body, root);
	while(pending.length) {
		const [module, analyze] = pending.pop();
		if(module===root) analyze();
	}

	return errors.sort((a, b)=>a.index-b.index);
}
