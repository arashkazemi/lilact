// The types of the API of Lilact, for tsc and the editors. Lilact itself doesn't use this file.

import * as reduxModule from "redux";
import type { Action, Dispatch as ReduxDispatch, Store, UnknownAction } from "redux";

export {};

// Elements and components

export interface Element { type: any; key: Key | null; props: any; entity: any }
/** What can be drawn. The functions are called with the props of the component that they are in, like render props. */
export type Node = Element | string | number | bigint | boolean | null | undefined | Iterable<Node> | ((...args: any[]) => Node);
export type Key = string | number;

export interface RefObject<T> { current: T }
export type Ref<T> = RefObject<T | null | undefined> | RefObject<T> | ((value: T | null) => void | (() => void)) | null;

export type FunctionComponent<P = {}> = ((props: P) => Node) & { displayName?: string; defaultProps?: Partial<P>; propTypes?: any };
export type FC<P = {}> = FunctionComponent<P>;
export interface ComponentClass<P = {}> { new(props: P): Component<P, any>; displayName?: string; defaultProps?: Partial<P>; propTypes?: any }
export type ComponentType<P = {}> = FunctionComponent<P> | ComponentClass<P>;
export type PropsWithChildren<P = {}> = P & { children?: Node };
export type ComponentProps<T> = T extends keyof JSX.IntrinsicElements ? JSX.IntrinsicElements[T]
	: T extends new (props: infer P) => any ? P : T extends (props: infer P, ...args: any[]) => any ? P : never;

export interface ErrorInfo { componentStack: any[]; componentStackLog: string }

export class Component<P = {}, S = {}> {
	static contextType?: Context<any>;
	constructor(props: P);
	props: Readonly<P> & { readonly children?: any };
	state: Readonly<S>;
	context: any;
	readonly displayName: string;
	setState(state: Partial<S> | null | ((state: S, props: P) => Partial<S> | null), callback?: () => void): void;
	forceUpdate(callback?: () => void): void;
	render(): Node;
	componentDidMount?(): void;
	componentDidUpdate?(previousProps: P, previousState: S, snapshot?: any): void;
	componentWillUnmount?(): void;
	componentDidCatch?(error: any, info: ErrorInfo): void;
	shouldComponentUpdate?(nextProps: P, nextState: S, nextContext?: any): boolean;
	getSnapshotBeforeUpdate?(previousProps: P, previousState: S): any;
	getChildContext?(): any;
}

/** Renders only if its props or its state are changed. */
export class PureComponent<P = {}, S = {}> extends Component<P, S> {}

export function createElement(type: any, props?: any, ...children: Node[]): Element;
export const createComponent: typeof createElement;
export function cloneElement(element: Element, props?: any, ...children: Node[]): Element;
export const cloneComponent: typeof cloneElement;
export function isValidElement(value: unknown): value is Element;
export const isValidComponent: typeof isValidElement;

export const Fragment: FC<{ children?: Node; key?: Key }>;
export const Profiler: FC<{ id?: string; onRender?: Function; children?: Node }>;
export const Activity: FC<{ mode?: "visible" | "hidden"; children?: Node }>;
export const StrictMode: FC<{ children?: Node; key?: Key }>;
export function createRef<T = any>(): RefObject<T | null>;
export function createPortal(children: Node, container: globalThis.Element): Element;
export function memo<T extends ComponentType<any>>(component: T, isEqual?: (previous: Readonly<ComponentProps<T>>, next: Readonly<ComponentProps<T>>) => boolean): T;
export function forwardRef<T, P = {}>(render: (props: P, ref: Ref<T>) => Node): FC<P & { ref?: Ref<T> }>;
export function lazy<T extends ComponentType<any>>(load: () => T | { default: T } | Promise<T | { default: T }>): T;
export function findDOMNode(component: any): globalThis.Element | null;

export const Children: {
	map<T, R>(children: T | readonly T[], callback: (child: T, index: number) => R): R[];
	forEach<T>(children: T | readonly T[], callback: (child: T, index: number) => void): void;
	count(children: any): number;
	only<T>(children: T): T;
	toArray(children: any): any[];
};

