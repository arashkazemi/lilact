import { useState } from "react";
import { useSwipeable } from "react-swipeable";
export const App = () => {
	const [text, set] = useState("");
	const handlers = useSwipeable({ onSwiped: x => set(x.dir), trackMouse: true });
	return (
		<div {...handlers} style={{ width: 300, height: 100 }}>
			{text}
		</div>
	);
};
export const steps = [
	{
		drag: [
			[200, 50],
			[80, 50],
		],
	},
	{
		drag: [
			[50, 80],
			[55, 5],
		],
	},
];
