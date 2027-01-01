# timers

Timer helpers for a promise-friendly timer framework.

These functions preserve the usual call signatures of the native
`setTimeout`, `setInterval`, `clearTimeout`, and `clearInterval` APIs
while adding timer tracking and lifecycle management.

Managed timers can be paused, resumed, reset, or released. Promise-based
helpers are also provided through `timeoutPromise` and
`animationFramePromise`.

## resetTimers

function

```ts
resetTimers(): void
```

Resets all managed timers and removes them from the framework.

Existing native timers are canceled, and all managed timer registrations are
discarded.

## pauseTimers

function

```ts
pauseTimers(): void
```

Pauses all currently managed timers.

Timers created while the framework is paused are also held until
`resumeTimers()` is called.

Calling this function more than once while already paused has no effect.

## resumeTimers

function

```ts
resumeTimers(): void
```

Resumes managed timers that were paused with `pauseTimers()`.

Each pending timer is shifted forward by the amount of time spent paused,
preserving the remaining delay it had when the pause began.

## setTimeout

function

```ts
setTimeout(callback: Function, delay?: number, ...args: ...any): number
```

Creates a managed timeout timer.

The signature matches the native `setTimeout` API. Additional arguments are
passed to the callback when it executes.

**Parameters**

- `callback: Function` - Function to execute after the delay.
- `delay?: number` - Delay in milliseconds. Default: `0`.
- `...args: ...any` - Arguments passed to `callback`.

**Returns**

Managed timeout ID.

## setInterval

function

```ts
setInterval(callback: Function, interval?: number, ...args: ...any): number
```

Creates a managed interval timer.

The signature matches the native `setInterval` API. Additional arguments are
passed to the callback on every execution.

**Parameters**

- `callback: Function` - Function to execute repeatedly.
- `interval?: number` - Interval in milliseconds. Default: `0`.
- `...args: ...any` - Arguments passed to `callback`.

**Returns**

Managed interval ID.

## clearTimeout

function

```ts
clearTimeout(id: number): void
```

Clears a managed timeout.

If `id` does not belong to a managed timer, it is passed to the original
native `clearTimeout` function.

**Parameters**

- `id: number` - Timeout ID returned by `setTimeout`.

## clearInterval

function

```ts
clearInterval(id: number): void
```

Clears a managed interval.

If `id` does not belong to a managed timer, it is passed to the original
native `clearInterval` function.

**Parameters**

- `id: number` - Interval ID returned by `setInterval`.

## grabTimers

function

```ts
grabTimers(): void
```

Captures global timer functions through this framework.

After calling this function, global calls to `setTimeout`, `setInterval`,
`clearTimeout`, and `clearInterval` use the managed implementations.

## releaseTimers

function

```ts
releaseTimers(): void
```

Releases global timer functions from this framework.

After calling this function, global timer calls use the original native
timer implementations.

## timeoutPromise

function

```ts
timeoutPromise(duration?: number, timerSource?: Object): Promise
```

Creates a Promise that resolves after a managed timeout.

The returned Promise has two additional methods:

- `proceed()` clears the timer and resolves the Promise.
- `cancel()` clears the timer and rejects the Promise.

**Parameters**

- `duration?: number` - Delay in milliseconds. Default: `0`.
- `timerSource?: Object` - Object providing timer functions. Default: `Lilact`.

**Returns**

Promise that resolves after the timeout.

## animationFramePromise

function

```ts
animationFramePromise(): Promise
```

Creates a Promise that resolves on the next animation frame.

**Returns**

Promise resolved when the next animation frame runs.