export interface Root { render(element: Node): void; unmount(): void }
export interface RootOptions {
	onCaughtError?: (error: any, info: { componentStack: string; errorBoundary: Component<any, any> }) => void;
	onUncaughtError?: (error: any, info: { componentStack: string }) => void;
}
export function createRoot(element: globalThis.Element | DocumentFragment | string, options?: RootOptions): Root;
/** Takes over what `lilact/server` has drawn. */
export function hydrateRoot(element: globalThis.Element | Document | string, children: Node, options?: RootOptions & {
	identifierPrefix?: string;
	onRecoverableError?: (error: any, info: { componentStack: string }) => void;
}): Root;
export function render(element: Node, container: globalThis.Element | string): void;
export function flushUpdates(): void;

export type UpdateTarget = Component<any, any> | globalThis.Element | RefObject<any>;
export function pauseUpdates(target: UpdateTarget): () => void;
/** Opens the panel that shows the components of the page. See `lilact/inspector`. */
export function openInspector(options?: import("./inspector").InspectorOptions): Promise<import("./inspector").InspectorPanel>;
export function resumeUpdates(target: UpdateTarget): void;
export function getComponentUnderPointer(): Promise<any>;


// Hooks

export type SetStateAction<S> = S | ((previous: S) => S);
export type Dispatch<A> = (action: A) => void;
export type Dependencies = readonly unknown[] | object;
export type EffectCallback = () => void | (() => void);

export function useState<S>(initial: S | (() => S)): [S, Dispatch<SetStateAction<S>>];
export function useState<S = undefined>(): [S | undefined, Dispatch<SetStateAction<S | undefined>>];
export function useReducer<S, A = any>(reducer: (state: S, action: A) => S, initial: S): [S, Dispatch<A>];
export function useReducer<S, A, I>(reducer: (state: S, action: A) => S, initial: I, init: (initial: I) => S): [S, Dispatch<A>];
export function useRef<T>(initial: T): RefObject<T>;
export function useRef<T>(initial: T | null): RefObject<T | null>;
export function useRef<T = undefined>(): RefObject<T | null | undefined>;
export function useEffect(effect: EffectCallback, dependencies?: Dependencies): void;
export function useLayoutEffect(effect: EffectCallback, dependencies?: Dependencies): void;
export function useInsertionEffect(effect: EffectCallback, dependencies?: Dependencies): void;
export function useMemo<T>(create: () => T, dependencies?: Dependencies): T;
export function useCallback<T extends Function>(callback: T, dependencies?: Dependencies): T;
export function useId(prefix?: string): string;
export function useTransition(): [boolean, <T>(callback: () => T | Promise<T>) => Promise<T>];
export function startTransition(callback: () => void): void;
export function useDeferredValue<T>(value: T, initial?: T): T;
export function useActionState<S, P = FormData>(action: (state: S, payload: P) => S | Promise<S>, initial: S): [S, (payload: P) => void, boolean];
export function useImperativeHandle<T>(ref: Ref<T> | undefined, create: () => T, dependencies?: Dependencies): void;
export function useDebugValue<T>(value: T, format?: (value: T) => any): void;
export function useLocalStorage<T>(key: string | readonly string[], initial: T): [T, Dispatch<SetStateAction<T>>];

export interface Context<T> { (props: { value: T; children?: Node }): Node; Provider: FC<{ value: T; children?: Node }>; Consumer: FC<{ children: (value: T) => Node }>; default: T; displayName?: string }
export function createContext<T>(value: T): Context<T>;
export function createContext<T>(): Context<T | undefined>;
export function useContext<T>(context: Context<T>): T;
export function useEffectEvent<T extends Function>(callback: T): T;
export function useOptimistic<S, V = S | ((state: S) => S)>(state: S, update?: (state: S, value: V) => S): [S, (value: V) => void];
export function useFormStatus(): { pending: boolean; data: FormData | null; method: string | null; action: Function | null };
export function act<T>(callback: () => T | Promise<T>): Promise<T>;
export function flushSync<T>(callback: () => T): T;
export function use<T>(resource: PromiseLike<T> | Context<T>): T;
export function useSyncExternalStore<T>(subscribe: (update: () => void) => () => void, getSnapshot: () => T, getServerSnapshot?: () => T): T;


