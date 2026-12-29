import { useState } from "react";
import { HexColorInput, HexColorPicker, RgbaColorPicker } from "react-colorful";
export const App = () => {
	const [color, set] = useState("#aabbcc");
	return (
		<>
			<HexColorPicker color={color} onChange={set} />
			<HexColorInput color={color} onChange={set} />
			<RgbaColorPicker color={{ r: 1, g: 2, b: 3, a: 0.5 }} />
			<b>{color}</b>
		</>
	);
};
export const steps = [
	{ focus: "[aria-label=Hue]" },
	{ key: "ArrowRight" },
	{ focus: "[aria-label=Color]" },
	{ key: "ArrowUp" },
	{ fill: "input", text: "ff0000" },
];
