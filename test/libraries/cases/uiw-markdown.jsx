import { useState } from "react";
import MDEditor from "@uiw/react-md-editor";
import Preview from "@uiw/react-markdown-preview";
export const App = () => {
	const [text, set] = useState("# Title");
	return (
		<>
			<MDEditor value={text} onChange={x => set(x ?? "")} height={200} />
			<Preview source={text} />
		</>
	);
};
export const steps = [{ click: "textarea" }, { key: "End" }, { type: " **b**" }, { click: "button[data-name=bold]" }];
export const wait = 700;
