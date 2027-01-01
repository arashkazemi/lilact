# router

A small router, with the main parts of React Router. The addresses are after the `#`, so the server needs nothing for them.

```jsx live
import { HashRouter, NavLink, Route, Routes, useParams } from "lilact";

const Page = () => <h2>This is {useParams().name}</h2>;

export default () => (
  <HashRouter>
    <NavLink to="/one">One</NavLink> <NavLink to="/two">Two</NavLink>
    <Routes>
      <Route path="/" element={<h2>Choose one of them</h2>}/>
      <Route path="/:name" element={<Page/>}/>
    </Routes>
  </HashRouter>
);
```

## HashRouter

component

Hash-based router component that syncs navigation state with the URL hash (#...).

**Props**

- `children` - Route definitions and/or components to render under this router.
- `basename?: string` - Optional base path prefix applied to all route paths.

## Navigate

component

Goes to another location as soon as it is drawn, for example if the user has to log in first.

**Props**

- `to` - The location, as in [`Link`](../api/router.html.md#Link).
- `replace?` - If true, it replaces the current history entry. Then the back button doesn't return to the page that
  goes away at once. Default: `false`.
- `state?` - Optional state to associate with the navigation.

**Example**

```jsx
<Route path="/account" element={user ? <Account/> : <Navigate to="/login" replace/>}/>
```

## Link

component

Generic Link component that renders an anchor (<a>) and forwards common navigation/link attributes.

**Props**

- `to` - Target location (route or URL) the link points to. If it doesn't start with `/`, it is relative to the route
  that the link is in, and `..` is the parent of that route.
- `replace?: boolean` - If true, uses history replacement semantics instead of pushing a new entry. Default: `false`.
- `state?` - Optional state to associate with the navigation action.
- `onClick?` - Click handler invoked when the link is activated.
- `target?` - Specifies where to open the linked document (e.g., "_blank").
- `download?` - Sets the download behavior for the link (download attribute).
- `className?` - CSS class name(s) for styling the underlying element.
- `style?` - Inline style object applied to the underlying element.
- `children?` - Content rendered inside the link (link label, icons, etc.).

  The other props are given to the `<a>` element.

## NavLink

component

A [`Link`](../api/router.html.md#Link) that knows whether it points to the current location. The active one has the `active` class and
`aria-current="page"`.

**Props**

- `to` - Target location (route) to navigate to.
- `replace?: boolean` - If true, replaces the current history entry instead of pushing a new one. Default: `false`.
- `state?` - Optional navigation state passed along with the route transition.
- `onClick?` - Click handler invoked when the link is activated.
- `target?` - Sets the link target attribute (e.g., "_blank").
- `download?` - Enables download behavior for the link (sets the download attribute).
- `end?: boolean` - If true, it is active only if the whole path matches, not the beginning of it. Default: `false`.
- `className?` - CSS class name(s), or a function that receives `{ isActive }` and returns them.
- `activeClassName?: string` - The class that is added when it is active.
- `style?` - Inline styles, or a function that receives `{ isActive }` and returns them.
- `activeStyle?` - The styles that are added when it is active.
- `children?` - Content rendered inside the link, or a function that receives `{ isActive }`.

  The other props are given to the `<a>` element.

## Route

component

Route configuration component that maps a URL path to a rendered element.

**Props**

- `path` - The path that this route should match (e.g., "/users/:id"). In another route, it continues the path of that one,
  if it doesn't start with `/`. A route that has other ones and no path only adds its element around them.
- `index?` - If true, it matches the path of the route that it is in, and doesn't need a `path`. Default: `false`.
- `element?` - The React element to render when the route matches. If there are other routes in this one, it should have an
  [`Outlet`](../api/router.html.md#Outlet). Without an element, only the inner route is drawn.
- `children?` - The routes that are in this one.

## Routes

component

Route container component that groups multiple <Route> definitions.

**Props**

- `children` - One or more route elements. The one that matches the current location is drawn. If there are several, it is the
  most exact one, like `/users/new` and not `/users/:id`. A path can have parameters like `/users/:id`, and end with `*`. If it is in
  the element of a route that ends with `*`, its paths continue from there.

**Example**

```jsx
<HashRouter>
  <NavLink to="/" end>Home</NavLink>
  <Routes>
    <Route path="/" element={<Home/>}/>
    <Route path="*" element={<NotFound/>}/>
  </Routes>
</HashRouter>
```

## useLocation

hook

```ts
useLocation()
```

Hook that returns the current location object (path, search, hash, and navigation state).

**Returns**

The current location data for the active router context.

## useNavigate

hook

```ts
useNavigate()
```

Hook that returns a function used to imperatively navigate to a new location. The function stays the same.

**Returns**

A navigate function for programmatic route changes (e.g., navigate(to, options)).

## useSearchParams

hook

```ts
useSearchParams(initial?: string|Object|URLSearchParams|Array): Array
```

Hook for reading and changing the search part of the location, like `?page=2&sort=name`.

**Parameters**

- `initial?: string|Object|URLSearchParams|Array` - What `params` has for the names that aren't in the location, until it is set.

**Returns**

`[params, setParams]`. `params` is a `URLSearchParams`. `setParams` receives all of the new ones, as a text, an object, or a
function that is called with the current ones and returns them. The second argument has the options of the navigation, like `{ replace: true }`.

**Example**

```jsx
const [params, setParams] = useSearchParams({ page: "1" });
const page = Number(params.get("page"));
return <button onClick={() => setParams({ page: page + 1 })}>Page {page}</button>;
```

## useMatch

hook

```ts
useMatch(pattern: string|Object): Object|null
```

Hook that tells whether the location matches a path, also outside of the [`Routes`](../api/router.html.md#Routes).

**Parameters**

- `pattern: string|Object` - The path, as in a [`Route`](../api/router.html.md#Route), or `{ path, end }`. If `end` is false, the location can continue after it.

**Returns**

`{ params, pathname, pathnameBase, pattern }`, or `null` if it doesn't match. `pathnameBase` is without what is matched by `*`.

**Example**

```jsx
const match = useMatch("/users/:id");
return match && <p>The user {match.params.id} is open.</p>;
```

## useParams

hook

```ts
useParams(): Object
```

Hook that returns the parameters of the matched path. The ones of the parent routes are included.

**Returns**

The parameters by their names. The part that is matched by the ending `*` is in `"*"`.

**Example**

```jsx
// <Route path="/users/:id" element={<User/>}/>
const User = () => <h1>{useParams().id}</h1>;
```

## Outlet

function

```ts
Outlet()
```

The place of the inner route, in the element of a route that has other ones in it.

**Example**

```jsx
<Routes>
  <Route path="/users" element={<main><h1>Users</h1><Outlet/></main>}>
    <Route index element={<List/>}/>
    <Route path=":id" element={<User/>}/>
  </Route>
</Routes>
```
