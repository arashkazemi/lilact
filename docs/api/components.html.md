# components

Making elements and roots, drawing them, and the classes of the components.

Most of the time only [`createRoot`](../api/components.html.md#createRoot) is needed here, as the elements are written in JSX:

```jsx live
import { Component } from "lilact";

export default class Counter extends Component {
  state = { count: 0 };

  render() {
    const { count } = this.state;
    return <button onClick={() => this.setState({ count: count + 1 })}>Pressed {count} times</button>;
  }
}
```

## PureComponent

component

A `Component` that renders only if its props, its children, or its state are changed. They are compared shallowly, like
[`memo`](../api/components.html.md#memo). `forceUpdate` always renders it.

**Example**

```jsx
class Row extends PureComponent {
  render() { return <li>{this.props.item.name}</li>; }
}
```

## HTMLComponent

component

Lightweight React-like component that creates and manages a single HTML element.
It renders an HTML element of the given tag/type (`entity`) and applies the provided `props`.

**Example**

```jsx
<div {...props}>...</div>
or
const el = new HTMLComponent('div', { className: 'box' });
```

## flushSync

function

```ts
flushSync(callback: Function): any
```

Calls a function, and draws the updates that it requests before returning. Use it when the changed page is needed
immediately, like to scroll to a new element.

**Parameters**

- `callback: Function` - Sets the states.

**Returns**

What the function returns.

**Example**

```jsx
flushSync(() => setItems([...items, item]));
list.current.lastChild.scrollIntoView();
```

## act

function

```ts
act(callback: Function): Promise
```

Calls a function, draws its updates, and runs their effects. It is for the tests, and it is what the Testing Library uses.

If the function isn't asynchronous, everything is drawn when `act` returns. What throws while it is drawn is thrown by `act`.

**Parameters**

- `callback: Function` - It can be asynchronous.

**Returns**

What the function returns.

**Example**

```jsx
act(() => button.click());
await act(async () => { await save(); });
```

## createComponent

function

```ts
createComponent(entity: string|Function, props?: Object|null, ...children: ...any): Object
```

Creates an element. This is what the JSX is transpiled to. It is also available as `createElement`.

An element without a `key` is matched in the next render by its type and its place, as in React. Give a `key` to the
elements of a list.

**Parameters**

- `entity: string|Function` - The HTML tag, or the component.
- `props?: Object|null` - Props of the element. Besides the attributes, HTML elements accept `ref`, `style` as an object,
  `className`, events like `onClick`, and `dangerouslySetInnerHTML`.
- `...children: ...any` - Strings, numbers, elements, or arrays of them. `null`, `undefined` and booleans draw nothing.
  If there is none, `props.children` is used.

**Returns**

The element.

**Example**

```jsx
createComponent("p", { className: "note" }, "Hello ", createComponent("b", {}, name));
// <p className="note">Hello <b>{name}</b></p>
```

## createRoot

function

```ts
createRoot(element: HTMLElement|string, options?: object): Object
```

Creates a root in a DOM element. What is already in the element is replaced when the root is drawn, and if it is another
root it is unmounted.

**Parameters**

- `element: HTMLElement|string` - The element, or its selector.
- `options?: object`
  - `onCaughtError?: Function` - Called with `(error, { componentStack, errorBoundary })` when an error boundary catches an error.
  - `onUncaughtError?: Function` - Called with `(error, { componentStack })` for the errors that no component catches. They are not
    shown or thrown then.

**Returns**

The root:
- `render(element)` draws an element, or updates what is drawn. The components that remain keep their state. If the render
fails, the page stays as it was.
- `unmount()` unmounts the components and leaves the DOM element empty. The root can be rendered again.

**Examples**

```jsx
const root = createRoot("#app");
root.render(<App/>);
```

```jsx
createRoot("#app", { onUncaughtError: (error, { componentStack }) => send(String(error), componentStack) }).render(<App/>);
```

## createPortal

function

```ts
createPortal(children: Component, element: Element): Component
```

Creates a portal — a way to render children into a DOM node
that exists outside the current component hierarchy.

Note: In React, events from portals propagate according to the React tree rather
than the DOM tree. For example, if you click inside a portal, and the portal is
wrapped in `<div onClick>`, that onClick handler will fire. Lilact doesn't act
this way. In Lilact, event propagation follows DOM tree, while the ownership
follow the JSX structure.

**Parameters**

- `children: Component` - The component(s) to render into the portal.
- `element: Element` - The DOM node that will receive the portal content.

**Returns**

A portal object that can be rendered.

## cloneComponent

function

```ts
cloneComponent(component: Component, propsPatch?: object, ...children: Array): Component
```

Creates a new component by cloning an existing component and applying a
partial props update.

The original component is not mutated. Existing props are copied first,
then the properties in `propsPatch` are applied over them. Passing a prop
with the value `undefined` follows the implementation's normal prop-merging
behavior.

If one or more `children` arguments are provided, they replace the cloned
component's existing children. If no children are provided, the original
children are preserved.

**Parameters**

- `component: Component` - The element to clone.
- `propsPatch?: object` - Props to apply to the cloned element. Existing props are preserved unless
  they are overridden by a property in this object. A `ref` that is `undefined` doesn't replace the one of the element.
- `...children: Array` - Optional replacement children. Multiple children are supported and are
  passed to the cloned element in the same order.

**Returns**

A new element with the patched props and, when provided, replacement
children.

**Examples**

```jsx
const button = (
  <Button variant="secondary" disabled={false}>
    Save
  </Button>
);

const clonedButton = cloneComponent(
  button,
  { disabled: true, 'aria-label': 'Save changes' },
  'Save changes'
);
```

```jsx
const panel = <Panel className="compact">Old content</Panel>;

// Existing children are replaced when children are provided.
const updatedPanel = cloneComponent(
  panel,
  { className: 'expanded' },
  <Heading>New content</Heading>
);
```

## cloneElement

function

```ts
cloneElement(component: Component, propsPatch?: object, ...children: Array): Component
```

The same as [`cloneComponent`](../api/components.html.md#cloneComponent), for compatibility with React.

**Parameters**

- `component: Component` - The element to clone.
- `propsPatch?: object` - Props to apply to the cloned element. Existing props are preserved unless
  they are overridden by a property in this object. A `ref` that is `undefined` doesn't replace the one of the element.
- `...children: Array` - Optional replacement children. Multiple children are supported and are
  passed to the cloned element in the same order.

**Returns**

A new element with the patched props and, when provided, replacement
children.

## render

function

```ts
render(component: Object, element: HTMLElement|string): RootComponent
```

Draws an element in a DOM element. It creates a new root every time. Use [`createRoot`](../api/components.html.md#createRoot) to update what is drawn, or to
unmount it.

**Parameters**

- `component: Object` - The element to draw.
- `element: HTMLElement|string` - The DOM element, or its selector.

**Example**

```jsx
render(<App/>, document.getElementById("app"));
```

## pauseUpdates

function

```ts
pauseUpdates(target: Component|HTMLElement|Object): Function
```

Pauses the updates of a component and all of its descendants, while the rest of the page goes on. The paused part stays
in the page as it is. The changes of its state, props, contexts and code are kept, and are drawn together when it is
resumed. If its parent removes it, it is removed.

Only the drawing is paused. The events, the timers and the effects that are already there still work, so it is resumed
with its latest state. Use `pauseTimers` to pause the timers too.

**Parameters**

- `target: Component|HTMLElement|Object` - What is paused: a component, an element with what is in it, the element
  of a root, or a ref to one of them. `getComponentUnderPointer` can be used to choose it in the page.

**Returns**

Resumes it.

**Example**

```jsx
const resume = pauseUpdates(document.querySelector("#preview"));
// later
resume();
```

## resumeUpdates

function

```ts
resumeUpdates(target: Component|HTMLElement|Object)
```

Resumes what is paused by [`pauseUpdates`](../api/components.html.md#pauseUpdates), and draws what is changed in the meantime. A descendant that is paused
separately remains paused.

**Parameters**

- `target: Component|HTMLElement|Object` - The same as the target of `pauseUpdates`.

**Example**

```jsx
resumeUpdates(document.querySelector("#preview"));
```

## memo

function

```ts
memo(component: Function, isEqual?: Function): Object
```

Makes a component that renders only if its props, its children, or its state are changed. The props are compared
shallowly.

**Parameters**

- `component: Function` - The component.
- `isEqual?: Function` - Compares the previous and the next props instead, and returns `true` to skip the render.

**Returns**

The memoized component.

**Example**

```jsx
const Row = memo(({ item }) => <li>{item.name}</li>);
```

## createElement

function

```ts
createElement(entity: string|Function, props?: Object|null, ...children: ...any): Object
```

The same as [`createComponent`](../api/components.html.md#createComponent), for compatibility with React.

**Parameters**

- `entity: string|Function` - The HTML tag, or the component.
- `props?: Object|null` - Props of the element. Besides the attributes, HTML elements accept `ref`, `style` as an object,
  `className`, events like `onClick`, and `dangerouslySetInnerHTML`.
- `...children: ...any` - Strings, numbers, elements, or arrays of them. `null`, `undefined` and booleans draw nothing.
  If there is none, `props.children` is used.

**Returns**

The element.

## Component

class

```ts
new Component(props: object)
```

Base class that mimics `React.Component` (stateful component with lifecycle hooks).
Extend this class to implement `render()` and (optionally) override lifecycle methods.

These user functions and members are supported:

	static defaultProps
	static propTypes - checked if `Lilact.debug` is on
	static contextTypes

	static getDerivedStateFromProps (props, state) - returns the changes of the state, or null. It is called before every render.
	shouldComponentUpdate (nextProps, nextState, nextContext) - return false to skip the render. The new props and state are
		set in any case. It is not called for the first render, and after forceUpdate.
	render () - returns what is drawn
	getSnapshotBeforeUpdate (prevProps, prevState) - it is called before the page is changed. The result is passed to componentDidUpdate.
	componentDidMount ()
	componentDidUpdate (prevProps, prevState, snapshot)
	componentWillUnmount ()

	static getDerivedStateFromError (error) - returns the changes of the state, to show something else in place of the
		children. It leaves the error to the components above it if it throws it again.
	componentDidCatch (error, { componentStack, componentStackLog }) - it is called after that, for example to report the error.

	A component that has one of these two is an error boundary. It catches the errors that happen while its children are
	rendered, and in their effects.

	getChildContext () - the legacy context
	componentWillReceiveProps (nextProps)
	componentWillUpdate (nextProps, nextState)

**Parameters**

- `props: object` - What the component is given. It is only needed with an own constructor, for `super(props)`.

**Example**

```jsx
class Counter extends Component {
  state = { count: 0 };

  render() {
    return <button onClick={() => this.setState(s => ({ count: s.count + 1 }))}>{this.state.count}</button>;
  }
}
```

### Component.state

```ts
state: object
```

Component state used to drive rendering.
Update it with `setState()` to trigger a re-render.

### Component.context

```ts
context: any
```

Component context.

### Component.type

```ts
type: string|Function
```

What the component is made of: the HTML tag, the function, or the class.

### Component.props

```ts
props: any
```

Props passed into the component instance.
Use it as read-only input when rendering.

### Component.key

```ts
key: string|number
```

A unique identifier for the component instance.
The key is immutable and can only be set when the component is declared.

### Component.displayName

```ts
displayName: string
```

The displayed name for the component. It is overridable.
It can also be set for function components.

### Component.forceUpdate

```ts
forceUpdate(callback?: Function): void
```

Renders the component again, even if its state and props are not changed. `shouldComponentUpdate` is not asked.

**Parameters**

- `callback?: Function` - It is called after the update.

### Component.setState

```ts
setState(next_state: object|Function, callback?: Function): void
```

Changes the state and schedules a render. It can be called several times before the render.

**Parameters**

- `next_state: object|Function` - The members of the state that are changed, or a function that receives the latest
  state and the props, and returns them.
- `callback?: Function` - It is called after the update.

## RootComponent

class

```ts
new RootComponent(element: HTMLElement|string, props: Object)
```

Root-level component that receives a pre-existing root HTML element and builds/receives its children using `props`.
It uses `props.children` (and related conventions) as the primary input for what to render inside the root.

**Parameters**

- `element: HTMLElement|string` - Root HTML element (or a selector string resolved via `document.querySelector`).
- `props: Object` - Root props used to configure how children are provided and attached (typically includes `props.children`).

**Example**

```jsx
// Accept an element reference
const root = document.getElementById('app')
const app = new RootComponent(root, { children: [...] })

// Or accept a selector string
const app2 = new RootComponent('#app', { children: [...] })
```

### RootComponent.displayName

```ts
displayName: string = "Root"
```
