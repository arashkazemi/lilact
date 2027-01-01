# run

Loading and running the code in the page: files, packages from other servers, and texts. JSX and TypeScript are transpiled on the way.

## require

function

```ts
require(path: string, options?: object): *
```

Loads a module using Lilact's module loader.

This function provides the runtime `require()` implementation used by
transpiled Lilact modules.

**Parameters**

- `path: string` - Module path or URL to load.
- `options?: object` - Module-loading options.
  - `requirer?: {path: string}` - Module that requested this
    resource.
  - `isLazy?: boolean` - Forces asynchronous loading. Default: `false`.
  - `forceReload?: boolean` - Reloads the module even if
    it has already been evaluated. Default: `false`.

**Returns**

The module exports, or a Promise for asynchronous modules.

**Throws**

- `Error` If the module cannot be loaded or evaluated.

## run

function

```ts
run(jsx: string, path?: string, options?: object): *
```

Transpiles and evaluates JSX source code as a Lilact module.

The source is registered under the supplied path, transpiled with source
mappings and runtime tracing enabled, evaluated in the global Lilact
runtime, and returned as module exports. Reloaded component exports are
compared with their previous versions to support hot loading. So are its
global styles: the ones that are added by `injectGlobal` of `@emotion/css`,
and the css files that are not imported anymore, are removed.

If the path ends with `.ts` or `.tsx`, the code is TypeScript. Its types are removed, and are checked if `Lilact.debug` is
on. See [`checkTypes`](../api/types.html.md#checkTypes).

If the path ends with `.css`, the code is a style sheet. It replaces what is
loaded before from the same path.

**Parameters**

- `jsx: string` - JSX or JavaScript source code to evaluate.
- `path?: string` - Module path
  used for caching, diagnostics, and source mapping. Default: ``InlineJSX-${++Lilact.eval_num}``.
- `options?: object` - Evaluation options. Default: `{}`.
  - `forceReload?: boolean` - Forces dependent resources
    to reload when they are required. Default: `false`.

**Returns**

The evaluated module exports.

**Throws**

- `object` The description of the error, with `fileName` and `lineNumber`. See [`traceError`](../api/errors.html.md#traceError). The
  components of the previous run remain in the page, and the next successful run updates them.

**Example**

```jsx
const { default: App } = Lilact.run(code, "app.jsx");
Lilact.render(Lilact.createElement(App), "#app");

// later, with the changed code. The components in the page are updated and keep their state.
Lilact.run(changedCode, "app.jsx");
```

## lazy

function

```ts
lazy(factory: Function): Function
```

Makes a component whose code is loaded when it is first needed. A [`Suspense`](../api/accessories.html.md#Suspense) above it shows something in the meantime.

The factory is called at once, so the file is loaded ahead.

**Parameters**

- `factory: Function` - Gives the component, the module that has it as its default export, or a promise of one of them.

**Returns**

The component. If its code can't be loaded, the error is given to the error boundary above it.

**Example**

```jsx
const Page = lazy(() => import("./page.jsx"));

const App = () => <Suspense fallback={<Spinner/>}><Page/></Suspense>;
```

## runScripts

function

```ts
runScripts(): Promise<void>
```

Loads and evaluates every JSX script in the current document.

This is done by itself when the script of Lilact is loaded by a page. For example, a single file that loads it from a CDN and has
its code in it is
[examples/cdn.html](https://github.com/arashkazemi/lilact/blob/HEAD/examples/cdn.html).

External scripts are loaded through [`require`](../api/run.html.md#require). Inline scripts are
evaluated directly through [`run`](../api/run.html.md#run). Scripts are processed in document
order. All of the files that they import are loaded at the same time.

**Returns**

A promise that resolves after all scripts finish.

**Throws**

- `Error` If an external or inline script cannot be loaded or
  evaluated.

## openInspector

function

```ts
openInspector(options?: object): Promise<object>
```

Opens the inspector: a panel that shows the components of the page, their props, states and hooks, and why they were drawn. If
`Lilact.debug` is on, <kbd>Ctrl</kbd> <kbd>Shift</kbd> <kbd>L</kbd> opens and closes it too.

It is the file `lilact.inspector.min.js`, that is loaded from beside the script of Lilact. With a bundler that doesn't put it there,
import `lilact/inspector` once.

**Parameters**

- `options?: object` - What a development environment can add to it, like `onOpenSource`. See `lilact/inspector`.

**Returns**

The panel, with `selected`, `select`, `pick` and `close`.
