import { useState } from "react";
import { DiffEditor, Editor, loader } from "@monaco-editor/react";
import * as monaco from "monaco-editor/editor/editor.api.js";
loader.config({ monaco });
export const App = () => {
	const [text, set] = useState("let a = 1;");
	return (
		<>
			<button onClick={() => set("let b = 2;")}>set</button>
			<p>{text}</p>
			<Editor
				height={200}
				language="plaintext"
				value={text}
				onChange={x => set(x)}
				options={{ minimap: { enabled: false }, cursorBlinking: "solid" }}
			/>
		</>
	);
};
export const steps = [{ click: "button" }, { click: ".monaco-editor .view-lines" }, { type: "x" }];
export const wait = 1200;
