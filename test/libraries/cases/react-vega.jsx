import { useState } from "react";
import { VegaEmbed } from "react-vega";

export const App = () => {
	const [n, set] = useState(1);
	return <><button onClick={() => set(x => x + 2)}>more</button><VegaEmbed spec={{ data: { values: [{ a: "A", b: n }, { a: "B", b: 5 }] }, mark: "bar", encoding: { x: { field: "a", type: "nominal" }, y: { field: "b", type: "quantitative" } } }} options={{ renderer: "svg", actions: false }}/></>;
};
export const steps = [{ click: "button" }];
export const wait = 900;
