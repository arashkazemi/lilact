import { useState } from "react";
import { AreaChart, BarChart, BarList, Button, Card, DonutChart, Metric, NumberInput, ProgressBar, Select, SelectItem, Switch, Tab, TabGroup, TabList, TabPanel, TabPanels, Table, TableBody, TableCell, TableRow, Tracker, DateRangePicker } from "@tremor/react";

const data = [{ m: "Jan", a: 3, b: 5 }, { m: "Feb", a: 6, b: 2 }, { m: "Mar", a: 4, b: 7 }];
export const App = () => {
	const [on, set] = useState(false);
	const [v, setV] = useState("1");
	return <div style={{ width: 500 }}>
		<Card><Metric>$ 34</Metric><ProgressBar value={on ? 60 : 30}/></Card>
		<Button onClick={() => set(!on)}>go</Button>
		<Switch checked={on} onChange={set}/>
		<Select value={v} onValueChange={setV}><SelectItem value="1">One</SelectItem><SelectItem value="2">Two</SelectItem></Select>
		<TabGroup><TabList><Tab>A</Tab><Tab>B</Tab></TabList><TabPanels><TabPanel>1</TabPanel><TabPanel>2</TabPanel></TabPanels></TabGroup>
		<BarList data={data.map(x => ({ name: x.m, value: on ? x.a : x.b }))}/>
		<BarChart className="h-40" style={{ height: 160 }} data={data} index="m" categories={on ? ["a", "b"] : ["a"]} showAnimation={false}/>
		<DonutChart data={data} category="a" index="m" showAnimation={false}/>
		<DateRangePicker/>
	</div>;
};
export const steps = [{ send: "button" }, { send: "[role=tab]:nth-child(2)" }, { send: "[aria-haspopup=listbox]" }, { key: "ArrowDown" }, { key: "Enter" }];
