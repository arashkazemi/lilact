import { useState } from "react";
import { Grid, Willow } from "@svar-ui/react-grid";
import { Button, Checkbox, Segmented, Select, Slider, Switch, Tabs, Text } from "@svar-ui/react-core";

const data = Array.from({ length: 8 }, (_, i) => ({ id: i, name: `n${(i * 3) % 8}` }));
export const App = () => {
	const [v, set] = useState("a");
	const [n, setN] = useState(3);
	return <Willow><div style={{ height: 250, width: 400 }}><Grid data={data} columns={[{ id: "id", header: "Id", sort: true }, { id: "name", header: "Name", editor: "text", sort: true }]}/></div>
		<Button onClick={() => setN(x => x + 1)}>more</Button><Tabs value={v} onChange={x => set(x.value)} options={[{ id: "a", label: "A" }, { id: "b", label: "B" }]}/><Slider value={n} max={10}/><Text value={String(n)}/><Switch value={n > 3}/><Checkbox label="c" value={n > 4}/></Willow>;
};
export const steps = [{ click: ".wx-header .wx-cell, [data-header-id=name]" }, { send: "text=more" }, { send: ".wx-tabs button >> nth=1" }];
export const wait = 700;
