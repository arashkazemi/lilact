// The types of lilact/react. The projects that use the libraries of React can also keep the ones of @types/react.

import type { FC, Key, Node, Root } from "./lilact";

export * from "./lilact";

export const version: string;
export const Suspense: FC<{ fallback?: Node; children?: Node }>;
export function jsx(type: any, props: any, key?: Key): any;
export const jsxs: typeof jsx;
export const jsxDEV: typeof jsx;
export function cache<T extends Function>(callback: T): T;
export function useActionState<S, P = FormData>(action: (state: S, payload: P) => S | Promise<S>, initial: S): [S, (payload: P) => void, boolean];
export function requestFormReset(form: HTMLFormElement): void;
export interface RootOptions {
	onCaughtError?(error: unknown, info: { componentStack?: string; errorBoundary?: any }): void;
	onUncaughtError?(error: unknown, info: { componentStack?: string }): void;
	onRecoverableError?(error: unknown, info: { componentStack?: string }): void;
	identifierPrefix?: string;
	[option: string]: unknown; // the other ones of React are ignored
}
export function createRoot(container: Element | DocumentFragment | string, options?: RootOptions): Root;
export function hydrateRoot(container: Element | Document, element: Node, options?: RootOptions): Root;
/** The HTML of an element. In Node, import it from `react-dom/server`. */
export function renderToStaticMarkup(element: Node): string;
export const renderToString: typeof renderToStaticMarkup;
export function unstable_batchedUpdates<T>(callback: (...args: any[]) => T, ...args: any[]): T;

declare const React: typeof import("./react");
export default React;