// Included components

export type Style = CSSProperties | string;
interface Styled { className?: string; style?: Style }

export const ErrorBoundary: ComponentClass<{ children?: Node; Fallback?: ComponentType<{ error: any; reset: () => void }>; fallback?: Node; resetKeys?: readonly unknown[]; onError?: (error: any, info: ErrorInfo) => void }>;
export const Suspense: ComponentClass<{ children?: Node; fallback?: Node; minDelay?: number; minShowTime?: number }>;
export const Spinner: FC<Styled & { size?: number; color?: string; strokeWidth?: number; "aria-label"?: string }>;
export const DragHandle: FC<Styled & { children?: Node; data?: any; onStart?: (data: any) => void; onDelta?: (x: number, y: number, data: any) => void; onEnd?: (event: "up" | "cancel", data: any) => void }>;
export const SplitPane: FC<Styled & {
	children?: Node; ref?: Ref<any>; mode?: "horizontal" | "vertical"; position?: number; defaultPosition?: number; min?: number; max?: number;
	splitterSize?: number; resizePolicy?: "proportional" | "fixFirst" | "fixSecond"; onSizeChange?: (position: number) => void;
	firstPaneStyle?: Style; secondPaneStyle?: Style; splitterStyle?: Style; splitterChild?: Node;
}>;

export type TransitionTimeout = number | { enter?: number; exit?: number; appear?: number };
interface TransitionEvents {
	onEnter?: (...args: any[]) => void; onEntering?: (...args: any[]) => void; onEntered?: (...args: any[]) => void;
	onExit?: (...args: any[]) => void; onExiting?: (...args: any[]) => void; onExited?: (...args: any[]) => void;
}
interface TransitionOptions extends TransitionEvents { timeout?: TransitionTimeout; mountOnEnter?: boolean; unmountOnExit?: boolean; appear?: boolean }
export const Transition: FC<TransitionOptions & { in?: boolean; children?: Node }>;
export type TransitionClasses = string | Partial<Record<`${"enter" | "exit" | "appear"}${"" | "Active" | "Done"}`, string>>;
export const CSSTransition: FC<TransitionOptions & { in?: boolean; classNames?: TransitionClasses; children?: Node }>;
export const SwitchTransition: FC<TransitionOptions & { activeKey?: any; mode?: "out-in" | "in-out"; classNames?: TransitionClasses; children?: Node; csstProps?: any }>;
export const TransitionGroup: FC<{ children?: Node }>;


// Router

export type To = string | { pathname?: string; search?: string; hash?: string };
export interface Location { pathname: string; search: string; hash: string; state?: any }
export interface NavigateOptions { replace?: boolean; state?: any }
type LinkProps = Omit<HTMLAttributes<HTMLAnchorElement>, "className" | "style"> & NavigateOptions & { to: To };

export const HashRouter: FC<{ children?: Node; basename?: string }>;
export const Routes: FC<{ children?: Node }>;
export const Route: FC<{ path?: string; index?: boolean; element?: Node; children?: Node }>;
export const Outlet: FC<{}>;
export const Link: FC<LinkProps & Styled>;
type ByActivity<T> = T | ((state: { isActive: boolean }) => T | undefined);
export const NavLink: FC<LinkProps & { end?: boolean; className?: ByActivity<string>; style?: ByActivity<Style>; activeClassName?: string; activeStyle?: CSSProperties }>;
export const Navigate: FC<NavigateOptions & { to: To }>;
export function useLocation(): Location;
export function useNavigate(): (to: To | number, options?: NavigateOptions) => void;
export function useParams<T extends Record<string, string | undefined> = Record<string, string>>(): T;
export type SearchParamsInit = string | URLSearchParams | [string, string][] | Record<string, unknown>;
export function useSearchParams(initial?: SearchParamsInit): [URLSearchParams, (next: SearchParamsInit | ((current: URLSearchParams) => SearchParamsInit), options?: NavigateOptions) => void];
export interface PathMatch { params: Record<string, string>; pathname: string; pathnameBase: string; pattern: { path: string; end: boolean } }
export function useMatch(pattern: string | { path: string; end?: boolean }): PathMatch | null;


