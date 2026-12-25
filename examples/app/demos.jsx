/*
	The list of the demos. Each one has:

	name   its file in the demos folder, without .jsx
	file   its file, if it isn't a .jsx file
	title  what is shown in the list
	text   what it shows, in a sentence or two
	uses   the names that are linked to the docs
	files  the other files that it imports
*/

export const groups = [
	{
		title: "Start here",
		demos: [
			{ name: "counter", title: "Counter", uses: ["useState"],
				text: "A component with a state. Click a few times, then change the code: the number stays." },
			{ name: "stopwatch", title: "Stopwatch", uses: ["useState", "useRef", "useEffect"],
				text: "An interval that is kept in a ref, and is cleared when the component is removed." },
			{ name: "reducer", title: "To-do list", uses: ["useReducer"],
				text: "All the changes of the list go through one reducer." },
		],
	},
	{
		title: "Hooks",
		demos: [
			{ name: "context", title: "Context", uses: ["createContext", "useContext"],
				text: "A theme that reaches the deep components without passing it through the ones between them." },
			{ name: "actionstate", title: "Form action", uses: ["useActionState", "Spinner"],
				text: "A form that is submitted by an asynchronous action, and shows its result." },
			{ name: "usetransition", title: "Pending state", uses: ["useTransition", "useId"],
				text: "Shows that something is being saved, until the asynchronous function ends." },
			{ name: "usedefered", title: "Deferred value", uses: ["useDeferredValue", "memo"],
				text: "The field is drawn first, and the long list follows it." },
			{ name: "forwardref", title: "Refs and handles", uses: ["forwardRef", "useImperativeHandle", "useRef"],
				text: "One component gives its element to its parent, and another one gives only what it wants to." },
			{ name: "activity", title: "Activity", uses: ["Activity"],
				text: "The tabs are hidden, not removed, so they keep what is in them." },
			{ name: "external-store", title: "External store", uses: ["useSyncExternalStore"],
				text: "Two components follow a plain object that is outside of them." },
			{ name: "use", title: "Promises", uses: ["use", "Suspense", "ErrorBoundary"],
				text: "The component waits for a promise. Suspense shows that it is loading, and the boundary shows its error." },
			{ name: "local-storage", title: "Saved state", uses: ["useLocalStorage"],
				text: "A state that is still there when the page is opened again. Press restart to see it." },
			{ name: "priorities", title: "Order of the effects", uses: ["useInsertionEffect", "useLayoutEffect", "useEffect"],
				text: "The three kinds of effects, in a parent and its child. The order is in the console." },
		],
	},
	{
		title: "Elements",
		demos: [
			{ name: "form-elements", title: "Form fields", uses: ["useState"],
				text: "Controlled and uncontrolled fields. What is typed is in the state at once." },
			{ name: "capture", title: "Capture and bubble", uses: ["useState"],
				text: "The order in which nested elements receive an event." },
			{ name: "svg", title: "SVG clock", uses: ["useEffect", "useState"],
				text: "SVG elements, with the names of the attributes in camel case." },
			{ name: "portal", title: "Portal", uses: ["createPortal"],
				text: "A message that is owned by the component, but is drawn in another place of the page." },
			{ name: "modal", title: "Dialog", uses: ["useRef", "useEffect"],
				text: "The dialog element of the browser, that is opened and closed by the state." },
		],
	},
	{
		title: "Components",
		demos: [
			{ name: "lifecycle", title: "Class component", uses: ["Component"],
				text: "The methods that a class component can have, and when they are called." },
			{ name: "memo", title: "Memo", uses: ["memo"],
				text: "The memoized child is not rendered when only its parent is changed." },
			{ name: "cloneelement", title: "Clone an element", uses: ["cloneElement", "Children"],
				text: "A component that gives more props to its children. Lilact is imported by the name of React." },
			{ name: "proptypes", title: "Prop types", uses: [],
				text: "The props are checked if the debug switch is on. The warnings are in the console." },
			{ name: "legacy-context", title: "Legacy context", uses: ["Component"],
				text: "The older context of the class components, that is merged on its way down." },
		],
	},
	{
		title: "Included parts",
		demos: [
			{ name: "router", title: "Router", uses: ["HashRouter", "NavLink", "Routes", "Route", "useParams", "useNavigate"],
				text: "Links, routes with parameters, and a page for the addresses that don't exist." },
			{ name: "redux", title: "Redux", uses: ["Provider", "useSelector", "useDispatch", "connect"],
				text: "Two components that share a store, one with hooks and the other with connect." },
			{ name: "suspense", title: "Suspense", uses: ["Suspense", "Spinner"],
				text: "Shows something else until all of the content is ready." },
			{ name: "lazy", title: "Lazy loading", uses: ["lazy", "Suspense"], files: ["stopwatch.jsx"],
				text: "The stopwatch is another file, that is loaded only when it is needed." },
			{ name: "pane", title: "Split pane", uses: ["SplitPane"],
				text: "Two panes with a splitter between them, that is also controlled by the buttons." },
			{ name: "drag", title: "Drag handle", uses: ["DragHandle"],
				text: "It follows the pointer, and leaves it to you what is moved." },
			{ name: "timers", title: "Pausable timers", uses: ["pauseTimers", "resumeTimers"],
				text: "All the timers of the page can be paused, and go on from where they were." },
			{ name: "pause", title: "Pausable updates", uses: ["pauseUpdates", "resumeUpdates"],
				text: "One part of the page is paused with everything in it, while the other one goes on. Then it catches up." },
		],
	},
	{
		title: "Styles and motion",
		demos: [
			{ name: "styles", title: "Styles", uses: [], files: ["styles.css"],
				text: "Classes and animations of Emotion, and a style sheet. Edit both of the files: the old styles are replaced." },
			{ name: "transition", title: "Transition states", uses: ["Transition"],
				text: "The states that something goes through when it enters and exits." },
			{ name: "css-transition", title: "CSS transition", uses: ["CSSTransition"],
				text: "The same states as CSS classes, on several elements together." },
			{ name: "switch-transition", title: "Switch transition", uses: ["SwitchTransition"],
				text: "One goes out, then the other one comes in." },
		],
	},
	{
		title: "TypeScript",
		demos: [
			{ name: "typescript", title: "TypeScript", file: "typescript.tsx", files: ["library.ts"], uses: ["useReducer", "checkTypes"],
				text: "The types are removed when the code runs, without any build step. The two files share them." },
			{ name: "type-errors", title: "Type errors", file: "type-errors.tsx", uses: ["checkTypes", "typeErrorHandler"],
				text: "The page works, but the common mistakes are found. Fix them, or make new ones." },
		],
	},
	{
		title: "Errors",
		demos: [
			{ name: "error-boundary", title: "Error boundary", uses: ["ErrorBoundary"],
				text: "Catches what is thrown while its children are rendered, and in their effects." },
			{ name: "error-callback", title: "In a handler", uses: ["globalErrorHandler"],
				text: "The errors of handlers, timers and promises are reported on their own line." },
			{ name: "error-component-stack", title: "While rendering", uses: ["traceError"],
				text: "Without a boundary, the last good page remains and the component stack is reported." },
			{ name: "error-init", title: "Undefined component", uses: [],
				text: "It fails in the first render. Remove the wrong line to fix it." },
			{ name: "error-parser", title: "Unclosed tag", uses: ["run"],
				text: "The transpiler tells which tag is not closed. Close it to fix the page." },
			{ name: "error-nested-1", title: "Import: unclosed tag", uses: ["require"], files: ["error-parser.jsx"],
				text: "The mistake is in the imported file, and it is reported there." },
			{ name: "error-nested-2", title: "Import: first render", uses: ["require"], files: ["error-init.jsx"],
				text: "The component of another file fails in its first render." },
			{ name: "error-nested-3", title: "Import: while rendering", uses: ["require"], files: ["error-component-stack.jsx"],
				text: "The component stack goes through both of the files." },
			{ name: "error-nested-4", title: "Import: in a handler", uses: ["require"], files: ["error-callback.jsx"],
				text: "The handlers belong to the imported file." },
			{ name: "error-nested-5", title: "Import: syntax error", uses: ["require"], files: ["error-syntax.jsx"],
				text: "This one is found by the browser, not by the transpiler. It is still reported on its line." },
		],
	},
];

