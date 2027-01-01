# server

`lilact/server` draws the components as HTML, where there is no page, like in Node. [`hydrateRoot`](../api/hydrate.html.md#hydrateRoot) takes it over in the browser.
See *Rendering on a Server* in the README for a whole example.

```js
import { renderPage } from "lilact/server";

const { html, head } = await renderPage(<App/>);
```

## renderToString

function

```ts
renderToString(element: Object, options?: object): string
```

Draws an element as HTML, for [`hydrateRoot`](../api/hydrate.html.md#hydrateRoot) in the browser. What isn't ready yet is replaced by the fallback of the
`Suspense` above it, and is drawn in the browser. The styles of `css` and the elements of the head, like `<title>`, are at the beginning.

**Parameters**

- `element: Object` - What is drawn.
- `options?: object`
  - `identifierPrefix?: string` - What the ids of `useId` begin with. It should be the same in `hydrateRoot`. It is only needed if there
    are several roots in a page.
  - `onError?: Function` - Is given the errors that a `Suspense` has caught. Without it, they are written in the console.

**Returns**

The HTML.

## renderToStaticMarkup

function

```ts
renderToStaticMarkup(element: Object, options?: object): string
```

The same as [`renderToString`](../api/server.html.md#renderToString), without the comments that `hydrateRoot` needs. It is for the pages that don't need Lilact in the
browser, and for emails.

**Parameters**

- `element: Object` - What is drawn.
- `options?: object` - The ones of [`renderToString`](../api/server.html.md#renderToString).

**Returns**

The HTML.

## renderPage

function

```ts
renderPage(element: Object, options?: object): Promise<Object>
```

Draws an element as HTML when everything in it is ready: the promises that are given to `use`, and the components of `lazy`.

**Parameters**

- `element: Object` - What is drawn.
- `options?: object` - The ones of [`renderToString`](../api/server.html.md#renderToString), and:
  - `signal?: AbortSignal` - When it is aborted, the fallbacks are sent for what isn't ready, and the browser draws it.

**Returns**

`{ html, head }`. `head` has the styles of `css`, and the title and the other elements for the head of the page. If
the element draws the whole document, all of it is in `html`.

**Example**

```jsx
const { html, head } = await renderPage(<App/>, { signal: AbortSignal.timeout(3000) });
```

## server

constant, default export

### server.renderToString

### server.renderToStaticMarkup

### server.renderPage
