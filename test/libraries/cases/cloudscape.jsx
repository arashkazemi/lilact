import { useState } from "react";
import Alert from "@cloudscape-design/components/alert";
import Button from "@cloudscape-design/components/button";
import Checkbox from "@cloudscape-design/components/checkbox";
import Container from "@cloudscape-design/components/container";
import Input from "@cloudscape-design/components/input";
import Modal from "@cloudscape-design/components/modal";
import Select from "@cloudscape-design/components/select";
import Table from "@cloudscape-design/components/table";
import Tabs from "@cloudscape-design/components/tabs";
import Header from "@cloudscape-design/components/header";
import ExpandableSection from "@cloudscape-design/components/expandable-section";

export const App = () => {
	const [on, set] = useState(false);
	const [text, setText] = useState("");
	const [o, setO] = useState(null);
	const [open, setOpen] = useState(false);
	const [chosen, choose] = useState([]);
	const items = [{ id: "1", n: "a" }, { id: "2", n: "b" }];
	return <Container header={<Header variant="h2" actions={<Button data-id="open" onClick={() => setOpen(true)}>open</Button>}>Title</Header>}>
		<Alert dismissible statusIconAriaLabel="Info">note</Alert>
		<Checkbox checked={on} onChange={x => set(x.detail.checked)}>check</Checkbox>
		<Input value={text} onChange={x => setText(x.detail.value)} ariaLabel="text"/>
		<Select selectedOption={o} onChange={x => setO(x.detail.selectedOption)} options={[{ label: "A", value: "a" }, { label: "B", value: "b" }]} placeholder="choose"/>
		<Tabs tabs={[{ id: "1", label: "One", content: "1" }, { id: "2", label: "Two", content: "2" }]}/>
		<Table items={items} trackBy="id" selectionType="multi" selectedItems={chosen} onSelectionChange={x => choose(x.detail.selectedItems)} columnDefinitions={[{ id: "n", header: "N", cell: x => <b>{x.n}</b>, sortingField: "n" }]} ariaLabels={{ selectionGroupLabel: "s", allItemsSelectionLabel: () => "all", itemSelectionLabel: (_, x) => x.n }}/>
		<ExpandableSection headerText="more">details</ExpandableSection>
		<Modal visible={open} onDismiss={() => setOpen(false)} header="M" closeAriaLabel="close">inside</Modal>
	</Container>;
};
export const steps = [{ click: "text=check" }, { fill: "[aria-label=text]", text: "abc" }, { click: "text=choose" }, { key: "ArrowDown" }, { key: "Enter" }, { click: "[data-testid='2'], [role=tab] >> nth=1" }, { click: "text=more" }, { click: "[data-id=open]" }, { key: "Escape" }];
