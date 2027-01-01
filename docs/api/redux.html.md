# redux

The bindings of Redux. Redux itself is in `Lilact.redux`.

```jsx live
import { Provider, redux, useDispatch, useSelector } from "lilact";

const store = redux.legacy_createStore((count = 0, { type }) => type === "add" ? count + 1 : count);

function Counter() {
  const count = useSelector(x => x);
  const dispatch = useDispatch();
  return <button onClick={() => dispatch({ type: "add" })}>The store has {count}</button>;
}

export default () => <Provider store={store}><Counter/></Provider>;
```

## Provider

component

Provider component that supplies the store instance to the component tree.

**Props**

- `store` - Store instance to make available to descendants.
- `children` - Components that can access the store via hooks.

## useStore

hook

```ts
useStore()
```

Hook that returns the current store instance from the nearest Provider.

**Returns**

The store object from the Provider context.

## useDispatch

hook

```ts
useDispatch()
```

Hook that returns the store's dispatch function from the nearest Provider.

**Returns**

The dispatch function used to send actions to the store.

## useSelector

hook

```ts
useSelector(selector, equalityFn?: function)
```

Hook that returns selected data from the store using a selector.

**Parameters**

- `selector` - Function that derives a value from the store state.
- `equalityFn?: function` - Determines when the selected value should update. Default: `(a, b) => a === b`.

**Returns**

The selected slice of state.

## connect

function

```ts
connect(mapStateToProps?: Function, mapDispatchToProps?: Function|Object)
```

Higher-order component that connects a component to store state and dispatch.

**Parameters**

- `mapStateToProps?: Function` - Maps store state to the wrapped component's props.
- `mapDispatchToProps?: Function|Object` - Maps dispatch (or action creators) to the wrapped component's props.

**Returns**

A connected component that receives store-derived props.

## combineReducers

function

```ts
combineReducers(reducers: object): function
```

Creates a root reducer by mapping keys to slice reducers.

Each slice reducer is called with:
  - the previous slice state at `state[key]` (or `undefined` initially)
  - the dispatched action

The returned reducer builds the next state object using all reducer keys.
If none of the slice reducers produce a change (reference equality),
the previous `state` object is returned to avoid unnecessary updates.

**Parameters**

- `reducers: object` - An object whose values are reducers.

**Returns**

A root reducer function compatible with your createStore.