// Redux and Emotion

export const redux: typeof reduxModule;
export type EmotionClass = string | boolean | null | undefined | { [name: string]: boolean | null | undefined } | EmotionClass[];
export type EmotionStyle = string | number | boolean | null | undefined | EmotionObject | readonly EmotionStyle[];
/** The names of the styles, and the selectors with their own styles, like `"&:hover"`. */
export type EmotionObject = { [name: string]: EmotionStyle } & { [K in keyof CSSProperties]?: EmotionStyle };
type EmotionTag<T> = { (template: TemplateStringsArray, ...values: EmotionStyle[]): T; (...styles: EmotionStyle[]): T };
export interface EmotionSheet { key: string; nonce?: string; container: globalThis.Node; tags: HTMLStyleElement[]; insert(rule: string): void; hydrate(tags: HTMLStyleElement[]): void; flush(): void; speedy(value: boolean): void; [name: string]: any }

/** `@emotion/css`, as it is included in Lilact. */
export const emotion: {
	css: EmotionTag<string>;
	keyframes: EmotionTag<string>;
	injectGlobal: EmotionTag<void>;
	cx(...names: EmotionClass[]): string;
	merge(names: string): string;
	getRegisteredStyles(registered: string[], names: string): string;
	hydrate(ids: string[]): void;
	flush(): void;
	sheet: EmotionSheet;
	cache: { key: string; nonce?: string; sheet: EmotionSheet; inserted: Record<string, string | true | undefined>; registered: Record<string, string | undefined>; insert(...values: any[]): any; compat?: true };
};
export const Provider: FC<{ store: Store<any, any>; children?: Node }>;
export function useStore<S = any, A extends Action = UnknownAction>(): Store<S, A>;
export function useDispatch(): ReduxDispatch<any>;
export function useSelector<S = any, R = unknown>(selector: (state: S) => R, isEqual?: (a: R, b: R) => boolean): R;
export function connect(mapState?: ((state: any, props?: any) => any) | null, mapDispatch?: any): (component: ComponentType<any>) => FC<any>;
export const combineReducers: typeof reduxModule.combineReducers;


// Modules and errors

export interface RunOptions { forceReload?: boolean }
export function run(code: string, path?: string, options?: RunOptions): any;
export function require(path: string, options?: RunOptions & { isLazy?: boolean }): any;
export function runScripts(): Promise<void>;

export interface TracedError { name: string; message: string; fileName: string | null; lineNumber: number | null; columnNumber: number | null; componentStackLog?: string; [name: string]: any }
export interface TypeError extends TracedError { fileName: string; lineNumber: number; columnNumber: number }
export function traceError(error: any, fileName?: string | null): TracedError;
export function globalErrorHandler(error: any): TracedError;
export function checkTypes(path?: string): TypeError[];
export function typeErrorHandler(errors: TypeError[]): void;


// Timers and helpers

export function pauseTimers(): void;
export function resumeTimers(): void;
export function resetTimers(): void;
export function grabTimers(): void;
export function releaseTimers(): void;
export function timeoutPromise(duration?: number): Promise<any> & { [name: string]: any };
export function animationFramePromise(): Promise<any>;
export function shallowEqual(a: any, b: any, ignore?: string): boolean;
export function deepEqual(a: any, b: any): boolean;

export const PropTypes: any;
export const VERSION: string;

/** The object that has all of the API, and the settings. */
declare const Lilact: Omit<typeof import("./lilact"), "default" | "globalErrorHandler" | "typeErrorHandler"> & {
	debug: boolean;
	defaultTransitionTimeout: number;
	defaultIsEqual: (a: any, b: any) => boolean;
	resolver?: (path: string) => string | null | undefined;
	importObjectPaths: Record<string, any>;
	transpilerConfig: Record<string, any>;
	error: TracedError | null;
	globalErrorHandler: (error: any) => TracedError;
	typeErrorHandler: (errors: TypeError[]) => void;
	[name: string]: any;
};
export default Lilact;


// Events and attributes

