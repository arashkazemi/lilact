import { useState } from "react";
import { Refractor, registerLanguage } from "react-refractor";
import js from "refractor/javascript";
registerLanguage(js);
export const App = () => {
	const [n, set] = useState(1);
	return (
		<>
			<button onClick={() => set(n + 1)}>next</button>
			<Refractor language="javascript" value={`const a = ${n}; // note`} />
		</>
	);
};
export const steps = [{ click: "button" }];
