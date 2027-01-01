# Lilact

### A Little React Runtime for the Browser, with JSX and TypeScript

---

[Docs on GitHub Pages](https://arashkazemi.github.io/lilact/) 
|| 
[Demos on GitHub Pages](https://arashkazemi.github.io/lilact/static) 
|| 
[Official Repository](https://github.com/arashkazemi/lilact) 
|| 
[npm Package](https://www.npmjs.com/package/lilact) 
|| 
[Lilact/Node/Express Demo](https://github.com/arashkazemi/lilact-express) 
|| 
[Lilact/PHP Demo](https://github.com/arashkazemi/lilact-php-demo) 
|| 
[Lilact/Python Demo](https://github.com/arashkazemi/lilact-python-demo)

---

`Lilact` is React's API in one small file, together with a transpiler for JSX and TypeScript. This is a whole app. Save it as a page and open it, there is nothing to install or build:

```html
<!doctype html>
<script type="module" src="https://unpkg.com/lilact/dist/lilact.min.js"></script>

<script type="text/tsx">
	import { render, useState } from "lilact";

	function Flowers() {
		const [count, setCount] = useState<number>(3);

		return <button onClick={() => setCount(count + 1)}>
			{"✿".repeat(count)} One more
		</button>;
	}

	render(<Flowers/>, document.body);
</script>
```

For a larger project, begin with npm:

```bash
npm create lilact my-app
cd my-app
npm install
npm run dev
```

It opens your app beside its code and its documentation, in the browser. What you change is there at once, and the app [keeps its state](#hot-reload).

- **Small.** All of it is around `200kb` minified and `73kb` gzipped. A [bundled project](#without-the-transpiler) can leave out the transpiler and the type checker, and is around `129kb` and `48kb`.
- **The API that you know.** Its hooks and components work as in React 19, and it is [compared with it](#differences-from-react) in the tests, step by step. Many of the [libraries of React](#libraries-of-react) work too.
- **Also on a server.** The first page can be [drawn there](#rendering-on-a-server), and is taken over in the browser.
- **More than React.** A router, Redux, styles by `@emotion/css`, transitions, error boundaries and clear [error messages](#errors) are already in it.
- **Close to the speed of React**, see [Speed](#speed).

It is tested and works on **Chrome**, **Firefox**, **Edge**, and **Safari**.

---

If you find Lilact useful, please consider sponsoring. Your support funds ongoing maintenance, performance improvements, and new features.  
[Sponsor me on GitHub](https://github.com/sponsors/arashkazemi)

---

## Overview

In a Node.js environment, `Lilact` can be incorporated and imported similarly to React, and it can also be used as a static library in other platforms.

---

## JSX Transpiler

`Lilact` uses its own JSX transpiler (not Babel). It is a recursive-descent parser with lookahead. It doesn’t parse the full JavaScript syntax and instead relies on the JS runtime to detect some errors.

It also runs TypeScript, see [TypeScript](#typescript).

The transpiler is around `7kb` gzipped, or `14kb` with TypeScript, and can be incorporated into other React engines as well. It even generates sourcemaps without relying on any third-party library.

There is a `transpile.js` helper in the `bin` directory to demonstrate how to use it: `npx -p lilact transpile App.jsx --out App.js`.

---

## React APIs, Libraries, and Built-in Components

`Lilact` implements both the **legacy class-based** API and the **modern hook-based** API, and it includes almost everything you need:

| | |
| --- | --- |
| Hooks | `useState`, `useReducer`, `useEffect`, `useLayoutEffect`, `useInsertionEffect`, `useRef`, `useImperativeHandle`, `useMemo`, `useCallback`, `useContext`, `useSyncExternalStore`, `useId`, `useTransition`, `useDeferredValue`, `useActionState`, `useFormStatus`, `useOptimistic`, `useEffectEvent`, `useDebugValue`, and `use` |
| Components | `Component`, `PureComponent`, `Fragment`, `Suspense`, `Activity`, `StrictMode`, `Profiler` |
| Functions | `createRoot`, `hydrateRoot`, `createElement`, `cloneElement`, `isValidElement`, `createContext`, `createRef`, `createPortal`, `forwardRef`, `memo`, `lazy`, `startTransition`, `flushSync`, `act`, `Children` |

What is not available, and what works in another way, is listed in [Differences from React](#differences-from-react). There is also an entry for the [libraries of React](#libraries-of-react).

In addition to the API itself, it bundles the official `Redux` library (see the `redux.jsx` example). As a result, it has Redux support and provides all necessary functions and hooks for working with it.

It also includes the amazing `@emotion/css` library to ease working with styles. You can access it via `Lilact.emotion`, or by `import { emotion } from "lilact"`. In a page, and with `lilact-bundler`, it can also be imported from `@emotion/css`.

For convenience, it already includes components such as:

- `HashRouter`, with `Routes`, `Route`, `Outlet`, `Link`, `NavLink`, `Navigate`, and the hooks `useNavigate`, `useLocation`, `useParams`, `useSearchParams` and `useMatch`
- `ErrorBoundary`
- `Transition`
- `CSSTransition`
- `SwitchTransition`
- `PropTypes`

and helper components like:

- `Spinner`
- `SplitPane`
- `DragHandle`

and `useLocalStorage`, that is a `useState` that is saved in the browser.

`Lilact` supports module **hot-reload** and **async (lazy)** loading of components, also in a page without a build step: `lazy(() => import("./page.jsx"))` loads the file and what it imports when it is needed, and transpiles it. It also includes an internal timeout implementation that can be paused and resumed at will, and the updates of [a part of the page](#pausing-a-part-of-the-page) can be paused too. `Lilact`’s `Suspense` includes additional features beyond the standard API.

You can see all available members and methods in the documentation. There is also a list of demos you can view alongside their code at:  
[Lilact Demo Examples](https://arashkazemi.github.io/lilact/static)

Note: modules are separated in the documentation to improve structure, but in practice all members and methods are accessible directly via the `Lilact` object.

---

## ESBuild-based Bundler

An `ESBuild` based bundler is available in the `bin` directory. It can be used like this:

```bash
npx lilact-bundler --watch --minify --entry client/App.jsx --mode production --name bundle --out public/dist
```

| Argument | Default | Description |
| --- | --- | --- |
| `--entry` | | The file to start from. It is required. |
| `--out` | `dist` | The directory of the bundle. |
| `--name` | `bundle` | The name of the bundle, without `.js`. |
| `--mode` | `production` | `development` turns on the [debug switch](#debugging) in the bundle. |
| `--watch` | off | Stays running, and updates the bundle if any file is changed. |
| `--hot` | off | For writing: the components are replaced in the page and keep their state. See [Hot Reload](#in-a-bundle). |
| `--minify` | off | Minifies the bundle. |
| `--split` | off | Puts the shared code, and what is loaded by `import()`, in separate files. |
| `--runtime` | off | Leaves the transpiler and the type checker out of the bundle. See below. |
| `--react` | off | For the projects that use [the libraries of React](#libraries-of-react). |
| `--server` | off | Makes a bundle for Node, see [Rendering on a Server](#rendering-on-a-server). |

The `.ts` and `.tsx` files are bundled too, and their [type errors](#what-is-checked) are listed after every build. They don't stop it.

### Without the transpiler

By default, a bundle has the whole `Lilact`, so it can still run other JSX and TypeScript files in the page. If yours doesn't need this, add `--runtime`:

```bash
npx lilact-bundler --runtime --minify --entry client/App.jsx --name bundle --out public/dist
```

The bundle gets around `25kb` smaller when it is gzipped. Your files are transpiled and their types are checked while the bundle is made, as before. All of the components, the hooks and the other libraries are still there, and so is the debug switch. The differences are only these:

- What transpiles in the page doesn't work: `Lilact.run`, `Lilact.require` and `lazy` with the address of a JSX, TypeScript or JavaScript file, `Lilact.transpileJSX`, and the scripts with `type="text/jsx"` or `type="text/tsx"`. They throw an error that tells the reason. The `.css` files, and `lazy` with `import()`, work.
- `Lilact.checkTypes` always gives an empty list.
- `eval` isn't used, so the page can have a strict [security policy](#content-security-policy).

With another bundler, use the `lilact-runtime` condition of the package, or replace `lilact` with `lilact/runtime`. It should be the same in the whole project, otherwise the bundle has two copies of `Lilact`:

```js
// esbuild
{ conditions: ["lilact-runtime"] }

// Vite
{ resolve: { alias: { lilact: "lilact/runtime" } } }
```

This version is always minified, and its debug switch is off until `Lilact.debug = true`, except with `lilact-bundler --mode development`. The file is `dist/lilact.runtime.min.js`.

---

## Using Lilact Outside Node.js (Browser / Script Tag Integration)

`Lilact` runs in the browser, and uses `eval` to run the transpiled scripts. You can use both ESModule and CommonJS syntax,
but in the background `Lilact` converts the ES import and exports to CommonJS as `eval` doesn't allow ES syntax.
The scripts run in the strict mode, and only see `module` and the globals of the page.

```js
import { useState, useRef, render } from "lilact";

import App from './App.jsx'; // imports the default export
```

or

```js
const { useState, useRef, render } = Lilact;

const App = require('./App.jsx');
```

If a file doesn't export a name that is imported, an error tells it on the line of the import. Two files can import each other, if they use the names later, like in `import * as other from "./other.jsx"` and `other.name`.

To export:

```js
export default ...
// or other standard export statements
```

or

```js
module.exports.default = ...
```

Bundled projects can also be used statically on other backends. However, bundling is not required: JSX files can be served and transpiled live.

A complete example of a `Lilact` project with an `express` request handler is available at:  
[lilact-express](https://github.com/arashkazemi/lilact-express)

An example using it with a PHP/MySQL data store is available at:  
[lilact-php-demo](https://github.com/arashkazemi/lilact-php-demo)

An example using it with a Python/SQLite data store is available at:  
[lilact-python-demo](https://github.com/arashkazemi/lilact-python-demo)

---

## Installation and Delivery

### Node.js (npm)

To use `Lilact` in other Node projects, install it from the npm public repository:

```bash
npm i lilact
```

### Browser / Static (dist + CDN)

To use `Lilact` in a webpage, first download the source code and extract it. The minified script itself is available in the `/dist` directory, and the documentation can be found in `/docs` and also in the source files.

It is also available via unpkg CDN and can be included in HTML like:

```html
<script type="module" src="https://unpkg.com/lilact/dist/lilact.min.js"></script>
```

So a page can be a single file, that has nothing to install or build. [`examples/cdn.html`](https://github.com/arashkazemi/lilact/blob/HEAD/examples/cdn.html) is one, with a component in TSX that draws [this flower](https://arashkazemi.github.io/lilact/static/cdn.html). Save it anywhere, open it and change it.

`lilact.js` is the same script, that is not minified. `lilact.runtime.min.js` is only for the code that is [already transpiled](#without-the-transpiler), and `lilact.react.min.js` is for the [libraries of React](#libraries-of-react).

### Debugging

While you are changing the code, turn on the debug switch by adding `?debug` to the address:

```html
<script type="module" src="https://unpkg.com/lilact/dist/lilact.min.js?debug"></script>
```

Then the errors that are not caught are shown in a dialog, with their source and component stack, the `PropTypes` are checked, the types of TypeScript [are checked](#what-is-checked), and `useDebugValue` logs its values. The switch can also be changed at any time by `Lilact.debug = true`. If it is off, the errors are only logged by the browser.

`npx lilact-bundler --mode development` turns it on in the bundle, and so do the other bundlers that support the `development` condition of the packages, like the development server of Vite. In `--mode production` it is off.

#### The inspector

It shows what is in a running page. While the debug switch is on, press <kbd>Ctrl</kbd> <kbd>Shift</kbd> <kbd>L</kbd> to open and close it:

- **The components**, in a tree, and how many times each one was drawn. You can find one by its name, or choose it in the page with *⌖*. *< >* shows the HTML elements too.
- **Why it was drawn** the last time, like “The state “count” was changed from 1 to 2” or “The prop “onAdd” is a new function”, and how long it took. If nothing that it receives was changed, it tells that `memo` would prevent it.
- **Its props, states, hooks and contexts**. The hooks have the names of your code. The states that are a text, a number or a switch can be changed there, and the page follows.

It counts from when it is opened, and stays open when the page is loaded again. Nothing of it is in the page before that, and it isn't drawn by `Lilact`, so it doesn't change how the page behaves.

It is the file `lilact.inspector.min.js`, 10 KB when it is gzipped, beside the other ones in `dist`. `lilact-bundler` puts it beside the bundle in the development mode and with `--hot`. With another bundler, add this to the code that is only for the development:

```js
import "lilact/inspector";
```

To try it, press *inspect* beside the preview of any of the [examples](https://arashkazemi.github.io/lilact/static). `Lilact.openInspector()` opens it without the keys, also if the debug switch is off. A bundle that is made small has short names for the components, so the one of the development mode tells more.

##### In a development environment

An editor, or another tool that shows the page, can add its own parts to the panel. This one opens the code of a component:

```js
const panel = await Lilact.openInspector({
	onOpenSource: ({ fileName, lineNumber, columnNumber }, component) => myEditor.open(fileName, lineNumber + 1),
	actions: [{ title: "Copy the props", onClick: ({ props }) => navigator.clipboard.writeText(JSON.stringify(props)) }],
});

panel.select(document.querySelector("h1")); // the component that it belongs to
panel.selected.name;                        // "Header"
```

| Option | |
| --- | --- |
| `onOpenSource(place, component)` | Adds two buttons: *Open its code* gives the place of the JSX that the component returns, and *Open where it is used* the one that it is written in. |
| `actions` | More buttons for the chosen component, as a list of `{ title, onClick(component) }`. |
| `onSelect(component)`, `onClose()` | Called when another component is chosen, and when the panel is closed. |
| `container` | The panel fills this element, instead of standing at a side of the page. It can also be in the page around a frame, if both are of the same site. |
| `side`, `size`, `elements` | Where it stands at first, how large it is, and whether the HTML elements are shown too. |

- The panel has `selected`, `select(target)` for an element or an instance, `pick()` to choose one in the page, and `close()`.
- A component is given as `{ name, component, props, elements, source, usedAt }`. The two places are `{ fileName, lineNumber, columnNumber }`, counted from zero as in the [errors](#errors), or `undefined` if they aren't known.
- `fileName` is a path in the project, if the page is made by `lilact-bundler` with `--hot` or `--mode development`, and otherwise the address of the file. A bundle for the production doesn't tell where its code is from.
- To have the options also when the panel is opened by the keys, or by itself after the page is loaded again, put them into `globalThis.LILACT_INSPECTOR_OPTIONS` before the page is loaded.
- The colors can be changed by the styles of the page: `lilact-inspector { --accent: teal; --back: white }`. The others are `--text`, `--soft`, `--line`, `--mark` and `--value`.

[lilact-doc](#documentation-of-your-package) uses this for the button that opens the code beside the app.

The files that were used before `1.1`, `lilact.production.min.js` and `lilact.development.min.js`, are the same script with the switch off and on. They still work.

After loading, `Lilact` automatically scans the document for any script elements with `type='text/jsx'` or `type='text/tsx'` and runs them. If the `src` attribute is present on the script, it will load the resource; if the script contains inner content, it will be executed.

This is not the only way to use it—inside Node projects you can use standard module imports and treat `Lilact` like a normal module.

`Lilact` wraps browser events to mimic React events. This mimicry is not perfect on some edge cases (because the footprint was important), but it works well overall.

---

## Example

### Node.js example

```tsx
import { render } from "lilact";

function App() {
  return <div>Hello World</div>;
}

render(<App/>, document.body);
```

`lilact` can also be imported where there is no page, like in the tests that run in Node. The functions, the transpiler and the classes of `@emotion/css` work there, but drawing something gives an error.

### In a page, without Node.js (e.g., PHP / Python integration)

```html
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8"/>
  <title>Lilact Demo</title>
  <script type="module" src="https://unpkg.com/lilact/dist/lilact.min.js"></script>
</head>
<body>
<script type="text/tsx">
  import { render } from "lilact";

  function App({ name }: { name: string }) {
    return <div>Hello {name}</div>;
  }

  render(<App name="World"/>, document.body);
</script>
</body>
</html>
```

There is a [larger one](https://github.com/arashkazemi/lilact/blob/HEAD/examples/cdn.html) in the examples. To keep the script in your own server, put `lilact.min.js` in it and change the address.

The code can also be in several files: `<script type="text/tsx" src="./App.tsx"></script>`. All that it imports, and what those files import, is loaded at the same time before the first of them runs. A page with 30 files, from a server that needs 50 ms for each request, is shown after half a second.

#### Content-Security-Policy

To run JSX and TypeScript in the page, `Lilact` needs `'unsafe-eval'` in the `script-src` of the page, as every transpiler that works in the browser does:

```
Content-Security-Policy: script-src 'self' 'unsafe-eval'
```

If your policy can't have it, transpile the code before, with [`lilact-bundler`](#esbuild-based-bundler). The rest of `Lilact` works under the policy, and only running JSX gives an error that tells the reason. With [`--runtime`](#without-the-transpiler) the bundle is also smaller. The styles of `@emotion/css` need `'unsafe-inline'` in the `style-src`, if the page has one.

---

## Rendering on a Server

`lilact/server` draws your components as HTML, so the page is there before any script has run: for the first visit on a slow phone, for the search engines, and for the previews of a link. Then `hydrateRoot` takes it over in the browser. It keeps the elements that are already there, and gives them their events, effects and states.

There are three files. The app is the same for both sides:

```jsx
// App.jsx
import { useState } from "lilact";

export function App({ plant }) {
	const [count, setCount] = useState(1);

	return <main>
		<title>{plant.name}</title>
		<h1>{plant.name}</h1>
		<button onClick={() => setCount(count + 1)}>{count} × {plant.price} CHF</button>
	</main>;
}
```

The server draws it, and sends what it was drawn with too:

```jsx
// server.jsx
import fs from "node:fs";
import http from "node:http";
import { renderPage } from "lilact/server";
import { App } from "./App.jsx";

http.createServer(async ({ url }, response) => {
	if (url === "/client.js") {
		response.writeHead(200, { "Content-Type": "text/javascript" });
		return response.end(fs.readFileSync("public/client.js"));
	}
	const data = { plant: { name: "Tulip", price: 4 } }; // from your database
	const { html, head } = await renderPage(<App {...data}/>);

	response.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
	response.end(`<!doctype html>
<html lang="en">
<head><meta name="viewport" content="width=device-width">${head}</head>
<body>
<div id="app">${html}</div>
<script type="application/json" id="data">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>
<script type="module" src="/client.js"></script>
</body>
</html>`);
}).listen(3000);
```

The `replace` is important: without it, a text in your data that has `</script>` in it could add its own code to the page.

And the browser takes it over, with the same data:

```jsx
// client.jsx
import { hydrateRoot } from "lilact";
import { App } from "./App.jsx";

hydrateRoot("#app", <App {...JSON.parse(document.getElementById("data").textContent)}/>);
```

Bundle both of them, and start the server:

```bash
npx lilact-bundler --entry client.jsx --name client --out public --runtime --minify
npx lilact-bundler --entry server.jsx --name server --out build --server
node build/server.js
```

If your pages are the same for everybody, no server is needed: call `renderPage` in a script, write the result into `.html` files, and put them on any host.

### The functions

| | |
| --- | --- |
| `renderPage(element, options)` | Waits for everything that isn't ready, like the promises that are given to `use` and the components of `lazy`. It gives a promise of `{ html, head }`. |
| `renderToString(element, options)` | Gives the HTML at once. What isn't ready is replaced by the fallback of its `Suspense`, and is drawn in the browser. What belongs to the head is at the beginning. |
| `renderToStaticMarkup(element, options)` | The same, for what isn't taken over, like an email. |

- `head` has the `<title>`, `<meta>` and `<link>` of your components, and the styles of the classes of [`css`](#react-apis-libraries-and-built-in-components) that are used in this page. They aren't made again in the browser.
- If your component draws the whole document, with `<html>` and `<head>`, all of it is in `html`, and `hydrateRoot(document, <App/>)` takes it over.
- With `signal`, `renderPage` doesn't wait forever. `renderPage(<App/>, { signal: AbortSignal.timeout(3000) })` sends the fallbacks for what isn't ready after three seconds, and the browser draws them.
- If something in a `Suspense` throws an error, its fallback is sent, the browser tries it again, and the error is given to `onError`, or is written in the console. An `ErrorBoundary` works as usual. What nobody catches is thrown by the function.
- The pages don't share anything, so many of them can be drawn at the same time. But what you keep outside of the components, like a store, is the same for all the visitors. Make a new one for each page.

### What is different on a server

- The effects, the events and the refs aren't used, and there is no `window` and `document`. So what is only known in the browser is for an effect.
- `useId` gives the same ids on both sides. With several roots in a page, give each one its `identifierPrefix`, here and in `hydrateRoot`.
- `useSyncExternalStore` uses its third argument, and `useLocalStorage` its initial value. The browser shows the real ones right after that.
- `HashRouter` draws its first page, as a browser doesn't send what is after the `#`. To draw the others too, use [React Router](#libraries-of-react) with its `StaticRouter`.
- What is in a portal is only drawn in the browser.

### Taking it over

Both sides should draw the same. If they don't, as with the time of the day or a random number, the page is corrected, and with [`Lilact.debug`](#debugging) the console tells the first difference and the component it is in. `onRecoverableError`, in the options of `hydrateRoot`, receives it too.

What a visitor has typed or chosen before the script was there stays, and is given to `onChange`. A `Suspense` whose content is still loading keeps the HTML of the server until it is ready, and the rest of the page already works.

The server needs about 20 milliseconds for a table with 1,000 rows and 5,000 elements. React needs about a fifth of that, so keep the pages that are the same for everybody. Taking a page over needs as much time as drawing it. The HTML is sent when all of it is ready, and not in parts.

---

## TypeScript

The files that end with `.ts` and `.tsx` run directly in the browser, without any build step. So do the scripts with `type="text/tsx"`:

```html
<script type="module" src="./lilact.min.js?debug"></script>
<script type="text/tsx" src="./App.tsx"></script>
```

```tsx
import { useState, type FC } from "lilact";
import type { User } from "./types.ts";

const Card: FC<{ user: User; size?: "small" | "large" }> = ({ user, size = "small" }) => {
  const [isOpen, setOpen] = useState(false);
  return <p className={size} onClick={() => setOpen(!isOpen)}>{isOpen ? user.name : "..."}</p>;
};
```

When the code runs, the types are replaced by spaces, so the errors are still reported on their own line and column. Nearly all the syntax of TypeScript is accepted, and enums, abstract classes and the parameters of a constructor like `private name: string` work. These don't:

- A `namespace` that has values. The ones that have only types are accepted.
- Decorators, that the browsers don't have yet.
- `<Type>value`. Use `value as Type`.
- In the browser, the path of an import should have its extension, like `"./types.ts"`. The bundler finds the file without it too.

The names that are imported but only used as types are removed, so they don't need `import type`. But to export an imported type again, `export type` is needed.

### What is checked

If the [debug switch](#debugging) is on, the types are checked after the modules run, and the mistakes are listed in a dialog and in the console. The page works in any case. `lilact-bundler` lists them too.

It is a small checker for the common mistakes, not a replacement for `tsc`. What it doesn't understand is accepted silently. It finds the mistakes in:

| | For example |
| --- | --- |
| Props of the components | a missing, misspelled or wrong one, in function components, `FC`, `memo`, `forwardRef` and classes |
| Arguments and returned values of the functions | `add("1")`, `add(1, 2, 3)`, also in `async` functions |
| Variables and assignments | `const x: string = null`, `list.push("3")`, changing a `const` |
| Properties of the objects | `user.nme`, `users.map(x => x.nme)`, `const { nme } = user`, and the missing or additional ones of an object |
| Unions, enums and utility types | `size = "medium"`, `size === "larg"`, `Color.Blue`, `Partial`, `Required`, `Pick`, `Omit`, `Record`, `keyof` |
| Hooks of Lilact | `setCount("1")`, `dispatch({ type: "ad" })`, `useContext(Theme).colour` |
| Classes and generics | inherited members, constructors, and types that are found from the arguments, like in `first([1, 2])` |
| Names and imports | names that don't exist, and what another TypeScript file doesn't export |
| What may be nothing | `address.city` if `address` can be `null` and is never tested |

It doesn't find the mistakes in:

- `null` and `undefined` that are passed on, like giving a `string \| undefined` to a `string`. If one of the types of a union fits, it is accepted.
- What a condition changes, like in the blocks after `typeof x === "string"`.
- The attributes of the HTML elements, and the API of the browser.
- Conditional, mapped and template literal types.
- The calls of an overloaded function, if several of its forms have that number of arguments.
- Redux, Emotion, and the other libraries that are not a part of Lilact.
- Functions that don't always return a value, and names that are not used.
- `.jsx` files.

`// @ts-ignore` and `// @ts-expect-error` skip the next line, and `// @ts-nocheck` skips the file. The errors can also be used directly:

```js
Lilact.checkTypes("App.tsx");           // [{ fileName, lineNumber, columnNumber, message }]
Lilact.typeErrorHandler = errors => {}; // instead of the dialog. it is called when the errors change.
```

### Checking everything

The package has the types of its API, so `tsc` and the editors like VS Code can check the whole code. Use these in `tsconfig.json`:

```json
{
  "compilerOptions": {
    "target": "esnext",
    "strict": true,
    "noEmit": true,
    "jsx": "preserve",
    "module": "esnext",
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true
  }
}
```

---

## Hot Reload

Every module that is run by `Lilact` has a path. If a module with the same path is run again, the components that it exports, and the ones that it uses internally, are replaced by the new ones. The components that are already in the page keep their state:

```js
const { default: App } = Lilact.run(code, "app.jsx");
Lilact.render(Lilact.createElement(App), "#app");

Lilact.run(changedCode, "app.jsx");                 // from a string
Lilact.require("app.jsx", { forceReload: true });   // or from the server
```

As in React's Fast Refresh:

- The effects run again, and the values of `useMemo` and `useCallback` are made again, whatever their dependencies are. So an edited `useEffect(..., [])` is seen too.
- A function component starts over if its hooks are changed: when one is added, removed or moved, when what it is given to has another name, or when the initial state of `useState` or `useReducer` is different. Its older effects are cleaned up. The components that are inside it keep their state, if they aren't changed too.

The global styles are updated too. When a module runs again, the styles that it has added by `injectGlobal` are replaced by the new ones, and the `.css` files that it doesn't import anymore are turned off. To update a `.css` file itself, load it again, or run its new content:

```js
Lilact.require("style.css", { forceReload: true });
Lilact.run("p { color: red }", "style.css");
```

This works for the `injectGlobal` that is imported from `@emotion/css` in the module. `Lilact.emotion.injectGlobal` is only followed while the module is being evaluated. The global styles come before the classes that are made by `css`, so the classes win.

If the new code can't be transpiled, or crashes, the last good page remains as it was, and the next successful run updates it.

---

### In a bundle

With `--hot`, the bundle can replace itself. It has the files of your project as they are, and `Lilact` runs them in the page:

```bash
npx lilact-bundler --watch --hot --entry src/main.jsx --name app --out public/dist
```

The button *App* of [`npx lilact-doc --edit --files`](#documentation-of-your-package) takes every change by itself. With your own server, load the bundle once more in the same page after it is changed. Only what is new runs:

```js
import("/dist/app.js?" + Date.now());
```

- If a file only exports components, they are replaced, and nothing else runs again. If it also exports something else, like a function or a context, the files that import it run again too. If this goes up to the first file, the page is loaded again. So keep the file with `createRoot` small.
- If the new code has a mistake, the page stays as it was, and goes on after it is corrected.
- If files import each other in a circle, they can't be replaced one by one. The bundler tells you, and then the page is loaded again after a change.
- It is only for writing: the debug switch is on, and the bundle isn't made small. For your site, make it without `--hot`.

## Pausing a part of the page

The updates of a component and all of its descendants can be paused, while the rest of the page goes on. It is useful in development tools, for example to look at a part that changes fast:

```js
const resume = Lilact.pauseUpdates(document.querySelector("#preview"));
resume(); // or Lilact.resumeUpdates(document.querySelector("#preview"));
```

The target can be an element, the element of a root, or a component: what the `ref` of a class receives, or `this` in a function. To choose it in the page by a click:

```js
const resume = Lilact.pauseUpdates(await Lilact.getComponentUnderPointer());
```

The paused part stays as it is. The changes of its state, props, contexts and code are kept, and are drawn together when it is resumed. Its timers, events and effects still work, so it continues with its latest state. The timers of the whole page can be paused separately, by `Lilact.pauseTimers()` and `Lilact.resumeTimers()`.

---

## Errors

The errors are reported at their place in the original JSX code, also when the module is imported by another one. This includes the syntax errors, and what is thrown in event handlers, timers, promises and effects. If the [debug switch](#debugging) is on, the ones that are not caught are shown in a dialog, with the source and the component stack.

`Lilact.run` throws a description of the error, and `Lilact.error` is always the last one. The lines and columns are counted from zero:

```js
try {
  Lilact.run("const a = 1;\nnope();", "app.jsx");
}
catch (error) {
  console.log(error.fileName, error.lineNumber, error.message); // app.jsx 1 nope is not defined
  Lilact.globalErrorHandler(error);                             // shows the dialog
}
```

If a component crashes while it is rendered, nothing of that render reaches the page. Use `ErrorBoundary` to show something in place of a crashed component:

```jsx
<ErrorBoundary fallback={<p>This page has a problem.</p>} resetKeys={[address]}>
  <Page address={address}/>
</ErrorBoundary>
```

The page is tried again when one of the `resetKeys` changes. If the reader should see the error or try again, give a component to `Fallback` instead, that receives `error` and `reset`. As in React, a boundary doesn't catch the errors of event handlers and timers, but it catches the ones of the actions of forms, and of async transitions.

To send the errors to your server, give a function to the root. `onCaughtError` is for what a boundary has caught, and `onUncaughtError` for the others, that aren't shown or thrown then:

```js
const send = (error, { componentStack }) => navigator.sendBeacon("/errors", `${error}${componentStack}`);
createRoot("#app", { onCaughtError: send, onUncaughtError: send }).render(<App/>);
```

---

## Configuration

These members of the `Lilact` object can be changed, preferably before anything is rendered:

| Member | Default | Description |
| --- | --- | --- |
| `resolver` | | A function that receives the path of a module, and returns its source. If it returns `undefined`, the module is loaded from the server. |
| `importObjectPaths` | `lilact`, `redux`, `@emotion/css` | The objects that can be imported by a name. |
| `debug` | `false` | Whether the errors are shown in a dialog, and the `PropTypes` and the types of TypeScript are checked. See [Debugging](#debugging). |
| `defaultIsEqual` | `Object.is` | How the previous and the next attributes, and the states of `useReducer`, are compared. |
| `defaultTransitionTimeout` | `300` | The duration of the transitions in milliseconds. |
| `transpilerConfig.preprocessorDelimiter` | `ʔ` | The character of the preprocessor statements. |

For example, to use modules that are not on the server:

```js
Lilact.importObjectPaths["my-library"] = myLibrary;
Lilact.resolver = path => files[path];
```

---

## Differences from React

The tests draw the same components with React 19 and with `Lilact`, and compare the pages and the order of the calls after every step. Some of them are made randomly. These are the differences that are known:

**Elements and props**

- `props.key` can be read, and is also in `element.key`.
- `Children` leaves out what draws nothing, and doesn't change the keys. `Children.only` also accepts a list with one child.
- `forwardRef` isn't needed, as the `ref` is one of the props of a function component. It is there for the older code.

**Rendering**

- The updates of an event are drawn together shortly after it, and the ones of `input` and `change` events at once. Use `flushSync` if you need them immediately. There is no concurrent rendering, and `startTransition` doesn't change the priority of the updates.
- When something in `Suspense` waits for the first time, what is beside it is already in the page, hidden. Its effects run when it is shown. While `Suspense` waits, the updates of what is in it are drawn at once. It also has `minDelay` and `minShowTime`, to prevent the flickers.
- When components that are independent of each other are updated together, the ones that are less deep in the tree are rendered first. In React, it is the order of the page. Their effects run in the same order as in React.
- `StrictMode` and `Profiler` only draw their children.
- If a component crashes and no error boundary catches it, the page stays as it was. React empties the root.
- `<title>`, `<meta>` and `<link>` are moved to the head of the page, but a `<link rel="stylesheet">` or a `<style>` with a `precedence` stays where it is written. A `<script>` with a code in it runs.
- A page can be 400 components deep, each in the other. In a much deeper one, the browser runs out of stack.

**Events and forms**

- Events propagate in the DOM tree, also from a portal. The ones that don't propagate in the browser, like `load`, `toggle` and `close`, reach the parents too, as in React.
- The router has the main parts of React Router, that work in the same way: `HashRouter`, `Routes`, `Route`, `Outlet`, `Link`, `NavLink`, `Navigate`, and the hooks `useNavigate`, `useLocation`, `useParams`, `useSearchParams` and `useMatch`. The paths have to be written with the same capital letters. A link to `.` leaves out the slash in the end of the address.

**Hooks**

- The dependencies of the hooks can also be an object.

**Not available:** concurrent rendering. [On a server](#rendering-on-a-server), the HTML isn't sent in parts, and there are no server components.

Most of these don't matter for your own components, but the libraries that are made for React depend on some of them. So there is a separate entry for them:

---

## Libraries of React

`lilact/react` takes the place of `react` and `react-dom`, for the libraries that are made for React. It is only `6kb` gzipped, as it uses the same `Lilact` with the elements, `children`, keys, refs, classes, forms and events of React.

With `lilact-bundler`, add `--react`:

```bash
npm i @mui/material @emotion/react @emotion/styled
npx lilact-bundler --react --runtime --minify --entry client/App.jsx --name bundle --out public/dist
```

```jsx
import { useState } from "react";
import { createRoot } from "react-dom/client";
import Button from "@mui/material/Button";

function App() {
  const [count, setCount] = useState(0);
  return <Button variant="contained" onClick={() => setCount(count + 1)}>{count}</Button>;
}

createRoot(document.getElementById("app")).render(<App/>);
```

The JSX of the project makes the elements of React too, and the components of `Lilact` like `SplitPane` and `HashRouter` can still be imported from `lilact`. With the other bundlers, replace the names:

```js
// esbuild
{ jsx: "automatic", alias: { "react": "lilact/react", "react-dom": "lilact/react" } }

// Vite
{ resolve: { alias: [{ find: /^react(-dom)?(?=$|\/)/, replacement: "lilact/react" }] } }
```

### Without a build step

The libraries can also be used in a page that has no build step. Tell the browser where they are with an [import map](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/script/type/importmap), and import them by their names:

```html
<script type="importmap">
{
  "imports": {
    "lilact": "https://unpkg.com/lilact@1.7.1/dist/lilact.min.js",
    "react": "https://unpkg.com/lilact@1.7.1/dist/lilact.react.min.js",
    "react-dom": "https://unpkg.com/lilact@1.7.1/dist/lilact.react.min.js",
    "react-dom/client": "https://unpkg.com/lilact@1.7.1/dist/lilact.react.min.js",
    "react/jsx-runtime": "https://unpkg.com/lilact@1.7.1/dist/lilact.react.min.js",
    "@radix-ui/react-dialog": "https://esm.sh/@radix-ui/react-dialog?external=react,react-dom"
  }
}
</script>
<script type="module" src="https://unpkg.com/lilact@1.7.1/dist/lilact.min.js"></script>

<div id="app"></div>
<script type="text/tsx">
  import { useState } from "react";
  import { createRoot } from "react-dom/client";
  import * as Dialog from "@radix-ui/react-dialog";

  function App() {
    const [name, setName] = useState<string>("");
    return (
      <Dialog.Root>
        <Dialog.Trigger asChild><button>Hello {name}</button></Dialog.Trigger>
        <Dialog.Portal>
          <Dialog.Content>
            <Dialog.Title>Your name</Dialog.Title>
            <input value={name} onChange={event => setName(event.target.value)}/>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    );
  }

  createRoot(document.getElementById("app")).render(<App/>);
</script>
```

[`examples/cdn-library.html`](https://github.com/arashkazemi/lilact/blob/HEAD/examples/cdn-library.html) is a complete page that does this. [`examples/cdn-three.html`](https://github.com/arashkazemi/lilact/blob/HEAD/examples/cdn-three.html) draws [a lilac in 3D](https://arashkazemi.github.io/lilact/static/cdn-three.html) by `react-three-fiber` in the same way.

- The import map should be before all the modules of the page.
- `lilact` in the import map and the script of the page should have exactly the same address. Otherwise there are two copies of `Lilact`, and the hooks don't work.
- The CDN shouldn't put its own copy of React in a library. This is what `?external=react,react-dom` does for `esm.sh`. You can also keep the files on your own server.
- Files that import `react` make the elements of React, as its libraries expect. So do the ones that only import other packages of the import map. In a file that imports `lilact` and not `react`, they are the ones of `Lilact`. Most of the libraries accept them too, but not the ones that change their children, like `asChild` of `Radix UI`.
- It works for the scripts of the page, the files that they import, and what is loaded by `lazy` and `import()`. A package that is only added by a [hot reload](#hot-reload) needs a reload of the page.
- A package can have many files. What they import is found from the address of each file, as in the browser: `./../x.jsx` in `https://x.com/lib/yy/y.jsx` is `https://x.com/lib/x.jsx`. The names that they import, like `clsx`, should be in the import map too, except if the CDN replaces them with addresses, as `esm.sh` does. The packages that only have `require()` need a CDN that converts them.
- An address can also be written in the import itself, as in `import confetti from "https://esm.sh/canvas-confetti"`. A library that needs React still needs the import map, to find the one of `Lilact`.
- `Lilact.importObjectPaths` and the `resolver` come first. See [Configuration](#configuration).

### The Testing Library

`@testing-library/react` works with Lilact, also for components that import `lilact` itself. This is the configuration of [Vitest](https://vitest.dev) for it, with `vitest`, `jsdom`, `@testing-library/react`, `react` and `react-dom` installed:

```js
// vitest.config.js
export default {
	resolve: {
		alias: [{ find: /^react(-dom)?(?=$|\/)/, replacement: "lilact/react" }],
		mainFields: ["module", "main"], // the Testing Library should come as a module, so it gets lilact/react too
	},
	esbuild: { jsx: "automatic" },
	test: { environment: "jsdom", globals: true, server: { deps: { inline: [/@testing-library/, "lilact"] } } },
};
```

`react` and `react-dom` are only there because the Testing Library asks for them while it is installed. Without it, `act` does the same: what the function changes is drawn, and its effects are run, before it returns.

### What is tested

These are in the tests, and are compared with React 19 after every step:

- `zustand`, `jotai`, `@tanstack/react-query`, `react-hook-form`, `react-redux`, `mobx-react-lite`, `swr`, `react-error-boundary`
- `MUI`, `Radix UI`, `Headless UI`, `react-select`, `react-router`, `react-markdown`, `framer-motion`, `react-transition-group`, `react-konva`

`npm run test:libraries` does the same with more than 450 packages, and GitHub runs it every week. [370 of the UI libraries](https://github.com/arashkazemi/lilact/blob/HEAD/test/libraries/top.json) that are downloaded the most from npm are among them, and all of them draw the same pages with both. The ones that don't run in React 19 itself, or need a service, are left out. Each one is only used in its main ways, so please report what doesn't work.

- **Components:** `Radix UI`, `MUI` and `MUI X`, `antd`, `Mantine`, `Chakra UI`, `Fluent UI`, `React Aria`, `Ariakit`, `Base UI`, `Blueprint`, `Grommet`, `PrimeReact`, `Sanity UI`, `React Spectrum`, `HeroUI`, `Ark UI`, `Carbon`, `PatternFly`, `Cloudscape`, `Ionic`, `RSuite`, `Flowbite`, `react-bootstrap`, `cmdk`, `vaul`, `sonner`, and others for dates, sliders, carousels, uploads and tooltips
- **Tables, data and forms:** `@tanstack/react-table`, `@tanstack/react-virtual`, `@tanstack/react-form`, `@tanstack/react-router`, `AG Grid`, `react-data-grid`, `Glide Data Grid`, `react-virtuoso`, `Handsontable`, `Syncfusion`, `react-admin`, `rjsf`, `JSON Forms`, `SurveyJS`, `Apollo`, `urql`, `formik`, `react-final-form`, `xstate`, `effector`, `valtio`, `nanostores`
- **Editors:** `Lexical`, `Slate`, `Plate`, `Tiptap`, `BlockNote`, `Milkdown`, `Draft.js`, `TinyMCE`, `Monaco`, `Ace`, `CodeMirror`, `Quill`, `CKEditor`, `Jodit`, `Excalidraw`, `Puck`
- **Charts, maps and drawings:** `Recharts`, `Victory`, `nivo`, `visx`, `ECharts`, `Chart.js`, `Highcharts`, `AG Charts`, `Vega`, `Tremor`, `Plotly`, `ApexCharts`, `React Flow`, `Leaflet`, `MapLibre`, `react-konva`, `react-three-fiber`
- **Movement:** `motion`, `react-spring`, `dnd-kit`, `react-dnd`, `@hello-pangea/dnd`, `@use-gesture/react`, `lottie-react`, `Remotion`
- **Others:** `styled-components`, `emotion`, `react-i18next`, `react-helmet-async`, and the sets of icons

The renderers that are made with `react-reconciler`, like the ones of `react-konva` and `react-three-fiber`, use the hooks and the contexts of the page as they do in React.

The known differences are:

- There is no concurrent rendering.
- `createRoot` has the options `onCaughtError` and `onUncaughtError`, and ignores the other ones. The page isn't emptied after an uncaught error.
- `react-dom/server` has `renderToString` and `renderToStaticMarkup`, see [Rendering on a Server](#rendering-on-a-server). `renderPage` is in `lilact/server`.

---

## Documentation of Your Package

A package that uses Lilact has a documentation platform right away. Its command comes with Lilact, and there is nothing to configure:

```bash
npx lilact-doc          # writes the site into the folder `site`
npx lilact-doc --watch  # shows it, and makes it again after every change
npx lilact-doc --edit   # opens it for writing, also the comments of your code
npx lilact-doc --edit --files   # opens all the files of the project, with your app beside them
npx lilact-doc --check  # tells what isn't described, or is wrong
```

[lilact-doc](https://www.npmjs.com/package/lilact-doc) reads what your package exports, with its types and comments, and also your `README.md` and the folder `docs`. The examples in the texts run in the page with Lilact, and they can import your own package. The pages are drawn by templates that are Lilact components, so you can replace any of them. While you write, an assistant can propose texts, with a model of your choice. The [documentation of Lilact](https://lilact.dev) is made in the same way.

It is a separate package that is only used by this command, so nothing of it gets into your pages.

## Speed

`npm run benchmark` does the same things with React 19 and with `Lilact`, in Chromium. These are the medians in milliseconds, with the layout of the page, on a server with a 2.3 GHz processor. A usual computer is faster, but the ratios are similar.

| | React 19.3 | Lilact 1.6.0 |
| --- | --- | --- |
| Create 1,000 rows | 23 | 22 |
| Replace all of them | 28 | 27 |
| Add 1,000 rows | 26 | 26 |
| Change every 10th row | 7.2 | 7.2 |
| Select a row | 0.5 | 0.5 |
| Swap two rows | 22 | 3.2 |
| Reverse the rows | 23 | 21 |
| Remove a row | 2.4 | 2.6 |
| Remove all of them | 8.5 | 8.0 |
| Draw a tree of 1,800 components with hooks | 11 | 13 |
| Update all of them | 8.8 | 9.7 |
| Memory of 10,000 rows, in MB | 16 | 18 |

They can change by 10% from one run to another. So the lists are about as fast as in React, and faster when they are reordered. The large trees of components take up to a quarter longer. Use `memo` for the items of long lists, as in React.

---

## Upgrading

See [CHANGES.md](https://github.com/arashkazemi/lilact/blob/main/CHANGES.md) for what is changed in each version, and what should be checked when upgrading from `0.31`.

`1.5.0` changes what the components receive, to be the same as in React 19:

| | Before | Now |
| --- | --- | --- |
| `children` | Always an array | What is written: one child, or an array if there are more. `Children.toArray(children)` gives a list in both. |
| `ref` of a function component | Received the instance of the component | Is one of the props, for the component to use: `({ ref }) => <input ref={ref}/>` |
| `useRef()` | Began with `null` | Begins with `undefined`. `useRef(null)` is as before. |
| An error in an async transition, or in the `action` of a form | Was only given to what calls it | Is given to the error boundary above the component. If there is none, it is as before. |
| `<Context.Provider>` without a value | Gave the default value | Gives `undefined` |

---

## Development

```bash
npm install
npm run build:dist    # makes the files of dist
npm test              # builds it, and runs the tests in Chromium
npm run build         # makes them, the examples and the docs
npm run benchmark     # compares the speed with React. With "-- --check" it fails if Lilact is much slower
npm run test:libraries # compares the libraries. It installs them first, and they need 6 GB.
```

To see the examples, run `npm run build` and `npm run examples`. The page of the examples is in `examples/app`, and each example is a file in `examples/demos`. To add one, put it there and in the list of `examples/app/demos.jsx`.

The version is only written in `package.json`. After changing it, run `npm run build`, which puts it in the script, the documentation and the examples.

The first run of the tests needs `npx playwright install chromium`. They have these parts:

| | |
| --- | --- |
| `test/cases.js` | `Lilact` itself, in the page. To check any other browser, serve the root of the repository, and open `test/` in it. |
| `test/react-cases.jsx`, `test/react-details.jsx`, `test/react-router.jsx` | Components that should give the same result with React, in `Lilact` and in `lilact/react`. Some of them are random apps and forms, that are changed in random ways. |
| `test/files/` | The files that the tests load over the network, and the syntax of TypeScript, that is compared with `esbuild`. |
| `test/react-rules.jsx`, `test/react-libraries.jsx`, `test/react-kits.jsx` | The same for `lilact/react`: its own rules, the libraries, and the collections of components, that are used by the mouse and the keyboard. |
| `test/libraries/` | The larger comparison with the libraries. To add one, put a file in `cases` and the package in its `package.json`. |
| `test/endurance.mjs` | Uses a page for a long time, and checks that nothing is left in the memory and that it doesn't become slower. `node test/endurance.mjs --rounds 1000` does it for longer. |
| `test/runtime.js` | The version without the transpiler. Open `test/runtime.html` to run it. |
| `test/bundler.mjs` | `lilact-bundler`, `transpile`, and the files of `dist`. |
| `test/server.mjs`, `test/server-cases.jsx`, `test/server-libraries.jsx` | `lilact/server` and `hydrateRoot`: the HTML is compared with the one of React, and is taken over in the browser. |
| `test/benchmark.jsx` | What `npm run benchmark` measures. Add `-- --with lilact.js` to compare it with another build too. |
| `test/types.tsx`, `test/types-react.tsx`, `test/mistakes.js` | The types of the API, and what the type checker finds and what it doesn't, compared with `tsc`. |

`node test/run.mjs --only context --browser firefox` runs only the ones that have `context` in their name, in Firefox. `.github/workflows/test.yml` runs all of them on GitHub for every push, in Chromium, Firefox and WebKit, and `libraries.yml` runs the larger comparison every week.

To publish a version, change it in `package.json`, run `npm run build`, push it, and then push its tag, like `v1.6.0`. `.github/workflows/release.yml` tests it again and puts it on npm, and nothing is published if a test fails. What has to be set once on npm is written there.

The source is in `src`:

- `jsx.js`, `expscan.js`, `entities.js` and `vlq.js` are the transpiler. They don't need a browser.
- `typescript.js` parses TypeScript and removes the types, and `typecheck.js` checks them. They don't need a browser either. `types.jsx` checks the modules of the page.
- `run.jsx` loads and runs the modules, `evaluate.js` calls `eval`, and `errors.jsx` finds the source of the errors.
- `runtime.js` takes the place of `jsx.js`, `types.jsx` and `evaluate.js` in `lilact.runtime.min.js`.
- `inspector.js` is the panel of the inspector. It is a file of its own, and only uses `Lilact.inspection`.
- `server.js` is `lilact/server`, and `hydrate.jsx` takes over what it has drawn.
- `react.js` is `lilact/react`. The renderer treats its elements in the way of React where `is_react` is set.
- `core.jsx` renders the components and changes the document, and `cache.jsx` matches them with the ones of the previous render, and replaces them in a hot reload.
- `effects.jsx` runs the effects in their order, and stops the ones that are hidden.
- `document.js` takes the place of the `document` where there is no page, like in Node.
- `styles.jsx` keeps the global styles of the modules, and replaces them in a hot reload.
- `components.jsx`, `hooks.jsx`, and the other files are the API.

---

## Learn More

`Lilact` follows the API of `React` as closely as possible, so the [Official React API Reference](https://react.dev/reference/react) can be used for it too. Most of its examples work by only changing the import, and even the name can stay the same:

```jsx
import React, { useState } from "lilact";
```

`redux` and `@emotion/css` are included:

```jsx
import { emotion, redux } from "lilact";

const { css } = emotion;
```

In a page, and with `lilact-bundler`, they can also be imported by their own names:

```jsx
import * as redux from "redux";
import { css } from "@emotion/css";
```

With another bundler, like Vite or webpack, or for the types of TypeScript, install `@emotion/css` for the last line: `npm i @emotion/css`.

The [documentation](https://arashkazemi.github.io/lilact/) has all of the API, and the [examples](https://arashkazemi.github.io/lilact/static) can be edited in the page.

### Status

`Lilact` is tested as it is described in [Development](#development), but it is still a young project. If something doesn't work as it should, please [report it](https://github.com/arashkazemi/lilact/issues). It will be fixed without any hesitation!

---

Copyright (C) 2024-2026 Arash Kazemi <contact.arash.kazemi@gmail.com>. All rights reserved.

Lilact project is subject to the terms of BSD-2-Clause License. See the `LICENSE.TXT` file for more details.
