# misc

The components that draw nothing by themselves, like [`Fragment`](../api/misc.html.md#Fragment) and [`Activity`](../api/misc.html.md#Activity), the references, and small functions for checking
values and elements.

## StrictMode

component

Only draws its children. It exists for compatibility with React, as Lilact doesn't have the additional checks of React.

**Props**

- `children: any` - What is drawn.

## Profiler

component

Only draws its children. It exists for compatibility with React, and `onRender` isn't called, like in the production build
of React.

**Props**

- `children: any` - What is drawn.

## Activity

component

Hides its children without removing them, so their states and what is typed in their fields are kept. As in React, their effects
are cleaned up while they are hidden, and run again when they are shown.

**Props**

- `mode?: string` - `visible` or `hidden`.
- `children: any` - What is shown or hidden.
- `suspense?: object` - Only for `Suspense`, that hides its children in the same way.

**Example**

```jsx
<Activity mode={tab === "form" ? "visible" : "hidden"}><Form/></Activity>
```

## Portal

component

Draws its children in another DOM element. See also [`createPortal`](../api/components.html.md#createPortal).

**Props**

- `view: Element` - The DOM element that receives the children.
- `children: any` - What is put in it.

## isValidComponent

function

```ts
isValidComponent(value: any): boolean
```

Checks whether a value is an element that is created by JSX or `createComponent`, or a component instance.

**Parameters**

- `value: any` - Value to inspect.

## isValidElement

function

```ts
isValidElement(value: any): boolean
```

The same as [`isValidComponent`](../api/misc.html.md#isValidComponent), for compatibility with React.

**Parameters**

- `value: any` - Value to inspect.

## findDOMNode

function

```ts
findDOMNode(component)
```

Utility to find the underlying DOM node for a mounted Lilact component.

**Parameters**

- `component` - A Lilact component instance to locate its DOM node.

**Returns**

The corresponding DOM element (or null if unavailable).

## Fragment

function

```ts
Fragment(options)
```

Fragment helper/utility (same behavior as an array of children).

**Parameters**

- `options`
  - `children` - The nodes to group without adding an extra DOM element.

## createRef

function

```ts
createRef(): Object
```

Creates a ref object, that is usually kept in a class component. The function components should use
[`useRef`](../api/hooks.html.md#useRef), as this one makes a new object every time.

**Returns**

An object with `current`, that is `null` until the ref is given to an element that is drawn.

**Example**

```jsx
class Field extends Component {
  input = createRef();
  componentDidMount() { this.input.current.focus(); }
  render() { return <input ref={this.input}/>; }
}
```

## forwardRef

function

```ts
forwardRef(render: function(props: any, ref: any)): Function
```

Wraps a render function so that a parent can pass a `ref` into it. A component also receives the `ref` in its props without this, as in
React 19. So it is only needed for the code that is written for the older versions of React.

The `ref` of the parent is provided as the second argument of the render function, or `null` if there is none.
It can be given to an element, or be used with [`useImperativeHandle`](../api/hooks.html.md#useImperativeHandle).

**Parameters**

- `render: function(props: any, ref: any)` - The component render function that receives the props and the forwarded ref.

**Returns**

The component.

**Example**

```jsx
const Field = forwardRef((props, ref) => <input {...props} ref={ref}/>);

function App() {
  const field = useRef(null);
  return <Field ref={field} onFocus={() => field.current.select()}/>;
}
```

## getComponentUnderPointer

function

```ts
getComponentUnderPointer()
```

Debug tool to detect the component visible at a point on screen.

**Returns**

A promise that is resolved when the user clicks on screen and its value will be the component if any.

## isEmpty

function

```ts
isEmpty(value: any): boolean
```

Checks whether an object or an array has no enumerable members.

**Parameters**

- `value: any` - Value to check.

## shallowEqual

function

```ts
shallowEqual(source, target, ignore?: string)
```

Determines whether two values are shallowly equal.

**Parameters**

- `source` - First object to compare.
- `target` - Second object to compare.
- `ignore?: string` - A property, or an index, that isn't compared.

**Returns**

True if shallowly equal; otherwise false.

## deepEqual

function

```ts
deepEqual(source, target)
```

Determines whether two values are deeply equal.

**Parameters**

- `source` - First object to compare.
- `target` - Second object to compare.

**Returns**

True if deeply equal; otherwise false.

## isClass

function

```ts
isClass(value)
```

Checks whether a value is a js class.

**Parameters**

- `value` - Value to inspect.

**Returns**

True if the value is a js class; otherwise false.

## isAsync

function

```ts
isAsync(value)
```

Checks whether a value is an async function.

**Parameters**

- `value` - Value to inspect.

**Returns**

True if the value is an async function; otherwise false.

## isThenable

function

```ts
isThenable(value)
```

Checks whether a value is thenable (supports `.then` like a Promise).

**Parameters**

- `value` - Value to inspect.

**Returns**

True if thenable; otherwise false.

## isError

function

```ts
isError(value)
```

Checks whether a value is an error.

**Parameters**

- `value` - Value to inspect.

**Returns**

True if thenable; otherwise false.

## toBool

function

```ts
toBool(value)
```

Converts the input to a boolean value

**Parameters**

- `value` - Value to inspect.

**Returns**

boolean value

## Children

constant

Children namespace for utilities that operate on `props.children`.

- They accept `props.children`, or anything that can be drawn.
- The nested arrays are flattened, and what draws nothing is left out: `null`, `undefined` and the booleans.
- The texts and the numbers are given as they are.

### Children.toArray

```ts
toArray(children: Iterable<any>): Array<any>
```

Converts an iterable children collection into a flat array,
omitting what draws nothing.

### Children.count

```ts
count(children: Iterable<any>): number
```

Returns the number of the children that draw something (after flattening).

### Children.only

```ts
only(children: Iterable<any>): any
```

Returns the single child from a children collection (after flattening & omitting nil),
or throws if the remaining count is not exactly 1.

### Children.map

```ts
map(children: Iterable<any>, fn: (child:any, index:number)=>any): Array<any>
```

Maps over children (after flattening & omitting nil).

### Children.forEach

```ts
forEach(children: Iterable<any>, fn: (child:any, index:number)=>void)
```

Iterates over children (after flattening & omitting nil).

### Children.find

```ts
find(children: Iterable<any>, predicate: (child:any, index:number)=>boolean): any|undefined
```

Finds the first child for which predicate returns true.

### Children.pickOne

```ts
pickOne(children: Iterable<any>, predicate: (child:any, index:number)=>boolean): any
```

Finds exactly one matching child.
Throws if matched count is not exactly 1.

### Children.first

```ts
first(children: Iterable<any>): any|undefined
```

Returns the first non-nil child (after flattening), or undefined.

### Children.last

```ts
last(children: Iterable<any>): any|undefined
```

Returns the last non-nil child (after flattening), or undefined.
