import { useState } from "react";
import ReactQuill from "react-quill-new";
export const App = () => {
	const [value, set] = useState("<p>a</p>");
	return (
		<>
			<ReactQuill value={value} onChange={set} />
			<p>{value}</p>
		</>
	);
};
export const steps = [{ click: ".ql-editor" }, { type: "b" }];
