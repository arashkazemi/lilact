import { useState } from "react";
import { Accordion, AccordionContent, AccordionPanel, AccordionTitle, Alert, Avatar, Badge, Button, Dropdown, DropdownItem, Modal, ModalBody, ModalHeader, Pagination, Progress, Rating, RatingStar, TabItem, Tabs, ToggleSwitch, Tooltip, Datepicker } from "flowbite-react";

export const App = () => {
	const [on, set] = useState(false);
	const [open, setOpen] = useState(false);
	const [page, setPage] = useState(1);
	return <>
		<Alert color="info">note</Alert><Badge>b</Badge><Avatar rounded/><ToggleSwitch checked={on} label="on" onChange={set}/>
		<Accordion><AccordionPanel><AccordionTitle>A</AccordionTitle><AccordionContent>aa</AccordionContent></AccordionPanel><AccordionPanel><AccordionTitle>B</AccordionTitle><AccordionContent>bb</AccordionContent></AccordionPanel></Accordion>
		<Tabs><TabItem title="One" active>1</TabItem><TabItem title="Two">2</TabItem></Tabs>
		<Dropdown label="menu"><DropdownItem>one</DropdownItem><DropdownItem>two</DropdownItem></Dropdown>
		<Pagination currentPage={page} totalPages={5} onPageChange={setPage}/><Progress progress={page * 10}/><Rating><RatingStar/><RatingStar filled={on}/></Rating><Tooltip content="tip"><b>t</b></Tooltip>
		<Button id="open" onClick={() => setOpen(true)}>open</Button><Modal show={open} onClose={() => setOpen(false)}><ModalHeader>M</ModalHeader><ModalBody>inside</ModalBody></Modal>
	</>;
};
export const steps = [{ send: "[role=switch]" }, { send: "[data-testid=flowbite-accordion-heading] >> nth=1" }, { send: "[role=tab] >> nth=1" }, { send: "text=menu" }, { send: "[role=menuitem]" }, { send: "text=Next" }, { send: "#open" }, { key: "Escape" }];
