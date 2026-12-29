import { useState } from "react";
import { Resizable } from "re-resizable";
export const App = () => {
	const [text, set] = useState("");
	return (
		<Resizable defaultSize={{ width: 100, height: 60 }} onResizeStop={(_event, _side, _element, change) => set(JSON.stringify(change))}>
			<p>{text}</p>
		</Resizable>
	);
};
export const steps = [
	{
		drag: [
			[98, 30],
			[148, 30],
		],
	},
	{
		drag: [
			[50, 58],
			[50, 98],
		],
	},
];
