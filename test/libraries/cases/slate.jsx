import { useState } from "react";
import { createEditor } from "slate";
import { Slate, Editable, withReact } from "slate-react";

export const App = () => {
	const [e] = useState(() => withReact(createEditor()));
	const [t, s] = useState("");
	return (
		<Slate editor={e} initialValue={[{ type: "p", children: [{ text: "hello" }] }]} onChange={v => s(JSON.stringify(v))}>
			<Editable id="e" />
			<p>{t}</p>
		</Slate>
	);
};

export const steps = [{ click: "#e" }, { key: "End" }, { type: " world" }, { key: "Enter" }, { type: "two" }, { key: "Backspace" }];
