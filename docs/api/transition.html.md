# transition

Animating what enters the page and what leaves it. These are the components of `react-transition-group`.

```jsx live
import { CSSTransition, useState } from "lilact";

export default function App() {
  const [is_open, setOpen] = useState(true);
  return <>
    <style>{`.fade { transition: opacity .4s, transform .4s } .fade-enter, .fade-exit-active { opacity: 0; transform: translateX(30px) } .fade-enter-active { opacity: 1; transform: none }`}</style>
    <button onClick={() => setOpen(!is_open)}>{is_open ? "Hide" : "Show"}</button>
    <CSSTransition in={is_open} timeout={400} classNames="fade" unmountOnExit><p className="fade">Here it is.</p></CSSTransition>
  </>;
}
```

## Transition

component

Transition component that manages enter/exit lifecycle and calls callbacks based on state changes.

**Props**

- `in` - Boolean/flag indicating whether the component should be entered/shown.
- `timeout?` - Duration in milliseconds, or `{ enter, exit, appear }`. If `appear` isn't
  given, it is the same as `enter`. Default: `defaultTransitionTimeout`.
- `mountOnEnter?: boolean` - If true, mount the child only when entering. Default: `false`.
- `unmountOnExit?: boolean` - If true, unmount the child after exiting. It isn't mounted before it enters either. Default: `false`.
- `appear?: boolean` - If true, run the enter transition on initial mount. Default: `false`.
- `onEnter` - Called when entering begins. The callbacks of entering receive `true` if it is the first appearance.
- `onEntering` - Called while the component is entering.
- `onEntered` - Called when entering completes.
- `onExit` - Called when exiting begins.
- `onExiting` - Called while the component is exiting.
- `onExited` - Called when exiting completes.
- `children` - Render prop receiving transition state/props.

## CSSTransition

component

CSSTransition component that extends Transition by applying CSS class names during enter/exit phases.

Lilact accepts multiple children for CSSTransition. This has the benefit
of receiving single events on multiple animated components.

**Props**

- `in` - Boolean/flag indicating whether the component should be entered/shown.
- `timeout?` - Duration in milliseconds, or `{ enter, exit, appear }`. If `appear` isn't
  given, it is the same as `enter`. Default: `defaultTransitionTimeout`.
- `classNames?: string` - What the classes begin with. For `fade`, the elements have `fade-enter fade-enter-active` while they
  enter, and `fade-enter-done` after that. In the same way, they have `fade-exit fade-exit-active` and then `fade-exit-done`. In the
  first appearance, they also have `fade-appear fade-appear-active`, and `fade-appear-done`. The animation begins from the styles of
  `fade-enter` and goes to the ones of `fade-enter-active`, that should have the `transition` too. It can also be an object with
  `enter`, `enterActive`, `enterDone`, `exit`, `exitActive`, `exitDone`, `appear`, `appearActive` and `appearDone`.
- `mountOnEnter?: boolean` - If true, mount the child only when entering. Default: `false`.
- `unmountOnExit?: boolean` - If true, unmount the child after exiting. It isn't mounted before it enters either. Default: `false`.
- `appear?: boolean` - If true, run the enter transition on initial mount. Default: `false`.
- `children` - Render prop receiving transition state/props.
- `onEnter` - Called when entering begins. The callbacks of entering receive `true` if it is the first appearance.
- `onEntering` - Called while the component is entering.
- `onEntered` - Called when entering completes.
- `onExit` - Called when exiting begins.
- `onExiting` - Called while the component is exiting.
- `onExited` - Called when exiting completes.

## SwitchTransition

component

Switches between keyed children with `CSSTransition`.
Ensures each child key gets its own `CSSTransition` instance to avoid state loss.

**Props**

- `children: Array` - The set of children to switch between. Each child should have a stable `key`
    (or your `key` will fall back to its index).
- `activeKey: *` - The key of the currently active child.
- `mode?: "out-in" | "in-out"` - Controls sequencing when `activeKey` changes:
    - `"out-in"`: outgoing transitions out first, incoming transitions in after exit completes.
    - `"in-out"`: incoming transitions in first, outgoing transitions out after the incoming finishes entering
      (relies on `onEntered`).
- `timeout?: number` - Transition timeout passed to each `CSSTransition`. Default: `Lilact.defaultTransitionTimeout`.
- `classNames?: string` - Base className(s) used by `CSSTransition` to apply enter/exit classes. Default: `"switch"`.
- `mountOnEnter?: boolean` - Whether to mount the transitioning child only when it begins entering. Default: `false`.
- `unmountOnExit?: boolean` - Whether to unmount the child after it finishes exiting. Default: `false`.
- `appear?: boolean` - Whether to run the initial transition on first mount. Default: `false`.
- `onExited?: (isAppearing: boolean) => void` - Called when the outgoing child finishes exiting.
- `onEnter?: (isAppearing: boolean) => void` - Called when a child begins entering.
- `onExiting?: (isAppearing: boolean) => void` - Called when a child begins exiting.
- `onEntered?: (isAppearing: boolean) => void` - Called when a child finishes entering. Used to implement `"in-out"` sequencing.
- `csstProps?: object` - Any additional props are forwarded to each `CSSTransition` instance.

## TransitionGroup

component

Lilact doesn't need TransitionGroup, so it is the same as a fragment.
In Lilact all the transitions and timeouts are automatically grouped.

The only missing feature here is the childFactory. I may add it in
the future, but there are simple workarounds for that.

**Props**

- `children: any` - The transitions.
