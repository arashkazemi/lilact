import { useState } from "react";
import { Accordion, Avatar, Badge, Button, Checkbox, Input, InputNumber, RadioGroup, Radio, Segmented, Select, Switch, Tree, Dialog, Tooltip } from "@univerjs/design";

export const App = () => {
	const [on, set] = useState(false);
	const [text, setText] = useState("");
	const [tab, setTab] = useState("a");
	const [open, setOpen] = useState(false);
	return <>
		<Button onClick={() => setOpen(true)}>open</Button>
		<Badge>b</Badge>
		<Checkbox checked={on} onChange={set}>check</Checkbox>
		<Input value={text} onChange={setText} placeholder="write"/>
		<InputNumber value={text.length} onChange={() => {}}/>
		<Segmented items={[{ label: "A", value: "a" }, { label: "B", value: "b" }]} value={tab} onChange={setTab}/>
		<RadioGroup value={tab} onChange={setTab}><Radio value="a">a</Radio><Radio value="b">b</Radio></RadioGroup>
		<Accordion items={[{ label: "one", children: "1" }, { label: "two", children: "2" }]}/>
		<Dialog open={open} title="Title" onClose={() => setOpen(false)}>inside</Dialog>
	</>;
};
export const steps = [{ click: "text=check" }, { fill: "[placeholder=write]", text: "abc" }, { click: "text=B" }, { click: "text=one" }, { click: "text=open" }, { key: "Escape" }];
