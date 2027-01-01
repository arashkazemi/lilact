# Changes

## 1.7.1

- **[The inspector in your tools](index.html.md#in-a-development-environment):** a development environment can add its own buttons to it, like one that opens the code of a component, put it into its own page, and choose a component by a script. `openInspector` takes the options and gives the panel.
- `lilact-bundler --mode development` also tells the inspector where the elements are written, as `--hot` did.
- The column of an element that is told with an error was one too far, except in the first line of a file.

## 1.7.0

**[Rendering on a server](index.html.md#rendering-on-a-server).** `lilact/server` draws the components as HTML, and `hydrateRoot` takes it over in the browser:

- `renderPage` waits for the data and the code that are needed, and gives the HTML, and what belongs to the head, with the styles that are used. `renderToString` and `renderToStaticMarkup` give it at once.
- `hydrateRoot` keeps the elements of the server, and what the visitor has typed in them. A `Suspense` that isn't ready keeps its HTML until it is. What is different is corrected, and is told in the debug mode.
- `lilact-bundler --server` makes the bundle for Node.
- `useSyncExternalStore` has its third argument, `getServerSnapshot`, and `useId` gives the same ids on both sides.
- The libraries of React work there too. `hydrateRoot` of `lilact/react` drew the page again until now.

**Security**

- **An object that only looks like an element isn't drawn anymore.** If a page showed a value from foreign data, and it was an object that was made for this purpose instead of a text, its HTML was put into the page, and its code ran. All the versions until 1.6.1 have this. It is an error now, as for any other object. Nothing is changed for the elements of JSX, `createElement` and `cloneElement`.
- As in React, the code of an event can't be a text, also in the events that Lilact doesn't know, like `onbegin`.

**Others**

- The packages in a bundle of `lilact-bundler` receive its `--mode` as `process.env.NODE_ENV`. Before, they were in their development mode if the bundle wasn't minified.
- `lilact.min.js` is 2 KB larger with gzip.

## 1.6.1

- The command `lilact-doc` is the one of version 0.4: with the address of the site it makes a `sitemap.xml`, and each page is also there as Markdown.
- The documentation is there for AI tools: [llms.txt](https://arashkazemi.github.io/lilact/llms.txt) has the list of its pages, and [llms-full.txt](https://arashkazemi.github.io/lilact/llms-full.txt) has all of it.

## 1.6.0

**[The inspector](index.html.md#the-inspector)**: a panel that shows the components of a running page, their props, states and hooks, how often and how long they were drawn, and why. The states can be changed in it. <kbd>Ctrl</kbd> <kbd>Shift</kbd> <kbd>L</kbd> opens it while `Lilact.debug` is on, and `openInspector()` at any time. It is a file of its own, that is only loaded when it is opened. The [examples](https://arashkazemi.github.io/lilact/static) have a button for it.

**Faster, and with less memory**

- An update of a large tree of components takes about a quarter less time, without the layout of the page, and makes 40% less garbage.
- A page needs about 12% less memory for its elements.
- What is unmounted is forgotten at once. It stayed in the memory until the browser looked through all of it, and that made the pages that often change large parts slower.

**Others**

- The tests have limits for the size of the files, and for the speed compared with React.
- A new version is put on npm by GitHub, after all the tests have passed.
- The component of an HTML element, that `getComponentUnderPointer` gives, is only made when it is asked for. `element[Lilact.COMPONENT]` is the core of the element now. `element[Lilact.COMPONENT][Lilact.CORE]` works as before.

## 1.5.1

- **`lilact-bundler --hot`** makes a bundle that can replace itself: after a change, only the components of the changed files are new, and what is in the page keeps its state. It has the same rules as [Hot Reload](index.html.md#in-a-bundle) without a bundler. *App* in `lilact-doc --edit --files` uses it by itself.
- **`npm create lilact my-app`** makes a small project to begin with.
- The README begins with an example, and has the sizes of now.

## 1.5.0

**The components receive the same as in React 19.** These are changes, see [Upgrading](index.html.md#upgrading) for what to check:

- `children` is what is written: one child as it is, and an array only if there are more. So a function as the only child can be called by `children(value)`. It was always an array.
- The `ref` of a function component is one of its props, so `({ ref }) => <input ref={ref}/>` works without `forwardRef`. The parent received the instance of the component before.
- `useRef()` without a value begins with `undefined`. It was `null`.
- An error boundary receives the errors of the async transitions and of the actions of the forms. If there is none, the caller receives them as before.
- A `Provider` without a value gives `undefined`, and not the default value of the context.

**New**

- `import()` works in the page, like `lazy(() => import("./page.jsx"))`. It loads and transpiles the file and what it imports. It also loads styles, packages of the import map, and addresses of a CDN.
- The router has `Navigate`, `useSearchParams` and `useMatch`. A link like `?page=2` or `#part` stays on its page, and went to `/` before.
- `ErrorBoundary` accepts an element as its `fallback`, and tries again when one of its `resetKeys` changes.
- `onCaughtError` and `onUncaughtError` of `createRoot` are documented, and receive the component stack as a text. They already worked, but the documentation said that they are only for `lilact/react`.
- [An example](https://arashkazemi.github.io/lilact/static/cdn-three.html) in 3D, that loads `react-three-fiber` from a CDN.

**Others**

- A class can have a member with the name `ref`, like `this.ref = createRef()`. It was an error.
- `require("./x.jsx")` in an `export const` is found from the place of its file.
- The splitter of `SplitPane` can be seen on dark pages too. Its color was a transparent black.
- Lilact itself is compared with React in 15 more cases. Most of them were only for `lilact/react` until now, as Lilact had other rules for them.

## 1.4.12

**The action of a form works as in React 19**

- **This is a change.** The function in the `action` of a form, or in the `formAction` of a button, receives the `FormData` instead of the submit event:

  ```jsx
  <form action={async event => { event.preventDefault(); await save(new FormData(event.target)); }}>  // before
  <form action={async data => { await save(data); }}>                                                 // now
  ```

  The page isn't sent anymore without `preventDefault`, and the form is reset when the action is done. If you need the event, or what is typed should stay, use
  `onSubmit`. `<form action={submit}>` with the `submit` of `useActionState` needs no change, except that the form is reset after it. See its documentation for keeping what was typed.
- `submit` of `useActionState` can be called with any value, that your function receives. It has to be given to `action` or called, and isn't for `onSubmit`.
- The action is called after every `onSubmit`, and isn't called if one of them prevents it. This was wrong in `lilact/react` too.
- A transition is also pending while the ones that are started in it are, like an action of `useActionState`.
- In `lilact/react`, an error boundary receives the errors of the actions.

**Others**

- In Safari, a syntax error had the wrong line if the page is in a frame that is made with `srcdoc`, as Safari hides it there.
- The documentation has a description for all the parameters, and shows which ones can be left out. It is made by [lilact-doc](https://www.npmjs.com/package/lilact-doc) 0.3.2, where the live examples run in Safari too.

## 1.4.11

The own tests of seven packages (`vaul`, `sonner`, `cmdk`, `input-otp`, `react-hot-toast`, `react-use-measure` and `react-textarea-autosize`) give the
same results with `Lilact` as with React, from their built files and from their source. The 370 UI libraries were also used in random ways, by thousands
of clicks, keys and drags.

- The command `lilact-doc` comes with Lilact, for the documentation of a package that uses it.
- Lilact doesn't install `@emotion/css` anymore, as it is already included in its files. This makes the installation about 10 MB smaller. `lilact-bundler`
  uses the included one, so it isn't in a bundle twice. **If you import `@emotion/css` by its name with Vite, webpack or in TypeScript**, run
  `npm i @emotion/css` once, or use `import { emotion } from "lilact"`.
- `act` draws everything before it returns, as in React. So the [Testing Library](index.html.md#the-testing-library) works with Lilact.

**Checkboxes, radios and text areas**

- The choice of a controlled checkbox or radio was lost if `onClick` also changed a state. This was the case in `Lilact` and in `lilact/react`.
- The caret of a new textarea is at the beginning of its text, and not at the end.

**JSX and TypeScript in the page**

- An element can begin a line after the end of a function, a class or a block, like `function App() { … }` and then `<App/>`.
- In TypeScript files, a type can be imported and exported again without the word `type`, like `export { Props } from "./types"`. It was reported as a name
  that isn't exported.
- The errors of the syntax are also told in a closed frame (`sandbox`). Another error of the browser took their place.
- The files of an app that is made for React have React's elements also if they don't import it, as it is usual there. This is also the case if `react` is
  given by `Lilact.importObjectPaths`.
- Other tools don't take the text of the source maps that Lilact makes for the map of Lilact itself.

**In `lilact/react`**

- The parents of a portal receive its events when they leave the element of the portal. So they can stop them before they reach the document, like Escape
  in the submenu of a menu.
- A class that has `defaultProps` receives a new object of props in every render.

## 1.4.10

125 more UI libraries were tested with React and with `Lilact`. In 1.4.9, 8 of the 72 pages that use them were different. Now all of them are the same,
and 370 of the most used UI libraries are in the tests. The script is also 1 KB smaller than before, though it does more.

**In `lilact/react`**

- `onSelect` tells about every change of the selection, also when only the caret is moved by the mouse or the keyboard, and in the elements that can be
  edited. It was only the event of the browser. In `react-draft-wysiwyg`, the text that was typed after a click was put at the beginning.
- The updates of an event are made when it leaves the root, as in React. So the listeners of the document already see the new page. They were made after
  them, and a popup could act with its older state.
- If a library puts an element into another one that it has made, it stays there when what is beside it is updated.
- A class that only has a copy of the members of `Component` can be drawn. Syncfusion makes its components like this.
- `createElement` puts the `defaultProps` into the props of the element, where some libraries read them.
- What is in a portal starts over when the portal is moved to another element.
- `true` is written to the attributes of a custom element, like `is-open`.
- An `<input>` that isn't given a `type` or a `name` loses the ones that are written by others, when it is updated.

**Fixed**

- An element whose component is `undefined`, usually because of a wrong name in an import, gave the error "Maximum call stack size exceeded" in
  `lilact/react`. It is a clear one now, and so is the one of `createElement`.
- What is in a `<noscript>` isn't drawn, as in React.
- A few more styles are written without `px`, like `flexOrder` and `gridRowSpan`, as in React.

**The documentation is made by [lilact-doc](https://www.npmjs.com/package/lilact-doc)**, and has live examples, a better search and a dark theme. The links to the
older pages lead to the new ones.

## 1.4.9

**The libraries of React can be imported in the pages without a build step.** Give their addresses in an import map, and import them by their names:
`import * as Dialog from "@radix-ui/react-dialog"`. Before, each of them needed a script of its own, and some of them didn't work. See
"Without a build step" in the README. Nothing changes in the pages that don't use it.

- A module can also be imported from the address of another server, like a CDN. The browser loads it now, and if it can't, `Lilact` does it as before.
  The `.jsx`, `.tsx`, `.ts` and `.css` files are always loaded by `Lilact`.
- [`examples/cdn-library.html`](https://github.com/arashkazemi/lilact/blob/HEAD/examples/cdn-library.html) is a page in a single file, that uses a library of React from a CDN.
- When a package can't be loaded, the error also tells why the browser couldn't import it.
- JSX can be written after `case`, `typeof`, `in`, `void`, `else` and `do`. It was a syntax error.

## 1.4.8

The next 100 most used UI libraries were tested with React and with Lilact. In 1.4.7, 98 of them were the same. Now all 200 are.

**Pages without a build step**

- **The files of a page are loaded together**, instead of one after another. A page with 30 files, from a server that needs 50 ms for each request,
  is shown after 0.5 seconds instead of 1.8.
- The transpiler is about 25% faster. What it makes is the same.
- **`lilact.min.js` starts in the pages whose `Content-Security-Policy` doesn't have `unsafe-eval`.** Only running JSX needs it, and gives a clear
  error there. See the README.

**Fixed**

- A `style` that changes from `null` to an object gave an error.
- An event is given to the listeners that were there when it was sent, also if `flushSync` replaces them in the meantime, as in React. The editor of
  a cell in `react-data-grid` opened again by the same key that closed it.
- Components that are updated together are drawn in their order in the page, also if some of them are inside others.
- The default value of a number field is written while it has the focus.

**In `lilact/react`**

- `renderToString` and `renderToStaticMarkup` of `react-dom/server` work in the browser.
- A `<script>` that is drawn doesn't run, as in React, except if it is `async` and has an address.
- `onMouseEnter` and `onPointerEnter` were called twice when the mouse came from the element of the root, in the pages that have a portal.

**Tests**

- `npm run test:libraries` has 234 pages, that use more than 300 packages. `MUI`, `Radix UI`, `Ant Design` and `Mantine` are tested with most of
  their components. There are new tests for all of the above.

## 1.4.7

The 100 UI libraries that are used the most were tested with React and with Lilact. In 1.4.6, 92 of them were the same. Now all of them are.

**Libraries of React**

- **`react-three-fiber` and `react-konva` work.** They have renderers of their own, that are made with `react-reconciler`. Their components can
  use the hooks of React, and the contexts of the page.
- The elements that a library makes by itself, without `createElement`, are drawn. `markdown-to-jsx` needs this.
- `Suspense`, `StrictMode`, `Profiler` and `Activity` of `lilact/react` are symbols, as in React.
- What a library adds to an element stays in its place, and the new elements are put after it, as in React.
  `AG Grid`, `react-map-gl` and `Recharts` had them in another order.

**Speed**

- **Reordering a list moves the fewest possible elements.** Swapping two of 1,000 rows takes 3 ms instead of 23. React needs 25.
- The scripts of a large tree take about 20% less time to update it, and 15% less to draw it. The hot reload doesn't keep a list of all the
  components anymore.

**The same as in React**

- If a component waits for a promise and there is no `Suspense` above it, the page stays as it is until it is ready. It was an error.
- Calling a hook in an event or an effect gives a clear error. `useContext` and `use` gave the default value of the context there.
- `selected`, `checked`, `multiple` and `muted` aren't written in the elements that don't have them. In `lilact/react`, this is also the case for
  every attribute that isn't known and is `true`.

**Tests and examples**

- `npm run test:libraries` has 132 pages, that use more than 180 packages. There are new tests for all of the above.
- The flowers of [`examples/cdn.html`](https://github.com/arashkazemi/lilact/blob/HEAD/examples/cdn.html) have the petals of the icon of Lilact.

## 1.4.6

This version is only about quality. The API is the same, and it follows React in many more details.

**Speed and memory**

- **It needs less memory:** 10,000 rows take 23 MB instead of 29 MB. Creating rows, removing them, and updating a large
  tree are also about 10% faster.
- **Updates that come one after another very quickly,** like the messages of a socket, can't postpone the drawing anymore.
- **Nothing remains after a long time:** a timer that was cleared stayed in the memory until its time, and every hot reload left the
  older code behind. There are new tests that use a page for a long time, to find such things.

**What is hidden**

- **`Suspense` and `Activity`:** the effects, the refs and `componentWillUnmount` of what is hidden are cleaned up, and they run again when
  it is shown. What waits for the first time doesn't run its effects until it is ready.

**Effects, refs and states**

- The effects always run from the children to the parents, also when several components are updated separately. The refs,
  `componentDidMount`, `componentDidUpdate` and the callbacks of `setState` are in the same order with the layout effects.
- What a layout effect changes is drawn before the browser shows the page.
- A `ref` function is called with `null` when another one takes its place.
- A state that is set and then set back to the same value doesn't draw the component.
- A reducer uses the props of the next render, and its errors reach the error boundary.
- A `Fragment` that is around everything is the same as its content, so adding or removing it doesn't start the components over.

**Events**

- `load`, `error`, `toggle`, `close`, `cancel`, `invalid` and the ones of the media reach the parents too.
- If a capture listener of React stops an event, the listeners that are added to the same element by `addEventListener` don't receive it.
- **`lilact/react`:** `onMouseEnter`, `onMouseLeave` and the ones of the pointer follow the components through a portal, and the events of
  a portal that is in another window or frame reach the parents.

**Classes and elements**

- `componentDidUpdate`, `componentWillReceiveProps` and `componentWillUpdate` aren't called for the first render, and
  `getSnapshotBeforeUpdate` is called before the page is changed, for all the updates.
- `className` is written as it is given, and an `input` without a `type` stays without it.
- The texts in `props.children` are texts, not objects.
- `cloneElement` keeps the `ref` if the new one is `undefined`. A portal can be in another document. `findDOMNode` works for every component.

**The router**

- `Routes` chooses the most exact route, like `/users/new` before `/users/:id`, wherever they are written.
- The paths of a `Routes` that is in the element of a route like `/users/*` continue from there, and the relative links do too.

**Timers**

- A timer of 0 milliseconds runs as soon as the ones of the browser. The ones that are made while the timers are paused aren't late.

**Tests and examples**

- About 80 libraries of React are drawn with React and with Lilact, and are compared. The fixes above made `cmdk`, `react-i18next`, `Mantine`,
  `Ariakit`, `Grommet`, `Fluent UI`, `React Aria` and `Blueprint` work as they do in React. See `npm run test:libraries`.
- There are about 60 new tests for all of these, and most of them are also done by React, to be compared.
- [`examples/cdn.html`](https://github.com/arashkazemi/lilact/blob/HEAD/examples/cdn.html) is a page in a single file, that loads Lilact from a CDN and has its code in TSX.

### Check these when you upgrade

- **`Routes`:** if you relied on the order of the routes, or wrote complete paths in a `Routes` that is inside another route, change them. In
  the element of `/users/*`, the path is `/:id`, and not `/users/:id`.
- **Effects in `Suspense` and `Activity`:** they are cleaned up when they are hidden. If something should go on while it is hidden, like a
  timer or a connection, put its effect outside.
- **Classes:** if you used `componentDidUpdate` for the first render, use `componentDidMount`.
- **`ref` functions** can receive `null` more often. Use `ref={x => { if (x) … }}`.
- **Styles or code that look for `input[type=text]`** need the `type` to be written.
- **Older `lilact/react` workarounds** for `onMouseEnter` in portals can be removed.

## 1.4.5

- **It needs less memory:** a page with 10,000 rows takes 16% less, as the text of an element isn't kept as a separate part. The updates
  are also a little faster, as the elements are only arranged again if something is added, removed or moved.
- **Styles:** a number is in pixels for every property that needs it, as in React. Before this, `inset: 7`, `flexBasis: 7`,
  `borderSpacing: 7` and many others did nothing.
- **Lists:** if the field that has the focus is moved, it keeps the focus and what is selected in it.
- **Forms:** a button can have a function in its `formAction`. It receives the same thing as the `action` of the form.
- **`useDeferredValue`** with an initial value stayed on it until the value was changed.
- **A disabled button** doesn't receive the clicks on what is inside it.
- **`null` as the dependencies** of a hook is the same as leaving them out.
- **`useImperativeHandle`:** if the `ref` is a function that returns a cleanup function, that is called.
- **`Suspense`:** a promise can be used as a child, like `<p>{promise}</p>`.
- **`pauseUpdates`:** a component without an element of its own disappeared after it was resumed, if it drew another element.
- **Routes can be in each other,** as in React Router. The inner one is drawn in the place of the new `<Outlet/>`, `<Route index>` is the
  one for the path of its parent, and the links and `navigate` accept relative paths like `edit` and `..`.
- **`<title>`, `<meta>` and `<link>`** are moved to the head of the page, wherever they are drawn, as in React 19.
- **`HashRouter`:** `basename="/app"` doesn't match `/application` anymore, and an address with a wrong `%` doesn't crash the page.
- **`lilact/react`:** an error in an async transition is given to the error boundary, and `createRoot` accepts `onCaughtError` and
  `onUncaughtError`, for example to report the errors.
- An object that is used as a child gives an error that says what it is.
- **`transpile`** replaces the file of `--out`, instead of adding to it in every run. `transpile-dir` passes `--isDebug` on.
- There are 45 more tests, and the ones that compare it with React also cover the texts, the styles and the moving of the elements.

### Check these when you upgrade

- If a style depended on a number being ignored, it has an effect now.
- `<Route index>` matches the path of its parent, or `/`. It matched everything, as `index` was ignored.
- `useParams()["*"]` is an empty text if there is nothing after the path. It was `undefined`.
- The title of a component replaces the one of the page, while it is drawn.

## 1.4.4

- **Formulas:** `<math>` and what is in it are drawn as formulas, not as plain text. A root and a portal can also be in an `svg`.
- **Custom elements** receive objects, lists and functions as they are, if they have a property with that name, and can have their own
  events, like `<my-list items={items} onselected={select}/>`. As in React 19, the function receives the event of the browser.
- **`memo`:** when only the `ref` is changed, the new one receives the element.
- **Updates that never end,** like a `useLayoutEffect` that always sets a state, are stopped with an error after 50 times in a row, as in
  React. An error boundary can catch it.
- **`onInvalid`** of a form receives the ones of its fields.
- **`lilact` can be imported in Node.** It crashed, as there is no `document`. Drawing still needs a page.

## 1.4.3

- **Forms are the same as in React.** The tests now compare random forms with React too, and these are what they have found:
  - `defaultValue` works for `select`. It did nothing before this.
  - The `value` of a `select` can be a number, and its options can be in an `optgroup`, or have no `value` of their own.
  - When a form is reset, its fields go back to their `defaultValue` and `defaultChecked`, instead of becoming empty.
- **Attributes:** `spellCheck`, `draggable` and `contentEditable` can be `false`. `allowFullScreen` works, and `download={true}` doesn't
  name the file "true" anymore.
- **Loading files:**
  - A file can import another one by its complete address, like `https://…`, and the files that are beside that one.
  - `../` works in the files that are beside the page, and a file with an address like `/lib/a.jsx` finds what is beside it. Both were
    wrong if the page wasn't in the root of the site.
- **`SwitchTransition`:** with `out-in`, the new child waits for its turn. It began to enter for a moment, and called `onEnter` twice.
- **`setState(null)`,** or a function that returns `null`, doesn't draw the component again. Its callback is still called.
- **An `ErrorBoundary` without a `Fallback`** gives the original error to the next one, instead of an error about itself.

### Check these when you upgrade

- As in React, the `value` attribute of a field follows its value. It matters only if your styles or your code look for `[value]`.
- `Lilact.resolver` receives `/lib/b.jsx`, and not `lib/b.jsx`, for a file that is imported by `/lib/a.jsx`.

## 1.4.2

- **It is much faster.** Compared with 1.4.1, creating 1000 rows takes half of the time, removing them a quarter, and selecting one of
  them less than half. Large trees of components take 60% of the time. The README has a comparison with React, that is made by
  `npm run benchmark`.
- **It needs half of the memory** for a page with many elements. What the first page has used is also released when it
  is removed.
- **The transitions work like the ones of `react-transition-group`:**
  - `appear` works. It did nothing before this.
  - `CSSTransition` also gives the classes `*-enter`, `*-exit` and `*-appear`, that say where the animation begins from. So the styles that
    are written for `react-transition-group` work.
  - The outermost elements get the classes when they are in another component too, like in `<CSSTransition><Card/></CSSTransition>`.
  - When `classNames` is an object, its classes are given every time, not only the first one.
  - With `unmountOnExit`, nothing is mounted before it enters for the first time.
  - The callbacks receive `true` only in the first appearance, and are called after the page is changed.
- **PropTypes:** the messages say which type is expected, `any.isRequired` works, and `NaN`, `Set`, `memo` components and the checkers
  that return nothing don't give a false alarm. A checker that throws an error doesn't stop the page.
- **`connect` renders its component only if what it receives is changed,** as in `react-redux`.
- **TypeScript:** `Name<<T>() => T>` and `T extends infer X extends Y ? A : B` are accepted. The type checker doesn't report the functions
  that receive an optional `never`, or the ones that call themselves, by mistake.
- The types accept an object for the `classNames` of the transitions.
- The next major versions of `redux` and `@emotion/css` are not installed automatically anymore.

### Check these when you upgrade

- As in React, a style that isn't changed isn't written again in the next render. So if your code changes the `style` of an element by
  itself, it remains.
- If you have styles for `*-enter`, `*-exit` or `*-appear` that did nothing before, they are used now.

## 1.4.1

- **`SplitPane` with `resizePolicy="fixFirst"` or `"fixSecond"`** has the right size at once. Its fixed pane had no width until
  something else drew it again, and it was also left at an old size when the container was resized while the splitter was at `min`
  or `max`.
- **`useImperativeHandle` can be used in a component without `forwardRef`**, with any ref. It threw an error if the ref was from
  `useRef` or from the `ref` prop. The parent of such a component still gets the component itself, with the value added to it.

## 1.4.0

- **Lists that are beside each other can have the same keys.** Before this, when an item was removed from one of them, the
  other one could get its state, or what was typed in it. As in React, a key belongs to its own list, so an item that is moved
  to another list starts over.
- **Only the components that are changed are rendered.** The ones beside them and above them were rendered too, and also what
  was given to a component as its children.
- **`Suspense` keeps the state of its content** while the fallback is shown.
- **New:** `Activity`, `useOptimistic`, `useFormStatus`, `useEffectEvent`, `flushSync`, `act` and `Profiler`. They were only in
  `lilact/react`. `Activity` also keeps the state of what it hides now, and has an example.
- `element.type` and `element.key` can be used, like in the code that is written for React.
- In `lilact/react`, the events of a portal reach the parents of its component.
- `memo` compares the texts in a component, so it isn't rendered again for the same text.
- `className={false}`, like in `className={isOn && "on"}`, doesn't give the class `false` anymore.
- The npm package has a bit more than half of its earlier size, as the documentation, the examples and the tests are left out.
- The tests compare random apps with React.

### Check these when you upgrade

- **A field with a `value` only changes if your code accepts the change.** If `value` was used only as the first value of a field,
  use `defaultValue`. The same is true for `checked` and `defaultChecked`.
- **`onFocus` and `onBlur` are also called for the fields that are inside an element**, not only for the element itself. `onFocusIn`
  and `onFocusOut` still work.
- If a component reads something that isn't a state, a prop or a context, like a global variable, it isn't rendered again only
  because something beside it is changed.
- `Children` gives the numbers as numbers, not as strings.
- When a component is removed, its own effects are cleaned before the ones of its children, and `useEffect` after all of the others.

## 1.3.3

- **The styles that are turned off and on again work in Firefox.** When a file with styles was removed from the imports and
  added again in a hot reload, its styles were lost.
- **The effects don't depend on the frames of the browser anymore.** `useEffect` runs soon even if the page is in the
  background or the machine is slow, and always before the next render. Before this, an older effect could run after a newer
  render, and undo what it had done. With `lilact/react`, the effects of a click or a key also run before the next one, as
  in React.
- **A component that sets its own state while it is rendering** is rendered again at once, as in React. What it returned first
  was shown for a moment, and the components in it could lose their state. If it never ends, it throws an error.
- `Lilact.VERSION` and the documentation get the version from `package.json` when they are built.

## 1.3.1

- **An import of a name that the other file doesn't export throws an error**, on the line of the import. It was `undefined`
  before this. If a file has such an import that is never used, it should be removed.
- **In a hot reload, a component starts over if its hooks are changed.** The states were matched by their order, so a new
  `useState` could get the value of another one.
- **In a hot reload, the effects run again**, and the values of `useMemo` and `useCallback` are made again, whatever their
  dependencies are. The older code was kept before this. See "Hot Reload" in the README.
- **`autoFocus` works when something else has the focus.**
- Two files can import each other, if they use the names later. It failed with an unclear error.
- `useActionState` calls the latest function that is given to it, not the first one.

## 1.3.0

- **More of the API of React**: `useSyncExternalStore`, `use`, `createRef`, `PureComponent`, `StrictMode`, and the `Consumer` of
  the contexts. There are two new examples for them.
- **The libraries that are made for React can be used** by `lilact-bundler --react`, or by using `lilact/react` in place of
  `react` and `react-dom`. MUI, Radix UI, Headless UI and many others are tested. See "Libraries of React" in the README.
- **All the events of React work.** `onMouseEnter`, `onMouseLeave`, `onDoubleClick`, the ones of touch, animations,
  transitions and compositions, and a few others did nothing before this.
- The class components can have `static contextType`, and a context can be used as a component, like its `Provider`.
- `memo` accepts a comparison function as its second argument.
- A `ref` function can return a cleanup function.
- `timeout` of the transitions can be `{ enter, exit, appear }`, as it was documented.
- **The tests also draw the same components with React**, and compare the results. Several popular libraries are among them.
  See "Differences from React" in the README, which is rewritten.

### Check these when you upgrade

- **Setting a state to the same value doesn't render the component**, as in React. So an effect that sets a state after every
  render ends when the value is the same. If your code changes an array or an object and sets the same one again, set a new
  one: `setList([...list, item])` instead of `list.push(item); setList(list)`.
- A `ref` function is only called when the element or the function changes, not after every render.
- `useRef(undefined)` starts with `undefined`. `useRef()` still starts with `null`.
- `Children` gives the texts as strings, instead of internal objects. `isValidElement` is `false` for them, and `cloneElement`
  throws an error if it is not given an element.

### Fixes

- **The `memo` components that have a `style` prop** don't render every time anymore. A component gets the same `style` object
  that is given to it, so it can also be a dependency of a hook.
- **`useSelector` and `connect`** follow a selector that depends on the props. They could show the older value.
- **A component that waits for a promise inside a `memo` component** is drawn when it is ready.
- **A `ref` is given after the element is in the page**, also in the first render. So a `ref` function can measure it.
- **A portal puts its content after what is already in the element**, like in `document.body`, not before it.
- The `action` of a form can be an address. It was lost before this.
- A default prop is also used if the prop is `undefined`.
- `tabIndex` works on the elements of SVG.
- `useLocalStorage` reads the new value when its key changes.
- A `ref` that is taken away from an element is cleared.
- `NavLink` to `/user` isn't active in `/users`, and the addresses of the links have the `basename` of the router.
- `DragHandle` gives the latest `data` to all of its handlers, also to `onEnd`, and doesn't have an `undefined` class.
- A function that is given to an unknown attribute isn't written in the page as a text.

## 1.2.0

- **TypeScript files run directly**, in the browser and in `lilact-bundler`: `.ts`, `.tsx`, and `<script type="text/tsx">`.
- **The common type errors are found** if the debug switch is on, and by `lilact-bundler`. See "TypeScript" in the README for
  what is checked and what isn't. `checkTypes` gives the errors, and `typeErrorHandler` can be replaced to show them.
- **The package has the types of its API**, for `tsc` and the editors.
- There are two new examples, and the example page marks the type errors.
- **`lilact-bundler --runtime` leaves the transpiler and the type checker out of the bundle.** It is off by default. The bundle
  gets around `25kb` smaller when it is gzipped, and doesn't need `unsafe-eval`. For the other bundlers, there is
  `lilact/runtime`. See "Without the transpiler" in the README.
- **The scripts of the page don't see the names inside of the library anymore.** Before this, the short names of the minified
  file hid the globals of the page that had the same names, like the `L` of Leaflet. `this` is `undefined` at the top of
  a script, like in any other module.
- The script is larger, from `43kb` to `58kb` gzipped. Without the transpiler and the type checker it is `33kb`.
- The syntax of the files of `dist` is newer. They need Safari 15.4, Chrome 94 or Firefox 93. `1.1` needed nearly the same, as
  it used `Array.at`. `lilact-bundler` still changes the syntax for the older browsers.

The tests run on GitHub for every push, in Chromium, Firefox and WebKit.

## 1.1.0

- **`pauseUpdates` and `resumeUpdates` are added.** They pause the updates of a component and all of its descendants, while
  the rest of the page goes on. The changes are kept, and are drawn together when it is resumed. See "Pausing a part of the
  page" in the README, and the new example.
- **There is one build now**, `lilact.min.js`, with a debug switch. It is turned on by `lilact.min.js?debug` or
  `Lilact.debug = true`, and is off by default. `lilact.js` is the same, but is not minified. The older names,
  `lilact.development.js`, `lilact.development.min.js` and `lilact.production.min.js`, still work, and are the same build with
  the switch on or off.
- In a bundle, the switch is on if `lilact-bundler` is used with `--mode development`, or if another bundler uses the
  `development` condition. Otherwise it is off. Before this, `import "lilact"` always gave the development version.
- If the switch is off and a `text/jsx` script fails to run, the error is logged by the browser instead of being shown in a
  dialog.
- **Different components that have the same name don't share their state** when one takes the place of the other, like two
  components that are made by the same function. This was broken in `1.0.0`.
- The components of Lilact have their names in the component stack of the minified files too. As in React, the names of
  your own components are shortened if you minify them. Give them a `displayName` to keep it.
- The icon is visible in the light themes of the docs and GitHub.

### Fixes

- **A comment before JSX** doesn't break the file anymore, like `( // note` with the element in the next line. The same is
  fixed for regular expressions, and a statement can start with JSX.
- **`useContext` gets the new values in `memo` components**, in the components that are inside them, and in the ones that
  `shouldComponentUpdate` stops. A `null` value of a `Provider` isn't replaced with the default one anymore.
- **`createElement` accepts `null` props**, and doesn't change the object that is given to it. So it can be frozen, or used
  for several elements.
- **`children` can be given in the props**, like `<Box children="text"/>` and `<div {...props}/>`. Before this, they were
  lost, also the ones of the `lazy` components. If a component passes all of its props to an element, and its children are
  not wanted there, take them out: `({ children, ...rest })`.
- **`getDerivedStateFromError` is enough for an error boundary.** `componentDidCatch` is optional.
- **An error boundary isn't called for what is still loading** in a `lazy` component. It is left to `Suspense`.
- **`lilact-bundler --mode production` doesn't include the development version** of Lilact anymore.

## 1.0.0

This version works more like React. Check these when you upgrade from `0.31`:

- **`shouldComponentUpdate(nextProps, nextState)`**: the props are the first argument now. It is not called for the first
  render and after `forceUpdate()`, and the new props and state are set even if it returns `false`.
- **`{...props}` overrides the attributes that are written before it.** Before this, it never did. Move it to the
  beginning if the other attributes should win.
- **A `forwardRef` component gives its `ref` to what it forwards it to**, like a DOM element or the object of
  `useImperativeHandle`. Before this, the `ref` had the component instance. If the component doesn't use the `ref`, it
  stays empty.
- **`name`, `id` and `path` don't work like a `key` anymore.** An element without a `key` is matched by its type and its
  place, and the empty places are counted too. Give a `key` to a component that should start again with another `id`.
- **`lineHeight` has no unit**: `1.5` is not changed to `1.5px`. Use `"20px"` for a length.
- **Strings of the attributes are like HTML**: `&amp;` is decoded, they can have several lines, and `\` has no special
  meaning. Use `title={"a\nb"}` for JavaScript strings.
- **`onChange` of the text fields is called while the user is typing.** Use `onBlur` for when the focus is lost.
  Checkboxes, radio buttons, files and `<select>` are not changed.
- **`getDerivedStateFromProps` is called** before every render, if a class has it.
- **SVG attributes can be written like `strokeWidth`**, and the children of `foreignObject` are HTML elements.
- **`ErrorBoundary` catches the errors of the effects** too.
- **The effects of the children run before the effects of their parents**, so a parent can use what its children have
  prepared. The effects of a component that is waiting for something don't run until it is drawn.
- **`useParams` is added.** It gives the parameters of the matched route. The paths that end with `*` work too.

Also an element can be used in several places, and the text in it is not lost.

## Examples

- The examples are a new page, that is written in Lilact itself. All of them can be edited in the page, with hot reload, a
  console, and the errors marked on their lines. Each one has its own address.
- There are new ones for class components, styles, SVG, saved state, dragging, and the timers.

## Styles

- The styles of `injectGlobal` and of the `.css` files are replaced when their module runs again. Before this, the old ones
  remained active, and going back to a previous style had no effect.
- The styles of the modules that are not imported anymore are turned off, unless another module still imports them.
- If a run fails, the last good styles remain.
- `Lilact.run(css, "file.css")` updates a style sheet.
- The global styles always come before the classes of `@emotion/css`.
- `import emotion from "@emotion/css"` and `import redux from "redux"` work.

## Error locations, issues and other fixes

These are also a part of `0.32.0`.

The numbers and letters are the ones that are used in `test/cases.js`. Run the tests with `npm test`, or serve the
repository and open `test/` in any browser.

### Error locations

- The source maps are made while the code is generated, so every line and column is exact.
- An error is reported in the module that throws it, not in the one that calls or imports it.
- Syntax errors that are found by the browser have a location.
- Code that is still running after its module is evaluated again is located in its own version of the source.
- In Safari, that gives no file names for evaluated code, the file is found by the trace labels. Arrow functions without
  curly brackets have them too.
- What is thrown by the runtime itself is reported at the JSX element. The component stack is complete.
- Thrown values that are not errors reach the `catch` blocks of the user as they are.

### Issues

1. The spaces in JSX text follow the rules of React.
2. `dangerouslySetInnerHTML` is supported.
3. HTML entities are decoded in JSX text.
4. `transpileJSX` doesn't need `meta` for `produceCJS`.
5. `render()` of a root can be called again. The state is kept.
6. Event props can be `undefined`, also the capture ones.
7. An uncontrolled `<textarea>` keeps its text.
8. Unchanged attributes are not written again.
9. A run works after failed ones.
10. The document is changed only after everything is rendered, so a crash keeps the last good page.
11. Unmounting keeps the mount element.
12. An unclosed tag is reported on its own line, and a mistyped closing tag on the line of the closing tag.
13. A new key doesn't clear the `ref`.
14. Import and export lists can end with a comma.
15. `import { A as B }` and `export { A as B } from` are converted correctly.
16. `export const A = ..., B = ...` exports all the names.
17. Effects don't run after `cleanup()`.
18. The updates of `input` and `change` events are rendered at once, and an older value is not written to a field.

### Other fixes

- a. All the forms of `export` are supported, and a default function or class can be used in its own module.
- b. `setState` accepts functions, and can be called several times before a render.
- c. Another tag or component with the same `key` or `id` replaces the previous one.
- d. Class names are compared exactly, and `undefined` attributes are not written.
- e. The updates don't cancel the timers of the user.
- f. Components can return strings, numbers, and arrays of them.
- g. A waiting component or a crashing fallback doesn't render forever.
- h. `memo` components can be hot-reloaded.
- i. Regular expressions are recognized after keywords like `return`.
- j. `createRoot` accepts selectors, and `isValidElement` accepts primitives.
- k. The outermost tag of a component can change in a hot-reload.
- l. A `memo` component is rendered when its own state changes.
- m. A new root cleans up the previous one of the same element.
- n. The text of a removed component is removed.
- o. Windows line ends, `class A extends f(B)`, and non-latin paths can be transpiled.
- p. `<obj.Component/>`, and JSX in spread attributes.
- q. `alt=""` is kept, and CSS variables and removed style values work.
- r. An `ErrorBoundary` in a `Suspense` lets it wait.
- s. The errors of all the timers are reported.
