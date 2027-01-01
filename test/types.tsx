// Uses the API in TypeScript, to check types/lilact.d.ts by tsc: node test/types.mjs
import Lilact, {
	Component, CSSTransition, PureComponent, StrictMode, ErrorBoundary, HashRouter, Link, NavLink, Outlet, Provider, Route, Routes, Spinner, SplitPane, Suspense, Transition, checkTypes, createContext,
	Activity, Profiler, act, createRef, createRoot, hydrateRoot, flushSync, use, openInspector, useEffectEvent, useFormStatus, useOptimistic, useSyncExternalStore, forwardRef, lazy, memo, pauseUpdates, render, useActionState, useCallback, useContext, useEffect, useImperativeHandle, useLocalStorage,
	emotion, type EmotionObject, useMemo, useNavigate, useParams, useReducer, useRef, useMatch, useSearchParams, Navigate, useSelector, useState, useTransition, type FC, type Node, type Ref,
} from "lilact";
import { createStore } from "redux";
import { css } from "@emotion/css";

const saved = <form action={async data => { const file: FormDataEntryValue | null = data.get("file"); await file; }}><button formAction="/other"/></form>;
// @ts-expect-error for tsc only: an action receives the data, and not the event
const older = <form action={event => { event.preventDefault(); }}/>;
const boxed: EmotionObject = { color: "red", padding: [4, "1em"], "&:hover": { opacity: 0.5, "& > b": { "--gap": 2 } } };
const names: string = emotion.cx("a", { b: true, c: undefined }, [emotion.css(boxed, false, emotion.css`color: ${"red"}; ${boxed}`), null], emotion.keyframes({ from: { top: 0 }, to: { top: 5 } }));
emotion.injectGlobal`body { margin: ${0}; }`;
emotion.cache.sheet.speedy(false);
// @ts-expect-error for tsc only: a function isn't a style
emotion.css(() => names);

interface User { id: number; name: string; email?: string }
type Action = { type: "add"; user: User } | { type: "remove"; id: number };

const Theme = createContext("dark");
const store = createStore((state: { users: User[] } = { users: [] }) => state);

const Row = memo(({ user, onPick }: { user: User; onPick?: (id: number) => void }) => (
	<li key={user.id} onClick={() => onPick?.(user.id)} className={css({ color: "red" })} style={{ marginTop: 5, "--gap": 2 }}>{user.name}</li>
));

const Field = forwardRef<HTMLInputElement, { label: string }>(({ label }, ref) => <label>{label}<input ref={ref} type="text"/></label>);

interface DiceHandle { roll(): void }
const Dice = ({ handle }: { handle: Ref<DiceHandle> }) => {
	const [value, setValue] = useState(1);
	useImperativeHandle(handle, () => ({ roll: () => setValue(6) }), []);
	return <b>{value}</b>;
};

class Clock extends Component<{ step: number; children?: Node }, { ticks: number }> {
	static getDerivedStateFromError() { return { ticks: 0 }; }
	state = { ticks: 0 };
	tick = () => this.setState(({ ticks }, { step }) => ({ ticks: ticks + step }));
	render() { return <p onClick={this.tick}>{this.state.ticks}{this.props.children}</p>; }
}

const Panel: FC<{ title: string; children?: Node }> = ({ title, children }) => {
	const theme = useContext(Theme);
	const [users, dispatch] = useReducer((state: User[], action: Action) => action.type === "add" ? [...state, action.user] : state.filter(x => x.id !== action.id), []);
	const [picked, setPicked] = useState<User | null>(null);
	const [size, setSize] = useLocalStorage(["panel", "size"], 0.5);
	const [message, submit, isPending] = useActionState(async (previous: string, data: FormData) => String(data.get("name")), "");
	const [isSaving, startSaving] = useTransition();
	const field = useRef<HTMLInputElement>(null), later = useRef<HTMLParagraphElement>();
	const latest: number | null | undefined = useRef<number>().current;
	const dice = useRef<DiceHandle>(null);
	const [search, setSearch] = useSearchParams({ page: "1", tags: ["a", "b"] }), match = useMatch({ path: "/users/:id", end: false });
	useEffect(() => { setSearch(current => { current.set("page", match?.params.id ?? search.get("page") ?? ""); return current; }, { replace: true }); }, []);
	const count = useMemo(() => users.length, [users]);
	const pick = useCallback((id: number) => setPicked(users.find(x => x.id === id) ?? null), [users]);
	const total = useSelector((state: { users: User[] }) => state.users.length);
	const navigate = useNavigate();
	const { id } = useParams();

	useEffect(() => {
		field.current?.focus();
		const timer = setInterval(() => dice.current?.roll(), 100);
		return () => clearInterval(timer);
	}, []);

	return (
		<section title={title} hidden={isPending || isSaving}>
			<form action={submit}><input name="name" value={message.trim()} onChange={event => navigate("/" + event.target.value)}/></form>
			<button onClick={event => { event.preventDefault(); dispatch({ type: "remove", id: Number(id) }); startSaving(async () => { await 1; }); }}>{theme.toUpperCase()}</button>
			<ul>{users.map(user => <Row key={user.id} user={user} onPick={pick}/>)}</ul>
			<ErrorBoundary fallback={<p/>} resetKeys={[id]}><Navigate to={{ search: "a=1" }} replace/></ErrorBoundary>
			<Field label="a" ref={field}/><Dice handle={dice}/>
			<p ref={later}>{latest}</p><CSSTransition in timeout={{ enter: 1, exit: 2 }} classNames={{ enter: "a", enterActive: "b", exitDone: "c" }}><p/></CSSTransition>
			<SplitPane mode="vertical" position={size} onSizeChange={setSize}><p/><p/></SplitPane>
			<svg viewBox="0 0 1 1"><circle r={count + total} strokeWidth={2}/></svg>
			{picked && picked.name}{children}
			<Clock step={2}>text</Clock>
			<Transition in timeout={100}>{(state: string) => <i>{state}</i>}</Transition>
		</section>
	);
};

