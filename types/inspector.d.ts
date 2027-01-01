/** A place in the code. The lines and columns are counted from zero. */
export interface SourcePlace {
	/** As the page knows it: a path in the project from `lilact-bundler`, or the address of a file that is run in the page. */
	fileName: string;
	lineNumber: number;
	columnNumber: number;
}

/** What the panel tells about a component. */
export interface InspectedComponent {
	name: string;
	/** Its function or class, or the name of an HTML element. */
	component: any;
	props: Record<string, any>;
	/** What it has in the page. */
	elements: Node[];
	/** The JSX that it returns, if this is known. */
	source?: SourcePlace;
	/** The JSX that it is used in, if this is known. */
	usedAt?: SourcePlace;
}

/** What a development environment can add to the panel. */
export interface InspectorOptions {
	/** Adds the buttons that open the code of a component, and where it is used. */
	onOpenSource?: (place: SourcePlace, component: InspectedComponent) => void;
	/** More buttons for the chosen component. */
	actions?: Array<{ title: string; onClick: (component: InspectedComponent) => void }>;
	/** Called when another component is chosen. */
	onSelect?: (component: InspectedComponent | undefined) => void;
	/** Called when it is closed. */
	onClose?: () => void;
	/** The panel fills this element, instead of standing at a side of the page. It can be in another window of the same site. */
	container?: HTMLElement;
	/** Where it stands at first. In a `container`, `"bottom"` puts the two parts beside each other. */
	side?: "bottom" | "right" | "left";
	/** Its height or width at first. */
	size?: number;
	/** Whether the HTML elements are shown too at first. */
	elements?: boolean;
}

export interface InspectorPanel {
	/** The component that is chosen now. */
	readonly selected: InspectedComponent | undefined;
	/** Chooses the component of an element of the page, or of an instance. */
	select(target?: Node | object): void;
	/** Lets the next click in the page choose a component, as ⌖ does. */
	pick(): void;
	close(): void;
}

/** Opens the panel that shows the components of the page. If it is already open, it only takes the options, if there are some. */
export function openInspector(options?: InspectorOptions): InspectorPanel;
/** Closes it. The page goes on as if it had never been there. */
export function closeInspector(): void;

declare global {
	/** The options that are used whenever the panel is opened. They can be there before the page is loaded. */
	var LILACT_INSPECTOR_OPTIONS: InspectorOptions | undefined;
}
