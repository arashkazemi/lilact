/*
	What the type checker finds, and what it doesn't. The table of the README is made of this list, so keep them the same.
	Every line that ends with //! is a mistake. All of them are reported by tsc.
*/

const shared = `import { useState, useReducer, useRef, useMemo, useContext, createContext, memo, Component, type FC } from "lilact";
type Size = "small" | "large";
interface User { id: number; name: string; tags: string[] }
interface Props { user: User; size?: Size; onPick?: (id: number) => void }
const user: User = { id: 1, name: "a", tags: [] };
const add = (a: number, b = 1) => a + b;
`;

export const found = {
	"props of the components": `
const Card = ({ user, size, onPick }: Props) => <p onClick={() => onPick?.(user.id)}>{user.name}{size}</p>;
const Same: FC<Props> = Card; const Kept = memo(Card);
class Old extends Component<{ step: number }, {}> { render() { return this.props.step; } }
const right = [<Card user={user}/>, <Card user={user} size="small" onPick={id => id.toFixed()} key="k"/>, <Old step={1}/>];
const a = <Card/>; //!
const b = <Card user={user} size="huge"/>; //!
const c = <Card user={user} sise="small"/>; //!
const d = <Kept user={{ id: "1", name: "a", tags: [] }}/>; //!
const e = <Same user={user} onPick={id => id.trim()}/>; //!
const f = <Old step="1"/>; //!`,

	"arguments and returned values of the functions": `
add(1); add(1, 2);
add(); //!
add(1, 2, 3); //!
add("1"); //!
const text: string = add(1); //!
function name(): string { return 5; } //!
async function load(): Promise<User> { return user; }
const wait = async () => { const x: string = await load(); return x; }; //!`,

	"variables and assignments": `
let count = 0; count = 5;
count = "a"; //!
const fixed = 1;
fixed = 2; //!
const nothing: string = null; //!
const list: number[] = [1, 2];
list.push("3"); //!
const pair: [number, string] = ["a", 1]; //!
user.id = "2"; //!`,

	"properties of the objects": `
user.nme; //!
user.name.toUpercase(); //!
[user].map(x => x.nam); //!
const { id, title } = user; //!
const other: User = { id: 1, name: "a", tags: [], age: 5 }; //!
const short: User = { id: 1, name: "a" }; //!`,

	"unions, enums and utility types": `
let size: Size = "small"; size = "large";
size = "medium"; //!
const isBig = (x: Size) => x === "larg"; //!
enum Color { Red, Green } const color: Color = Color.Red;
Color.Blue; //!
const part: Partial<User> = { id: 1 };
const pick: Pick<User, "id"> = { name: "a" }; //!
const map: Record<string, number> = { a: "1" }; //!
const key: keyof User = "nam"; //!`,

	"hooks": `
const App = () => {
	const [n, setN] = useState(0); setN(x => x + 1);
	setN("1"); //!
	const [picked, setPicked] = useState<User | null>(null); setPicked(user);
	setPicked({ id: 1 }); //!
	const [, dispatch] = useReducer((s: number, a: { type: "add" }) => s, 0); dispatch({ type: "add" });
	dispatch({ type: "ad" }); //!
	const ref = useRef<number>(0);
	ref.current = "1"; //!
	const total: string = useMemo(() => n * 2, [n]); //!
	return total;
};
const Theme = createContext({ color: "red" });
const Label = () => useContext(Theme).colour; //!`,

	"classes and generics": `
class Animal { constructor(public name: string) {} speak(times: number): string { return this.name.repeat(times); } }
class Dog extends Animal { bark() { return this.speak(1); } }
const dog = new Dog("a"); dog.bark(); const animal: Animal = dog;
dog.brk(); //!
dog.speak("2"); //!
new Dog(); //!
function first<T>(list: T[]): T { return list[0]; }
const n: number = first([1]);
const s: number = first(["a"]); //!`,

	"names and imports": `
import { value, type Shape } from "./other.ts"; import { missing } from "./other.ts"; //!
const shape: Shape = { x: 1 }; value.toFixed();
const wrong: Shape = { x: "1" }; //!
undefinedName; //!`,

	"what may be nothing, if it isn't tested anywhere": `
const city = (address: { city: string } | null) => address.city; //!
const tested = (place: { city: string } | null) => { if (!place) return ""; return place.city; };`,
};

// These are silent.
export const missed = {
	"null and undefined that are passed on": `
const f = (x: string | undefined) => { const y: string = x; return y; }; //!`,

	"the changes of the types by conditions": `
const g = (x: number | string) => { if (typeof x === "string") return x.toFixed(); return x; }; //!`,

	"HTML elements, and the API of the browser": `
const a = <input vlaue={5} maxLength="a"/>;
document.title.toFixed(); //!`,

	"conditional, mapped and template literal types": `
type Is<T> = T extends string ? "yes" : "no"; const b: Is<string> = "no"; //!
type Flags = { [K in "a" | "b"]: boolean }; const flags: Flags = { a: 1, b: true }; //!
type Id = \`id-\${number}\`; const id: Id = "x"; //!`,

	"overloaded functions, that several of their forms fit": `
function over(x: string): string; function over(x: number): number; function over(x: any) { return x; }
over(true); //!`,

	"libraries that are not a part of Lilact": `
import { createStore } from "redux"; createStore(5); //!`,

	"functions that don't always return, and unused names": `
const unused = 1; const h = (x: boolean): number => { if (x) return 1; }; //!`,
};

export const other = `export const value = 1; export interface Shape { x: number }`;
export const codeOf = part => shared + part.trim();
