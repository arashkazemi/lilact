// The types of lilact/server.

import type { Node } from "./lilact";

export interface ServerOptions {
	/** What the ids of `useId` begin with. It should be the same in `hydrateRoot`. It is only needed if there are several roots in a page. */
	identifierPrefix?: string;
	/** Is given the errors that a `Suspense` has caught. Without it, they are written in the console. */
	onError?: (error: any) => void;
}

/** Draws an element as HTML, for `hydrateRoot` in the browser. What isn't ready yet is replaced by the fallback of the `Suspense` above it. */
export function renderToString(element: Node, options?: ServerOptions): string;
/** The same, without the comments that `hydrateRoot` needs. It is for the pages that don't need Lilact in the browser, and for emails. */
export function renderToStaticMarkup(element: Node, options?: ServerOptions): string;
/** Draws an element as HTML when everything in it is ready. `head` has the styles of `css`, and the title and the other elements for the head of the page. */
export function renderPage(element: Node, options?: ServerOptions & {
	/** When it is aborted, the fallbacks are sent for what isn't ready. */
	signal?: AbortSignal;
}): Promise<{ html: string; head: string }>;
