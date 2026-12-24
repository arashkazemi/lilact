// The types of lilact/react. The projects that use the libraries of React can also keep the ones of @types/react.

import type { FC, Key, Node, Root } from "./lilact";

export * from "./lilact";

export const version: string;
export const Profiler: FC<{ id?: string; onRender?: Function; children?: Node }>;
export const Suspense: FC<{ fallback?: Node; children?: Node }>;
export function jsx(type: any, props: any, key?: Key): any;
export const jsxs: typeof jsx;
export const jsxDEV: typeof jsx;
export function cache<T extends Function>(callback: T): T;
export function useEffectEvent<T extends Function>(callback: T): T;
export function useActionState<S, P = FormData>(action: (state: S, payload: P) => S | Promise<S>, initial: S): [S, (payload: P) => void, boolean];
export function useOptimistic<S, V = S | ((state: S) => S)>(state: S, update?: (state: S, value: V) => S): [S, (value: V) => void];
export function useFormStatus(): { pending: boolean; data: FormData | null; method: string | null; action: Function | null };
export function useTransition(): [boolean, (callback: () => void | Promise<void>) => void];
export const Activity: FC<{ mode?: "visible" | "hidden"; children?: Node }>;
export function act<T>(callback: () => T | Promise<T>): Promise<T>;
export function requestFormReset(form: HTMLFormElement): void;
export function hydrateRoot(container: Element | Document, element: Node): Root;
export function flushSync<T>(callback: () => T): T;
export function unstable_batchedUpdates<T>(callback: (...args: any[]) => T, ...args: any[]): T;

declare const React: typeof import("./react");
export default React;
