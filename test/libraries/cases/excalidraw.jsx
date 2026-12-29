import { Excalidraw } from "@excalidraw/excalidraw";
export const App = () => (
	<div style={{ height: 500 }}>
		<Excalidraw initialData={{ appState: { theme: "light" } }} />
	</div>
);
export const steps = [
	{ key: "r" },
	{
		drag: [
			[400, 200],
			[500, 300],
		],
	},
	{ key: "Escape" },
];
export const wait = 2500;
