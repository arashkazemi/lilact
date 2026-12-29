import { useState } from "react";
import CodeMirror from "@uiw/react-codemirror";
export const App = () => {
	const [text, set] = useState("one");
	return (
		<>
			<button onClick={() => set("two\nlines")}>set</button>
			<p>{text}</p>
			<CodeMirror value={text} height="100px" onChange={set} basicSetup={{ lineNumbers: true }} />
		</>
	);
};
export const steps = [{ click: "button" }, { click: ".cm-content" }, { key: "End" }, { type: "abc" }];
export const wait = 800;
