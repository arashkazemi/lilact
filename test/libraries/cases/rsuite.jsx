import { useState } from "react";
import { Accordion, Button, Calendar, Checkbox, DatePicker, Drawer, Input, InputNumber, Loader, Message, Modal, Nav, Pagination, Panel, Progress, Radio, RadioGroup, Rate, SelectPicker, Slider, Steps, Table, Tag, TagInput, Toggle, Tree, Whisper, Tooltip } from "rsuite";

const { Column, HeaderCell, Cell } = Table;
export const App = () => {
	const [n, set] = useState(1);
	const [open, setOpen] = useState(false);
	const [v, setV] = useState(null);
	return <>
		<Button id="more" onClick={() => set(x => x + 1)}>more</Button><Message type="info">note {n}</Message><Tag closable>tag</Tag>
		<Checkbox>check</Checkbox><Toggle/><Input placeholder="write"/><InputNumber value={n} onChange={x => set(+x)}/><Rate defaultValue={2}/><RadioGroup defaultValue="a"><Radio value="a">a</Radio><Radio value="b">b</Radio></RadioGroup>
		<SelectPicker data={["a", "b"].map(x => ({ label: x, value: x }))} value={v} onChange={setV}/><Slider value={n * 10} progress/><Progress.Line percent={n * 10}/><Steps current={n}><Steps.Item title="A"/><Steps.Item title="B"/></Steps><Pagination total={50} limit={10} activePage={n} onChangePage={set}/>
		<Accordion><Accordion.Panel header="one">1</Accordion.Panel><Accordion.Panel header="two">2</Accordion.Panel></Accordion><Tree data={[{ label: "p", value: 1, children: [{ label: "c", value: 2 }] }]}/>
		<Table height={120} data={[{ id: 1, n: "a" }, { id: 2, n: "b" }]}><Column width={50}><HeaderCell>Id</HeaderCell><Cell dataKey="id"/></Column><Column width={80}><HeaderCell>N</HeaderCell><Cell>{x => <b>{x.n}</b>}</Cell></Column></Table>
		<Button id="open" onClick={() => setOpen(true)}>open</Button><Modal open={open} onClose={() => setOpen(false)}><Modal.Header><Modal.Title>M</Modal.Title></Modal.Header><Modal.Body>inside</Modal.Body></Modal>
	</>;
};
export const steps = [{ send: "#more" }, { send: "input[type=checkbox]" }, { send: "[role=switch]" }, { click: "text=two" }, { click: ".rs-picker-toggle" }, { key: "ArrowDown" }, { key: "Enter" }, { send: "#open" }, { key: "Escape" }];
export const wait = 900;
