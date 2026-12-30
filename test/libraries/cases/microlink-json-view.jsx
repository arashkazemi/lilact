import { useState } from "react";
import ReactJsonView from "@microlink/react-json-view";
import JsonView from "react18-json-view";
import JSONPretty from "react-json-pretty";

export const App = () => {
	const [data, set] = useState({ a: 1, list: [1, "two", null, { deep: true }], text: "x".repeat(30), date: "now" });
	return <>
		<button id="more" onClick={() => set(x => ({ ...x, n: (x.n ?? 0) + 1 }))}>more</button>
		<ReactJsonView src={data} collapsed={1} onEdit={x => set(x.updated_src)} onDelete={x => set(x.updated_src)} enableClipboard={false}/>
		<div id="b"><JsonView src={data} collapsed={2} editable/></div>
		<JSONPretty data={data}/>
	</>;
};
export const steps = [{ click: "#more" }, { click: ".icon-container" }, { click: ".icon-container" }, { hover: ".variable-row" }];
