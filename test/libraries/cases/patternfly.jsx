import { useState } from "react";
import { Accordion, AccordionContent, AccordionItem, AccordionToggle, Alert, Button, Checkbox, Dropdown, DropdownItem, DropdownList, ExpandableSection, Label, MenuToggle, Modal, ModalBody, ModalHeader, Pagination, Switch, Tab, Tabs, TabTitleText, TextInput, Wizard, WizardStep } from "@patternfly/react-core";
import { Table, Thead, Tbody, Tr, Th, Td } from "@patternfly/react-table";

export const App = () => {
	const [on, set] = useState(false);
	const [open, setOpen] = useState(false);
	const [menu, setMenu] = useState(false);
	const [tab, setTab] = useState(0);
	const [page, setPage] = useState(1);
	const [sort, setSort] = useState({ index: 0, direction: "asc" });
	return <>
		<Alert title="Note" isInline/><Label color="blue">label</Label>
		<Switch id="sw" label="switch" isChecked={on} onChange={(_, x) => set(x)}/><Checkbox id="ch" label="check" isChecked={on} onChange={(_, x) => set(x)}/>
		<TextInput aria-label="text" value={String(on)} onChange={() => {}}/>
		<Tabs activeKey={tab} onSelect={(_, x) => setTab(x)}><Tab eventKey={0} title={<TabTitleText>A</TabTitleText>}>1</Tab><Tab eventKey={1} title={<TabTitleText>B</TabTitleText>}>2</Tab></Tabs>
		<Dropdown isOpen={menu} onSelect={() => setMenu(false)} onOpenChange={setMenu} toggle={ref => <MenuToggle ref={ref} id="menu" onClick={() => setMenu(!menu)}>menu</MenuToggle>}><DropdownList><DropdownItem key="1" value="1">one</DropdownItem><DropdownItem key="2">two</DropdownItem></DropdownList></Dropdown>
		<Accordion><AccordionItem isExpanded={on}><AccordionToggle id="acc" onClick={() => set(!on)}>acc</AccordionToggle><AccordionContent>content</AccordionContent></AccordionItem></Accordion>
		<Pagination itemCount={30} perPage={10} page={page} onSetPage={(_, x) => setPage(x)} widgetId="p"/>
		<Table aria-label="t"><Thead><Tr><Th sort={{ sortBy: sort, onSort: (_, index, direction) => setSort({ index, direction }), columnIndex: 0 }}>N</Th></Tr></Thead><Tbody>{[1, 2].map(x => <Tr key={x}><Td select={{ rowIndex: x, isSelected: on }}/><Td>{x}</Td></Tr>)}</Tbody></Table>
		<Button id="open" onClick={() => setOpen(true)}>open</Button><Modal isOpen={open} onClose={() => setOpen(false)} variant="small"><ModalHeader title="M"/><ModalBody>inside</ModalBody></Modal>
	</>;
};
export const steps = [{ send: "#sw" }, { send: "[role=tab] >> nth=1" }, { send: "#menu" }, { send: "[role=menuitem]" }, { send: "[aria-label='Go to next page']" }, { send: "th button" }, { send: "#open" }, { key: "Escape" }];
