# hooks

The state, the effects and the other abilities of the function components. They work as in React.

```jsx live
import { useEffect, useState } from "lilact";

export default function Clock() {
  const [time, setTime] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return <h1>{time.toLocaleTimeString()}</h1>;
}
```

## useHook

hook

```ts
useHook(kind?: string): hook
```

Hook wrapper/primitive used to implement custom hooks.
Can be used by the user, but not encouraged. Only use after you
study how Lilact itself uses it.

**Parameters**

- `kind?: string` - The kind of the hook. In a hot reload, the component starts over if the kinds are changed.

**Returns**

Hook result.

## useState

hook

```ts
useState(initialValue?: any): Array
```

Adds a state to a function component. The component is rendered again when it is set.

**Parameters**

- `initialValue?: any` - Initial state value, or a function that returns it. The function is called only once.

**Returns**

`[state, setState]`. `setState` accepts the new value, or a function that receives the previous
value and returns the new one. It is always the same function. If the new value is the same as the current one, nothing
is rendered. So to change an object or an array, give a new one: `setList([...list, item])`.

**Example**

```jsx
const [count, setCount] = useState(0);
return <button onClick={() => setCount(n => n + 1)}>{count}</button>;
```

## useCallback

hook

```ts
useCallback(callback: Function, deps?: Array<any>|Object): Function
```

Returns the same callback function until the dependencies change.

**Parameters**

- `callback: Function` - Function to memoize.
- `deps?: Array<any>|Object` - Dependency list, or an object for shallow comparison.

**Returns**

Memoized callback.

**Example**

```jsx
const select = useCallback(() => onSelect(id), [onSelect, id]);
```

## useContext

hook

```ts
useContext(context: any): any
```

Reads the current value from a context.

**Parameters**

- `context: any` - Context object created by `createContext`.

**Returns**

Current context value.

## useSyncExternalStore

hook

```ts
useSyncExternalStore(subscribe: Function, getSnapshot: Function, getServerSnapshot?: Function): any
```

Reads a value from a store that is outside of Lilact, and renders the component when it changes. Many of the state
libraries are based on it.

**Parameters**

- `subscribe: Function` - Receives a function that should be called when the store changes, and returns a function that
  stops it. If another function is given in the next render, the store is subscribed again. So define it outside of the
  component, or keep it by `useCallback`.
- `getSnapshot: Function` - Returns the current value. It should return the same object until the store changes.
- `getServerSnapshot?: Function` - Returns what the server draws, if it can't know the value. See `lilact/server`. Default: `getSnapshot`.

**Returns**

The current value.

**Example**

```jsx
const subscribe = update => {
  window.addEventListener("resize", update);
  return () => window.removeEventListener("resize", update);
};

const Width = () => <p>{useSyncExternalStore(subscribe, () => window.innerWidth)}</p>;
```

## useId

hook

```ts
useId(prefix?: string): string
```

Returns a unique ID that stays the same in all the renders of the component.

**Parameters**

- `prefix?: string` - The beginning of the ID. Default: `"N"`.

**Returns**

The unique ID.

**Example**

```jsx
const id = useId();
return <><label htmlFor={id}>Name</label><input id={id}/></>;
```

## useTransition

hook

```ts
useTransition(): Array
```

Runs asynchronous work and tells whether it is still pending.

**Returns**

`[isPending, startTransition]`. `startTransition` accepts a function that can be asynchronous, and
returns a promise of its result.

**Example**

```jsx
const [isPending, startTransition] = useTransition();
const save = () => startTransition(async () => { await post(data); });
return <button disabled={isPending} onClick={save}>Save</button>;
```

## useLocalStorage

hook

```ts
useLocalStorage(key: string|Array, initialValue: any): Array
```

Works like `useState`, but also keeps the value in the localStorage of the browser. The value should be serializable
to JSON.

**Parameters**

- `key: string|Array` - The key in localStorage. The members of an array are joined by colons.
- `initialValue: any` - The value, or a function that returns it, if there is nothing in localStorage.

**Returns**

`[value, setValue]`

**Example**

```jsx
const [theme, setTheme] = useLocalStorage(["app", "theme"], "dark");
```

## useRef

hook

```ts
useRef(initialValue?: any): Object
```

Creates an object that stays the same in all the renders. Changing it doesn't render the component. If it is given to
the `ref` of an element, its `current` is the DOM element while the element is in the page, and `null` after that.

**Parameters**

- `initialValue?: any` - Initial value of `current`.

**Returns**

Ref object with `current`.

**Example**

