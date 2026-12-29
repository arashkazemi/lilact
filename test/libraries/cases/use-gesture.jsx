import { useState } from "react";
import { useDrag, useGesture } from "@use-gesture/react";
export const App = () => {
	const [[x, y], set] = useState([0, 0]);
	const [log, setLog] = useState("");
	const bind = useDrag(({ offset, down }) => {
		set(offset);
	});
	const other = useGesture({ onHover: ({ hovering }) => setLog(`hover ${hovering}`), onWheel: () => setLog("wheel") });
	return (
		<>
			<div
				id="box"
				{...bind()}
				style={{ position: "absolute", left: x, top: y, width: 50, height: 50, touchAction: "none", background: "red" }}
			/>
			<div id="hover" {...other()} style={{ marginTop: 200, height: 40 }}>
				{log} {x} {y}
			</div>
		</>
	);
};
export const steps = [
	{
		drag: [
			[20, 20],
			[80, 60],
		],
	},
	{ hover: "#hover" },
	{ moveTo: [500, 500] },
];
