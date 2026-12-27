// The syntax of TypeScript that is supported. types.mjs compares what remains of it with the result of esbuild.
import type { A1 } from "./a";
import { type B1, b2, type C1 as C2 } from "./b";
import type D1 from "./d"; import D2, { type D3 } from "./d2";
import def, * as all from "./e";
import { onlyType } from "./f";
export type { A1 };
export { type B1, b2 as renamed };
export type * from "./types";
export * as names from "./names";

declare const declared: number;
declare function declaredFunction(x: number): void;
declare module "x" { export const y: string; }
declare global { interface Window { own?: number } }
declare class Declared<T> { x: T; m(): void }

type Simple = string | number | null | undefined | void | never | unknown | any | object | symbol | bigint;
type Literal = "a" | 'b' | 1 | -1 | 1n | true | `x${string}-${number}`;
type Fn = (a: number, b?: string, ...rest: boolean[]) => void;
type Ctor = new (a: number) => Date; type AbstractCtor = abstract new () => object;
type Tuple = [a: string, b?: number, ...rest: boolean[]]; type ReadOnly = readonly string[]; type Unique = unique symbol;
type Mapped<T> = { readonly [K in keyof T]?: T[K] }; type Mapped2<T> = { -readonly [K in keyof T as `get${string & K}`]-?: () => T[K] };
type Conditional<T> = T extends (infer U)[] ? U : T extends (...args: infer P) => infer R ? [P, R] : never;
type Deep = { a: { b: { c: string }[] }["b"][number]["c"]; get x(): number; set x(v: number); (call: number): string; new (x: string): Deep; [key: string]: any; method?<T>(x: T): T; };
type Query = typeof all.b.c; type Query2 = typeof def<string>; type Import = import("./g").H<string>["x"]; type Generic = Map<string, Array<Set<number>>>;
type Predicate = (x: unknown) => x is string; type Asserts = (x: unknown) => asserts x is string; type Asserts2 = (x: unknown) => asserts x; type This = (this: Window) => this;
type Multi =
	| "first"
	| "second";

interface Shape<T = string, U extends object = {}> extends Base<T>, Other { a: T; b?: U; readonly c: number; m(x: number): string; m(x: string): string }
interface Base<T> { base?: T } interface Other {}

namespace Space { export type Inside = 1; export interface Deep { x: Inside } }

abstract class Animal<T extends string = "a"> extends Object implements Other, Shape<T> {
	a!: T; b?: object; readonly c = 1; static count: number = 0; private secret: string = "s"; protected x?: number; declare ghost: string; #own: number = 1;
	static { this.count = 2; }
	constructor(name: string, age: number = 3, other?: T) { super(); this.x = age; }
	abstract speak(): void;
	abstract readonly kind: string;
	m(x: number): string; m(x: string): string; m(x: any): any { return x as string; }
	get own(): number { return this.#own; } set own(v: number) { this.#own = v; }
	async *many<U>(x: U): AsyncGenerator<U> { yield x; }
	static make<T>(this: void, x: T): T { return x; }
	private static override readonly z?: number = 4;
	[key: string]: any;
	["computed" + 1]: number = 5;
	arrow = <V,>(x: V): V => x;
}
class Dog extends Animal<"a"> { override speak(): void {} kind = "dog"; }

function overload(a: string): string; function overload(a: number): number;
function overload<T>(this: any, a: T, { b, c = 1 }: { b?: number; c?: number } = {}, [d]: [number?] = [], ...e: any[]): T { return a; }
function isText(x: unknown): x is string { return typeof x === "string"; }
function assertText(x: unknown): asserts x is string { if (!isText(x)) throw new Error("no"); }
export default function component<T extends { id: number }>({ list, draw }: { list: T[]; draw: (x: T) => any }) { return <ul>{list.map((x): any => <li key={x.id}>{draw(x)}</li>)}</ul>; }

const one = 1 as number, two = { a: 1 } as const, three = def!, four = all.b!.c![0]!.d, five = (x: number): number => x, six = async <T,>(x: T): Promise<T> => x, seven = def satisfies object;
const eight = one as unknown as string, nine = one < two.a && two.a > one, ten = def<string>("x"), eleven = new Map<string, Array<number>>(), twelve = def<string>, thirteen = b2 ? (x: number) => x : (y: string): string => y;
const fourteen = one ? (two) : three, fifteen = one ? (a: any) : any => a : null, sixteen = (one < two.a), seventeen = def<Set<Map<string, number>>>`text ${one as number}`;
let later: string, list: { a: number }[] = [], both: typeof one | undefined = undefined, fn: (a: number) => (b: string) => void, sure!: number;
for (const x of list as { a: number }[]) console.log(x!.a); for (let i: number = 0; i < 3; i++) {} for (const k in two as object) { k; }
try { later = "x"; } catch (e: unknown) { later = String(e as Error); }
label: while (one as any) { break label; }
later! += "y"; (later as any) = 3; list![0]!.a++;
const { a: renamed2, ...others }: { a: number; b?: string } = two as any; const [p, q = 2]: [number, number?] = [1];
if (one! > 0) { type Local = string; const y: Local = "l"; y; } else { interface Inner { z: number } }
const type = 1, of = 2, as = 3, is = 4, declare = 5, namespace = 6, readonly = 7, satisfies = 8, abstract = 9, keyof = 10, infer = 11;
const words = { type, as, of: of as number, get: 1, set: 2, async: 3, static: 4, declare() { return declare; }, readonly: readonly as number, abstract: <b>{abstract as number}</b>, is, keyof, infer, satisfies, namespace };
type
	NextLine = string;
const Box = <T,>({ x }: { x: T }) => <><p {...(others as object)} title={`${x as any}`}>{(x as any) ?? "none"} a &lt; b</p>{/* comment */}</>; const drawn = <Box<string> x="a" />;
export { Dog, overload, assertText, one, eight, nine, ten, eleven, twelve, thirteen, fourteen, fifteen, sixteen, seventeen, five, six, seven, four, fn, both, sure, words, renamed2, p, q, Box, drawn, onlyType as notType };
export abstract class Last {} export declare const nothing: number; export interface Gone {}