```jsx
const input = useRef(null);
useEffect(() => input.current.focus(), []);
return <input ref={input}/>;
```

## useLayoutEffect

hook

```ts
useLayoutEffect(effect: Function, deps?: Array<any>|Object): void
```

Runs an effect after the document is changed, and before the browser paints it. Use it to measure the elements.
Otherwise prefer `useEffect`.

**Parameters**

- `effect: Function` - The effect. It can return a cleanup function, that is called just before the next run of
  the effect, and when the component is unmounted. It can also be asynchronous.
- `deps?: Array<any>|Object` - Dependency list, or an object for shallow comparison. The effect runs again only if
  it changes. Without it the effect runs after every render, and with an empty list it runs only once.

**Example**

```jsx
useLayoutEffect(() => setHeight(ref.current.offsetHeight), [text]);
```

## useEffect

hook

```ts
useEffect(effect: Function, deps?: Array<any>|Object): void
```

Runs an effect after the component is drawn in the page.

An effect doesn't run if its component is unmounted before it, or if the render fails. Its errors can be caught by an
error boundary.

**Parameters**

- `effect: Function` - The effect. It can return a cleanup function, that is called just before the next run of
  the effect, and when the component is unmounted. It can also be asynchronous.
- `deps?: Array<any>|Object` - Dependency list, or an object for shallow comparison. The effect runs again only if
  it changes. Without it the effect runs after every render, and with an empty list it runs only once.

**Example**

```jsx
useEffect(() => {
  const timer = setInterval(tick, 1000);
  return () => clearInterval(timer);
}, []);
```

## useInsertionEffect

hook

```ts
useInsertionEffect(effect: Function, deps?: Array<any>|Object): void
```

Runs an effect after the document is changed, and before the layout effects. It is meant for inserting styles.

**Parameters**

- `effect: Function` - The effect. It can return a cleanup function, that is called just before the next run of
  the effect, and when the component is unmounted. It can also be asynchronous.
- `deps?: Array<any>|Object` - Dependency list, or an object for shallow comparison. The effect runs again only if
  it changes. Without it the effect runs after every render, and with an empty list it runs only once.

## useMemo

hook

```ts
useMemo(factory: Function, deps?: Array<any>|Object): any
```

Keeps a computed value until the dependencies change.

**Parameters**

- `factory: Function` - Function that creates the value.
- `deps?: Array<any>|Object` - Dependency list, or an object for shallow comparison.

**Returns**

The value.

**Example**

```jsx
const sorted = useMemo(() => [...items].sort(compare), [items]);
```

## useActionState

hook

```ts
useActionState(action: Function, initialState: any): Array
```

Manages the state of a form that is submitted by an action.

**Parameters**

- `action: Function` - Receives the previous state and the `FormData` of the form, and returns the new state or a
  promise of it.
- `initialState: any` - Initial state.

**Returns**

`[state, formAction, isPending]`. `formAction` is for the `action` of a form, or the `formAction` of a button.
It can also be called with any other value, that `action` receives then.

As in React, the form is reset after its action. If something is wrong, return what was typed too, and give it to the `defaultValue` of
the field, so that it stays.

**Example**

```jsx
const [message, submit, isPending] = useActionState(async (previous, data) => {
  await post(data.get("name"));
  return "Saved";
}, "");
return <form action={submit}><input name="name"/><button disabled={isPending}>Save</button>{message}</form>;
```

## useReducer

hook

```ts
useReducer(reducer: Function, initialArg: any, init?: Function): Array
```

Manages a state by a function that receives the actions.

**Parameters**

- `reducer: Function` - Receives the state and an action, and returns the new state.
- `initialArg: any` - Initial state, or the argument of `init`.
- `init?: Function` - Returns the initial state.

**Returns**

`[state, dispatch]`

**Example**

```jsx
const [count, dispatch] = useReducer((n, action) => action === "add" ? n + 1 : 0, 0);
return <button onClick={() => dispatch("add")}>{count}</button>;
```

## useDeferredValue

hook

```ts
useDeferredValue(value: any, initialValue?: any): any
```

Returns a value that follows the given one with a delay of one more render. So the quick parts of the page are drawn
before the slow ones that depend on the deferred value.

**Parameters**

- `value: any` - Value to defer.
- `initialValue?: any` - What is returned in the first render. By default it is the value itself.

**Returns**

Deferred value.

## useImperativeHandle

hook

```ts
useImperativeHandle(ref: Ref<any>, factory: function(): any, deps?: Array<any>): void
```

