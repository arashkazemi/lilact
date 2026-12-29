import { useState } from "react";
import { Plate, PlateContent, usePlateEditor } from "platejs/react";
import { BoldPlugin, H1Plugin } from "@platejs/basic-nodes/react";
export const App = () => {
	const [text, set] = useState("");
	const editor = usePlateEditor({
		plugins: [BoldPlugin, H1Plugin],
		value: [
			{ type: "h1", children: [{ text: "Title" }] },
			{ type: "p", children: [{ text: "one" }] },
		],
	});
	return (
		<>
			<Plate
				editor={editor}
				onValueChange={({ value }) => set(JSON.stringify(value.map(x => x.children.map(y => [y.text, y.bold]))))}
			>
				<PlateContent />
			</Plate>
			<p id="out">{text}</p>
		</>
	);
};
export const steps = [{ click: "text=one" }, { key: "End" }, { type: "ab" }, { key: "Control+b" }, { type: "c" }];
export const wait = 900;
