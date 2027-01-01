# accessories

Components that are ready to be used: waiting for something, catching errors, dragging, and panes that can be resized.

```jsx live
import { SplitPane } from "lilact";

export default () => (
  <div style={{ height: 120, border: "1px solid #8886" }}>
    <SplitPane>
      <p style={{ padding: 12 }}>Drag the line.</p>
      <p style={{ padding: 12 }}>The panes follow it.</p>
    </SplitPane>
  </div>
);
```

## Spinner

component

A CSS-only loading spinner component.

**Props**

- `size?: number` - Spinner size in pixels (spinner element width/height). Default: `48`.
- `className` - Optional class applied to the outer container.
- `style` - Optional inline styles applied to the outer container.
- `color?: string` - Color used for the animated segment (defaults to `currentColor`).
- `strokeWidth?: number` - Ring/border thickness in pixels. Default: `3`.
- `aria-label?: string` - What the screen readers say. Default: `"Loading"`.

## ErrorBoundary

component

ErrorBoundary component that catches errors in its child component tree and renders a fallback UI.
It catches what is thrown while its children are rendered, and in their effects. The errors of the event handlers and
timers are not caught, as in React. Nothing of the crashed children remains in the page.

**Props**

- `children: any` - The component subtree to render and monitor for runtime errors.
- `Fallback?: any` - The component that is drawn when an error is caught. Receives two props:
   - `error` (the exception)
   - `reset` (function to clear the error)
- `fallback?: any` - An element that is drawn then, if it doesn't need these. Without any of the two, the error is left to the
  boundary above this one.
- `resetKeys?: Array<any>` - When one of them changes after an error, the children are tried again.
- `onError: Function` - Callback invoked on error with arguments `(error, info)`. `info` has the
  `componentStackLog`.

**Examples**

```jsx
const Failed = ({ error, reset }) => <p>{error.message} <button onClick={reset}>Try again</button></p>;

<ErrorBoundary Fallback={Failed}><Page/></ErrorBoundary>
```

```jsx
<ErrorBoundary fallback={<p>This page has a problem.</p>} resetKeys={[address]}><Page address={address}/></ErrorBoundary>
```

### ErrorBoundary.reset

```ts
reset()
```

## Suspense

component

Suspense - boundary for asynchronous loading.
Shows a fallback UI while descendant thrown promises are pending, and renders real content once resolved.

**Props**

- `fallback: any` - Element shown while descendants are loading.
- `children: any` - Suspended children.
- `minDelay?: number` - The milliseconds before the fallback is shown, to prevent flickers. Default: `200`.
- `minShowTime?: number` - The least time that the fallback is shown, to prevent flickers. Default: `300`.

**Example**

```jsx
const Page = lazy(() => import("./page.jsx"));

<Suspense fallback={<Spinner/>}><Page/></Suspense>
```

## DragHandle

component

DragHandle - helper component to wire up drag interactions.

This component does not implement dragging/movement itself. Instead, it
listens for drag gesture events and delegates them to the provided callbacks.

**Props**

- `onDelta?: (x: number, y: number, data: any) => void` - Called when the drag position changes.
- `onStart?: (data: any) => void` - Called when the drag begins.
- `onEnd?: (event: ("up"|"cancel"), data: any) => void` - Called when the drag ends or is cancelled.
- `data?: any` - Arbitrary user data passed through callbacks.
- `style?: object` - Optional style applied to the wrapper element.
- `className?: string` - Optional CSS class applied to the wrapper element.
  A `.dragging` class will be also applied when dragging.
- `children?: Component` - Content rendered inside the handle.

## SplitPane

component

A split-pane container with a draggable splitter, supporting both horizontal and vertical layouts.

The pane can be either:
- **Controlled** via the `position` prop (number between `min` and `max`), or
- **Uncontrolled** via `defaultPosition` (used as the initial position).

Layout behavior:
- `mode="horizontal"`: the `position` controls the width of the **left** pane.
- `mode="vertical"`: the `position` controls the height of the **top** pane.

Ref API:
- Exposes imperative methods on `ref.current`:
  - `getMode()` to get the current mode
  - `setMode(mode)` to switch between `"horizontal"` and `"vertical"`
  - `getPosition()` to get the current splitter position
  - `setPosition(position)` to update the splitter position

Events:
- Calls `onSizeChange(position)` whenever the pane size/position changes (e.g., via dragging).

Rendering:
- Renders `children` into two separate containers (no portals).

**Props**

- `mode?: string` - Split direction: `"horizontal"` or `"vertical"`. Defaults to `"horizontal"`.
- `position` - Controlled splitter position. Normalized value within `[min, max]`.
  If provided, the component uses this value instead of internal state.
- `defaultPosition?: number` - Initial splitter position for uncontrolled usage. Defaults to `0.5`.
- `min?: number` - Minimum allowed position. Defaults to `0.1`.
   		  Can also be a function that will be called with (containerWidth|containerHeight,splitterSize) as arguments
- `max?: number` - Maximum allowed position. Defaults to `0.9`.
   		  Can also be a function that will be called with (containerWidth|containerHeight,splitterSize) as arguments
- `splitterSize?: number` - Thickness of the draggable splitter in pixels. Defaults to `8`.
- `resizePolicy?: string` - The behavior on container resize. Its value can be `proportional`, `fixFirst` or `fixSecond`.
  		  Default is `proportional`.
- `onSizeChange` - Callback invoked when the position changes. Receives the new normalized position.
- `style` - Optional root container styles.
- `className` - Optional root container CSS class.
- `firstPaneStyle` - Optional styles applied to the left pane (or top pane in vertical mode).
- `secondPaneStyle` - Optional styles applied to the right pane (or bottom pane in vertical mode).
- `splitterStyle` - Optional styles applied to the splitter element.
- `splitterChild` - Child to be rendered into the splitter itself.
- `children` - Children to be rendered into the two pane containers.

**Example**

```tsx
const ref = useRef<SplitPaneHandle>(null);

<SplitPane
  ref={ref}
  mode="horizontal"
  defaultPosition={0.5}
  min={0.1}
  max={0.9}
  onSizeChange={(pos) => console.log(pos)}
>
  <div /> <div />
</SplitPane>
```
