# errors

Showing the errors, with the place in the source where they happened. In the debug mode, the ones that nobody catches are shown in a dialog.

## asError

function

```ts
asError(value: any): Error
```

Gives an `Error` for anything that is thrown. An `Error` is returned as it is, and an object with an `error` member
gives that member.

**Parameters**

- `value: any` - What is thrown.

## traceError

function

```ts
traceError(value: any, runPath?: string, elementLocation?: Array): object
```

Finds the source of an error, in the original JSX code.

The description has these members:
- `name`, `message` and `stack` of the error
- `fileName`, `lineNumber` and `columnNumber`, or `null` if they are not known. They are counted from zero.
- `lilact_source`, that is the `path` and the `code` of the file
- `componentStack` and `componentStackLog`, if it has happened in a component
- `_error`, the error itself

[`run`](../api/run.html.md#run) throws this description too, and the last one is in `Lilact.error`.

**Parameters**

- `value: any` - What is thrown.
- `runPath?: string` - The path to be reported if nothing else is known.
- `elementLocation?: Array` - The [path, line, column] of the JSX
  element that was being processed. It is used when the error doesn't come from
  the evaluated code itself.

**Returns**

The description of the error. Lines and columns are counted
from zero.

## globalErrorHandler

function

```ts
globalErrorHandler(eventOrError: any): object
```

Shows an error in a dialog, with its file, line, source and component stack. If `Lilact.debug` is on, it is
called for all the errors and rejections that are not caught. Call it yourself for the errors that you have caught.

**Parameters**

- `eventOrError: any` - The event of `error` or `unhandledrejection`, or what is thrown.

**Returns**

The description of the error. See [`traceError`](../api/errors.html.md#traceError).

**Example**

```jsx
try { Lilact.run(code, "main.jsx"); } catch (error) { Lilact.globalErrorHandler(error); }
```

## error

constant

The description of the last error. See [`traceError`](../api/errors.html.md#traceError). It is available as `Lilact.error`.
