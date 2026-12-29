import { useState } from "react";
import DiffViewer from "react-diff-viewer-continued";
export const App = () => {
	const [split, set] = useState(true);
	return (
		<>
			<button onClick={() => set(!split)}>split</button>
			<DiffViewer oldValue={"a\nb\nc"} newValue={"a\nB\nc\nd"} splitView={split} />
		</>
	);
};
export const steps = [{ click: "button" }];
export const wait = 900;
