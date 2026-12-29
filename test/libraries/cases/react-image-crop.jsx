import { useState } from "react";
import { ReactCrop } from "react-image-crop";
export const App = () => {
	const [crop, set] = useState();
	return (
		<>
			<div style={{ width: 300, position: "relative" }}>
				<ReactCrop crop={crop} onChange={set}>
					<div style={{ width: 300, height: 200, background: "red" }} />
				</ReactCrop>
			</div>
			<p>{JSON.stringify(crop)}</p>
		</>
	);
};
export const steps = [
	{
		drag: [
			[50, 50],
			[150, 120],
		],
	},
	{
		drag: [
			[200, 30],
			[260, 90],
		],
	},
];