class Item extends PureComponent<{ name: string }> {
	field = createRef<HTMLInputElement>();
	componentDidMount() { this.field.current?.focus(); }
	render() { return <StrictMode><input ref={this.field}/><Theme.Consumer>{theme => <b>{theme.toUpperCase()}{this.props.name}</b>}</Theme.Consumer></StrictMode>; }
}

const listeners = new Set<() => void>();
const subscribe = (update: () => void) => { listeners.add(update); return () => { listeners.delete(update); }; };
const Width = () => <p>{useSyncExternalStore(subscribe, () => window.innerWidth).toFixed()}</p>;
const Loaded = ({ request }: { request: Promise<User> }) => <p>{use(request).name.trim()}{use(Theme).trim()}</p>;
const Same = memo(({ user }: { user: User }) => <p>{user.name}</p>, (previous, next) => previous.user.id === next.user.id);
export const parts = <><Item name="a"/><Width/><Loaded request={Promise.resolve({ id: 1, name: "a" })}/><Same user={{ id: 1, name: "a" }}/></>;

const Page = lazy(async () => ({ default: Panel }));

hydrateRoot(document, <p/>, { identifierPrefix: "a", onRecoverableError: (error, { componentStack }) => console.log(error, componentStack.length) }).render(<b/>);
// @ts-expect-error for tsc only
hydrateRoot("#app");
createRoot("#app").render(
	<Provider store={store}><Theme.Provider value="light"><HashRouter>
		<Link to="/a">a</Link><NavLink to="/b" end className={({ isActive }) => isActive ? "on" : ""}>b</NavLink>
		<ErrorBoundary Fallback={({ error, reset }) => <button onClick={reset}>{error.message}</button>}>
			<Suspense fallback={<Spinner size={20}/>}><Routes><Route path="/:id" element={<Page title="t"><Outlet/></Page>}><Route index element="first"/></Route></Routes></Suspense>
		</ErrorBoundary>
	</HashRouter></Theme.Provider></Provider>
);
render(<Panel title="x"/>, document.body);

const resume = pauseUpdates(document.body);
resume();
Lilact.debug = true;
Lilact.typeErrorHandler = errors => { errors[0].lineNumber.toFixed(); };
checkTypes("a.tsx").map(x => x.message.trim());

// @ts-expect-error
export const e1 = <Panel/>;
// @ts-expect-error
export const e2 = <Panel title={5}/>;
// @ts-expect-error
export const e3 = <Panel titel="x"/>;
// @ts-expect-error
export const e4 = <Row user={{ id: "1", name: "a" }}/>;
// @ts-expect-error
export const e5 = <Clock/>;
// @ts-expect-error
export const e6: [string, any] = useState(1);
// @ts-expect-error
useActionState((n: number) => n, "a");
// @ts-expect-error
export const e7 = <Item name={1}/>;
// @ts-expect-error
export const e8: number = use(Theme);

const Status = () => { const { pending, data } = useFormStatus(); return <button disabled={pending}>{String(data?.get("a"))}</button>; };
const List = ({ items }: { items: string[] }) => {
	const [shown, add] = useOptimistic(items, (all, item: string) => [...all, item]);
	const log = useEffectEvent((text: string) => { flushSync(() => add(text)); });
	return <Profiler id="list"><Activity mode="hidden"><Status/>{shown.join()}</Activity><button onClick={() => log("a")}/></Profiler>;
};
export const element = <List items={["a"]}/>;
act(() => 5).then(x => x.toFixed());

openInspector().then(x => x.close());
openInspector({ onOpenSource: ({ fileName, lineNumber }, { name, props }) => `${fileName.trim()}${lineNumber.toFixed()}${name.trim()}${Object.keys(props)}`, actions: [{ title: "a", onClick: x => x.usedAt?.columnNumber.toFixed() }], side: "left" }).then(x => x.select(x.selected?.elements[0]));
// @ts-expect-error for tsc only: these types are in another file
openInspector({ side: "top" });