export type LilactEvent<E, T> = E & { readonly currentTarget: T; readonly nativeEvent: E; persist(): void; isDefaultPrevented(): boolean; isPropagationStopped(): boolean };
export type EventHandler<E, T> = (event: LilactEvent<E, T>) => any;
/** The target of the events of the fields is the field itself. */
export type ChangeEvent<T = globalThis.Element> = LilactEvent<Event, T> & { readonly target: T };

export type CSSProperties = { [K in Exclude<keyof CSSStyleDeclaration, number | "length" | "parentRule" | "item" | "getPropertyValue" | "getPropertyPriority" | "setProperty" | "removeProperty">]?: string | number | null } & { [name: `--${string}`]: string | number | null };

export interface HTMLAttributes<T> {
	key?: Key | null;
	ref?: Ref<T>;
	children?: Node;
	className?: string;
	id?: string;
	title?: string;
	style?: Style;
	hidden?: boolean;
	tabIndex?: number;
	dangerouslySetInnerHTML?: { __html: string };
	onClick?: EventHandler<MouseEvent, T>;
	onDblClick?: EventHandler<MouseEvent, T>;
	onDoubleClick?: EventHandler<MouseEvent, T>;
	onMouseEnter?: EventHandler<MouseEvent, T>;
	onMouseLeave?: EventHandler<MouseEvent, T>;
	onContextMenu?: EventHandler<MouseEvent, T>;
	onMouseDown?: EventHandler<MouseEvent, T>;
	onMouseUp?: EventHandler<MouseEvent, T>;
	onMouseMove?: EventHandler<MouseEvent, T>;
	onMouseOver?: EventHandler<MouseEvent, T>;
	onMouseOut?: EventHandler<MouseEvent, T>;
	onPointerDown?: EventHandler<PointerEvent, T>;
	onPointerUp?: EventHandler<PointerEvent, T>;
	onPointerMove?: EventHandler<PointerEvent, T>;
	onPointerEnter?: EventHandler<PointerEvent, T>;
	onPointerLeave?: EventHandler<PointerEvent, T>;
	onTouchStart?: EventHandler<TouchEvent, T>;
	onTouchMove?: EventHandler<TouchEvent, T>;
	onTouchEnd?: EventHandler<TouchEvent, T>;
	onTransitionEnd?: EventHandler<TransitionEvent, T>;
	onAnimationEnd?: EventHandler<AnimationEvent, T>;
	onKeyDown?: EventHandler<KeyboardEvent, T>;
	onKeyUp?: EventHandler<KeyboardEvent, T>;
	onFocus?: EventHandler<FocusEvent, T>;
	onBlur?: EventHandler<FocusEvent, T>;
	onChange?: (event: ChangeEvent<T>) => any;
	onInput?: (event: ChangeEvent<T>) => any;
	onSubmit?: EventHandler<SubmitEvent, T>;
	/** An address, or a function that receives the `FormData` when the form is submitted. */
	action?: string | ((data: FormData) => any);
	/** The same as the `action` of the form, for a button. */
	formAction?: string | ((data: FormData) => any);
	onScroll?: EventHandler<Event, T>;
	onWheel?: EventHandler<WheelEvent, T>;
	onDragStart?: EventHandler<DragEvent, T>;
	onDragOver?: EventHandler<DragEvent, T>;
	onDrop?: EventHandler<DragEvent, T>;
	/** The other attributes are not checked. */
	[name: string]: any;
}

declare global {
	namespace JSX {
		type Element = import("./lilact").Element;
		type ElementType = string | import("./lilact").ComponentType<any>;
		interface ElementAttributesProperty { props: {} }
		interface ElementChildrenAttribute { children: {} }
		interface IntrinsicAttributes { key?: import("./lilact").Key | null; ref?: any }
		type IntrinsicElements =
			{ [K in keyof HTMLElementTagNameMap]: import("./lilact").HTMLAttributes<HTMLElementTagNameMap[K]> } &
			{ [K in Exclude<keyof SVGElementTagNameMap, keyof HTMLElementTagNameMap>]: import("./lilact").HTMLAttributes<SVGElementTagNameMap[K]> };
	}
}
