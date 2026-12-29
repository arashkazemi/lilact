import { useState } from "react";
import { DebounceInput } from "react-debounce-input";
export const App = () => {
	const [text, set] = useState("");
	return (
		<>
			<DebounceInput minLength={2} debounceTimeout={50} onChange={event => set(event.target.value)} />
			<b>{text}</b>
		</>
	);
};
export const steps = [
	{ fill: "input", text: "a" },
	{ fill: "input", text: "abc" },
];
