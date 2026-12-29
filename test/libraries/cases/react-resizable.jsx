import { useState } from "react";
import { Resizable, ResizableBox } from "react-resizable";
export const App = () => {
	const [size, set] = useState({ width: 100, height: 60 });
	return (
		<>
			<Resizable
				{...size}
				onResize={(_, { size }) => set(size)}
				handle={<span id="handle" style={{ position: "absolute", left: 90, top: 50, width: 10, height: 10 }} />}
			>
				<div style={{ ...size, background: "red" }}>{Math.round(size.width)}</div>
			</Resizable>
			<ResizableBox width={80} height={30} axis="x">
				box
			</ResizableBox>
		</>
	);
};
export const steps = [
	{
		drag: [
			[95, 55],
			[145, 85],
		],
	},
];
