import { useState } from "react";
import { JSONTree } from "react-json-tree";
export const App = () => {
	const [n, set] = useState(1);
	return (
		<>
			<button onClick={() => set(n + 1)}>{n}</button>
			<JSONTree
				data={{ n, list: [1, 2, { a: null }], map: new Map([["k", 1]]) }}
				shouldExpandNodeInitially={(_path, _data, level) => level < 1}
			/>
		</>
	);
};
export const steps = [{ click: "button" }, { click: "text=list" }];
