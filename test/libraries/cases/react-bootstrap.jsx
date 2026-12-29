import { useState } from "react";
import { Button, Modal, Accordion, Dropdown, Tabs, Tab, Form } from "react-bootstrap";

export const App = () => {
	const [o, s] = useState(false);
	return (
		<>
			<Button id="b" onClick={() => s(true)}>
				o
			</Button>
			<Modal show={o} onHide={() => s(false)} animation={false}>
				<Modal.Header closeButton>t</Modal.Header>
			</Modal>
			<Accordion>
				<Accordion.Item eventKey="0">
					<Accordion.Header id="a">h</Accordion.Header>
					<Accordion.Body>b</Accordion.Body>
				</Accordion.Item>
			</Accordion>
			<Dropdown>
				<Dropdown.Toggle id="d">d</Dropdown.Toggle>
				<Dropdown.Menu>
					<Dropdown.Item id="di">i</Dropdown.Item>
				</Dropdown.Menu>
			</Dropdown>
			<Tabs defaultActiveKey="1" transition={false}>
				<Tab eventKey="1" title="1">
					x
				</Tab>
				<Tab eventKey="2" title="2">
					y
				</Tab>
			</Tabs>
		</>
	);
};

export const steps = [
	{ click: "#d" },
	{ click: "#di" },
	{ click: "#a button" },
	{ click: ".nav-item:nth-child(2) button" },
	{ click: "#b" },
	{ click: ".btn-close" },
];
