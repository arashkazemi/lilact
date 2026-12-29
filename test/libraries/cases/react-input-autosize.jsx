import { useState } from "react";
import AutosizeInput from "react-input-autosize";
export const App = () => {
	const [text, set] = useState("a");
	return <AutosizeInput id="i" value={text} onChange={event => set(event.target.value)} />;
};
export const steps = [{ fill: "input", text: "a much longer text" }];
