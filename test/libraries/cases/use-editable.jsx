import { useRef, useState, useCallback } from "react";
import { useEditable } from "use-editable";

export const App = () => {
	const [code, set] = useState("const a = 1;\nlet b = 2;\n");
	const ref = useRef(null);
	useEditable(ref, useCallback(x => set(x.slice(0, -1)), []), { disabled: false, indentation: 2 });
	return <>
		<pre id="e" ref={ref}>{code.split(/\r?\n/).map((line, i) => <span key={i}>{line.split(/(\w+)/).map((x, j) => <b key={j}>{x}</b>)}{"\n"}</span>)}</pre>
		<output>{code.length}</output>
	</>;
};
export const steps = [{ click: "#e" }, { key: "Home" }, { type: "xy" }, { key: "Enter" }, { type: "z" }, { key: "Backspace" }];
