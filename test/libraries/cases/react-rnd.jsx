import { useState } from "react";
import { Rnd } from "react-rnd";
export const App = () => {
	const [text, set] = useState("");
	return (
		<>
			<Rnd
				default={{ x: 20, y: 20, width: 100, height: 60 }}
				onDragStop={(_event, { x, y }) => set(`${x} ${y}`)}
				onResizeStop={(_event, side, element) => set(`${side} ${element.style.width}`)}
			>
				box
			</Rnd>
			<p>{text}</p>
		</>
	);
};
export const steps = [
	{
		drag: [
			[60, 40],
			[120, 90],
		],
	},
	{
		drag: [
			[219, 90],
			[259, 90],
		],
	},
];
