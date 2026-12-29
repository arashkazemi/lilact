import { useState } from "react";
import { DOMInspector, Inspector, TableInspector } from "react-inspector";
import { JsonView } from "react-json-view-lite";
const data = { a: 1, b: { c: [1, 2, { d: null }], e: "text" }, f: new Map([["k", 1]]), g: undefined };
export const App = () => {
	const [n, set] = useState(1);
	return (
		<>
			<button onClick={() => set(n + 1)}>{n}</button>
			<Inspector data={{ ...data, n }} expandLevel={2} />
			<TableInspector
				data={[
					{ x: n, y: 2 },
					{ x: 0, y: 5 },
				]}
			/>
			<JsonView data={{ n, list: [1, { x: true }] }} shouldExpandNode={level => level < 1} />
		</>
	);
};
export const steps = [{ click: "button" }, { click: "[role=treeitem] [role=group] [role=treeitem] div" }, { click: "text=x" }];
