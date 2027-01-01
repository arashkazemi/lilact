# types

Checking the types of the TypeScript files that are loaded in the page, while the debug mode is on.

## checkTypes

function

```ts
checkTypes(path?: string): Array<{name: string, message: string, fileName: string, lineNumber: number, columnNumber: number}>
```

Checks the types of the TypeScript modules that are loaded. If `Lilact.debug` is on, it is done after they run, and the
errors are given to `Lilact.typeErrorHandler`. The README has the list of what is checked.

**Parameters**

- `path?: string` - The path of a module. If it isn't given, all of them are checked.

**Returns**

The errors.
The lines and columns are counted from zero.

**Example**

```jsx
Lilact.run(`const size: number = "large";`, "a.ts");
Lilact.checkTypes("a.ts"); // [{ message: "Type '\"large\"' is not assignable to type 'number'.", lineNumber: 0, ... }]
```

## typeErrorHandler

function

```ts
typeErrorHandler(errors: Array)
```

Shows the type errors in the console and in a dialog. It is called when they change, also with an empty list when they
are fixed. It can be replaced to show them in another way. The page works in any case, as the types are not used when the
code runs.

**Parameters**

- `errors: Array` - What `checkTypes` returns.

**Example**

```jsx
Lilact.typeErrorHandler = errors => { list.textContent = errors.map(x => x.message).join("\n"); };
```