const demos = groups.flatMap(group => group.demos);

export const findDemo = name => demos.find(demo => demo.name === name) ?? demos[0];


// Links to the docs

const DOCS = "https://arashkazemi.github.io/lilact";

const modules = {
	accessories: ["DragHandle", "Spinner", "SplitPane", "ErrorBoundary", "Suspense"],
	components: ["Component", "cloneElement", "createPortal", "memo", "pauseUpdates", "resumeUpdates"],
	errors: ["globalErrorHandler", "traceError"],
	misc: ["Children", "forwardRef"],
	redux: ["Provider", "connect", "useDispatch", "useSelector"],
	router: ["HashRouter", "NavLink", "Route", "Routes", "useNavigate", "useParams"],
	run: ["lazy", "require", "run"],
	timers: ["pauseTimers", "resumeTimers"],
	types: ["checkTypes", "typeErrorHandler"],
	transition: ["CSSTransition", "SwitchTransition", "Transition"],
};

const folders = {
	classes: ["Component", "ErrorBoundary", "Suspense"],
	variables: ["Children", "SplitPane", "cloneElement"],
};

const keyOf = (map, name, other) => Object.keys(map).find(key => map[key].includes(name)) ?? other;

export const docsOf = demo => demo.uses.map(name => ({
	label: name,
	url: `${DOCS}/${keyOf(folders, name, "functions")}/${keyOf(modules, name, "hooks")}.${name}.html`,
}));
