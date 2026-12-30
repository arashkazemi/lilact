import { useState } from "react";
import { Accordion, AccordionItem, Button, Checkbox, ComboBox, DataTable, Dropdown, InlineNotification, Modal, NumberInput, Pagination, ProgressIndicator, ProgressStep, RadioButton, RadioButtonGroup, Search, Slider, Tab, TabList, TabPanel, TabPanels, Tabs, Tag, TextInput, Toggle, Tooltip } from "@carbon/react";

const { Table, TableHead, TableRow, TableHeader, TableBody, TableCell } = DataTable;
export const App = () => {
	const [open, setOpen] = useState(false);
	const [n, set] = useState(1);
	return <>
		<Button id="open" onClick={() => setOpen(true)}>open</Button><Tag type="blue">tag</Tag><InlineNotification kind="info" title="Note"/>
		<Checkbox id="ch" labelText="check"/><TextInput id="ti" labelText="text"/><Toggle id="to" labelText="toggle"/><NumberInput id="nu" label="n" value={n} onChange={(_, x) => set(x.value)}/><Search labelText="s" id="se"/>
		<RadioButtonGroup legendText="r" name="r"><RadioButton labelText="a" value="a" id="ra"/><RadioButton labelText="b" value="b" id="rb"/></RadioButtonGroup>
		<Dropdown id="dr" titleText="d" label="choose" items={["a", "b"]}/><ComboBox id="co" titleText="c" items={["Ada", "Alan"]} onChange={() => {}}/>
		<Tabs><TabList aria-label="t"><Tab>A</Tab><Tab>B</Tab></TabList><TabPanels><TabPanel>1</TabPanel><TabPanel>2</TabPanel></TabPanels></Tabs>
		<Accordion><AccordionItem title="one">1</AccordionItem></Accordion><ProgressIndicator currentIndex={n}><ProgressStep label="a"/><ProgressStep label="b"/></ProgressIndicator><Slider min={0} max={9} value={n}/>
		<DataTable rows={[{ id: "1", a: "b" }, { id: "2", a: "a" }]} headers={[{ key: "a", header: "A" }]} isSortable>{({ rows, headers, getHeaderProps, getRowProps, getTableProps }) => <Table {...getTableProps()}><TableHead><TableRow>{headers.map(header => { const { key, ...p } = getHeaderProps({ header }); return <TableHeader key={key} {...p}>{header.header}</TableHeader>; })}</TableRow></TableHead><TableBody>{rows.map(row => { const { key, ...p } = getRowProps({ row }); return <TableRow key={key} {...p}>{row.cells.map(x => <TableCell key={x.id}>{x.value}</TableCell>)}</TableRow>; })}</TableBody></Table>}</DataTable>
		<Modal open={open} onRequestClose={() => setOpen(false)} modalHeading="M" primaryButtonText="ok">inside</Modal>
	</>;
};
export const steps = [{ send: "#ch" }, { send: "#to" }, { click: "[role=tab] >> nth=1" }, { click: "#dr button, #dr [role=combobox], #dr" }, { key: "ArrowDown" }, { key: "Enter" }, { click: "#co" }, { type: "al" }, { key: "Enter" }, { click: "th button" }, { send: "#open" }];
