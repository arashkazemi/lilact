import { useState } from "react";
import JsonView from "@uiw/react-json-view";
export const App = () => {
	const [n, set] = useState(1);
	return (
		<>
			<button onClick={() => set(n + 1)}>{n}</button>
			<JsonView value={{ n, list: [1, { a: true }], text: "x", empty: null }} collapsed={2} displayDataTypes={false} />
		</>
	);
};
export const steps = [{ click: "button" }, { click: ".w-rjv-arrow >> nth=1" }];