Customizes the value that is exposed to the parent when it gives a `ref` to a component. The value is given to the `ref` after the component is drawn and before the effects run,
and it is replaced by `null` when the component is unmounted.

**Parameters**

- `ref: Ref<any>` - The ref that was received in the props of your component. It can be an object, a function, or `null`.
- `factory: function(): any` - Function that returns the value to expose to the parent. Commonly an object with methods.
- `deps?: Array<any>` - Dependency list that controls when the exposed value is recalculated.

**Example**

```jsx
const Field = ({ ref }) => {
  const input = useRef(null);
  useImperativeHandle(ref, () => ({ clear() { input.current.value = ""; } }), []);
  return <input ref={input}/>;
};
```

## useDebugValue

hook

```ts
useDebugValue(val: any, formatter?: Function): void
```

Logs a value to the console if `Lilact.debug` is on. It can be overridden to be shown somewhere else.

**Parameters**

- `val: any` - The value.
- `formatter?: Function` - Creates a representation of the value. Default: `(x)=>x`.

## useOptimistic

hook

```ts
useOptimistic(state: any, update?: Function): Array
```

Shows a value before it is certain, like while it is being saved. It should be set in a transition, or in the `action` of a
form. When that ends, the given state is shown again.

**Parameters**

- `state: any` - What is shown when nothing is waiting.
- `update?: Function` - Receives the current state and the value that is set, and returns what is shown. By default
  it is the value itself, or what it returns if it is a function. Default: `(state, value)=>typeof(value)==='function'? value(state) : value`.

**Returns**

`[state, setOptimistic]`

**Example**

```jsx
const [shown, add] = useOptimistic(messages, (list, text) => [...list, text]);

<form action={async data => { add(data.get("text")); await send(data.get("text")); }}><input name="text"/></form>
```

## useFormStatus

hook

```ts
useFormStatus(): Object
```

Tells whether the form that contains the component is being submitted. The `action` of the form should be an async function,
or the one that `useActionState` gives.

**Returns**

`{ pending, data, method, action }`. `data` is the `FormData` while it is pending, and `null` otherwise.

**Example**

```jsx
const Send = () => <button disabled={useFormStatus().pending}>Send</button>;

<form action={save}><input name="text"/><Send/></form>
```

## useEffectEvent

hook

```ts
useEffectEvent(callback: Function): Function
```

Makes a function for the effects, that always sees the latest props and states, but isn't one of their dependencies.

**Parameters**

- `callback: Function` - It is called with what is given to the returned function.

**Returns**

It is always the same function. Only call it in the effects.

**Example**

```jsx
const onMessage = useEffectEvent(text => show(text, theme));
useEffect(() => connect(room, onMessage), [room]); // it doesn't connect again when the theme changes
```

## createContext

function

```ts
createContext(defaultValue?: any): Object
```

Creates a context object for sharing a value through the component tree.

**Parameters**

- `defaultValue?: any` - The value when there is no `Provider` above the component. It isn't for a `Provider` without a `value`.

**Returns**

A context object. Its `Provider` component receives the `value`. Its `Consumer` component receives a
function as its child, that is called with the current value. It is for the class components, and the others can use
[`useContext`](../api/hooks.html.md#useContext).

**Examples**

```jsx
const Theme = createContext("light");

const Label = () => <b className={useContext(Theme)}>text</b>;

const App = () => <Theme.Provider value="dark"><Label/></Theme.Provider>;
```

```jsx
<Theme.Consumer>{theme => <b className={theme}>text</b>}</Theme.Consumer>
```

## use

function

```ts
use(resource: Promise|Object): any
```

Reads a promise or a context. Unlike the hooks, it can also be called in conditions and loops.

While the promise is pending, the component waits, and the nearest `Suspense` above it shows its fallback. If the promise
is rejected, the error is given to the nearest error boundary. The promise should be the same in the next renders, so
create it outside of the component, or keep it by `useState` or `useMemo` in a component above the `Suspense`.

**Parameters**

- `resource: Promise|Object` - A promise, or a context that is created by `createContext`.

**Returns**

The result of the promise, or the value of the context.

**Example**

```jsx
const User = ({ request }) => <b>{use(request).name}</b>;

const request = fetch("/user").then(x => x.json());

<Suspense fallback="Loading..."><User request={request}/></Suspense>
```

## startTransition

function

```ts
startTransition(transition: Function): void
```

Calls the function. It exists for compatibility with React, as the updates have no priorities in Lilact. Use
[`useTransition`](../api/hooks.html.md#useTransition) to know if an asynchronous function is pending.

**Parameters**

- `transition: Function` - The function to call.
