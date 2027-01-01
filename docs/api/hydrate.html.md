# hydrate

Taking over a page that `lilact/server` has drawn. See *Rendering on a Server* in the README for a whole example.

## hydrateRoot

function

```ts
hydrateRoot(element: HTMLElement|Document|string, children: Object, options?: object): Object
```

Takes over what `renderToString` or `renderPage` of `lilact/server` has drawn. The elements that are in the page stay, and get
their events, refs and effects. After that, it is a usual root.

The element should draw the same here as on the server, so what is only known in the browser should be read in an effect. What is
different is corrected, and with `Lilact.debug` the first difference is told in the console. What the user has typed in the
meantime stays. What is in a `Suspense` is taken over when everything in it is ready, and is shown as it is until then.

**Parameters**

- `element: HTMLElement|Document|string` - The element that has the HTML of the server, or its selector. It is the `document` if `<html>` is drawn too.
- `children: Object` - The same element that the server has drawn.
- `options?: object` - The ones of [`createRoot`](../api/components.html.md#createRoot), and:
  - `identifierPrefix?: string` - What the ids of `useId` begin with. It should be the same on the server. It is only needed if there
    are several roots in a page.
  - `onRecoverableError?: Function` - Called with `(error, { componentStack })` for the first difference, instead of the message in the console.

**Returns**

The root, as in [`createRoot`](../api/components.html.md#createRoot).

**Example**

```jsx
hydrateRoot("#app", <App/>);
```
