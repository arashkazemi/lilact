import { useState } from "react";
import { useRef } from "react";
import SignatureCanvas from "react-signature-canvas";
export const App = () => {
	const ref = useRef(null);
	const [text, set] = useState("");
	return (
		<>
			<SignatureCanvas
				ref={ref}
				penColor="red"
				minWidth={2}
				maxWidth={2}
				canvasProps={{ width: 200, height: 100 }}
				onEnd={() => set(String(ref.current.isEmpty()))}
			/>
			<button
				onClick={() => {
					ref.current.clear();
					set("clear");
				}}
			>
				{text}.
			</button>
		</>
	);
};
export const steps = [
	{
		drag: [
			[20, 20],
			[100, 60],
		],
	},
	{ click: "button" },
];
