import { useState } from "react";
import { Accordion } from "@heroui/react/accordion";
import { Button } from "@heroui/react/button";
import { Checkbox } from "@heroui/react/checkbox";
import { Modal } from "@heroui/react/modal";
import { Switch } from "@heroui/react/switch";
import { Tabs } from "@heroui/react/tabs";
export const App = () => {
	const [n, set] = useState(0);
	return (
		<>
			<Button id="b" onPress={() => set(n + 1)}>
				{n}
			</Button>
			<Checkbox id="check">
				<Checkbox.Content>
					<Checkbox.Control>
						<Checkbox.Indicator />
					</Checkbox.Control>
					check
				</Checkbox.Content>
			</Checkbox>
			<Switch id="switch">
				<Switch.Content>
					<Switch.Control>
						<Switch.Thumb />
					</Switch.Control>
					switch
				</Switch.Content>
			</Switch>
			<Accordion>
				<Accordion.Item id="a">
					<Accordion.Heading>
						<Accordion.Trigger>open me</Accordion.Trigger>
					</Accordion.Heading>
					<Accordion.Panel>
						<Accordion.Body>content</Accordion.Body>
					</Accordion.Panel>
				</Accordion.Item>
			</Accordion>
			<Tabs>
				<Tabs.List aria-label="tabs">
					<Tabs.Tab id="1">one</Tabs.Tab>
					<Tabs.Tab id="2">two</Tabs.Tab>
				</Tabs.List>
				<Tabs.Panel id="1">first</Tabs.Panel>
				<Tabs.Panel id="2">second</Tabs.Panel>
			</Tabs>
			<Modal>
				<Button>modal</Button>
				<Modal.Backdrop>
					<Modal.Container>
						<Modal.Dialog>
							<Modal.Header>
								<Modal.Heading>title</Modal.Heading>
							</Modal.Header>
						</Modal.Dialog>
					</Modal.Container>
				</Modal.Backdrop>
			</Modal>
		</>
	);
};
export const steps = [
	{ click: "#b" },
	{ click: "text=check" },
	{ click: "text=switch" },
	{ click: "text=open me" },
	{ click: "text=two" },
	{ click: "text=modal" },
	{ key: "Escape" },
];
export const wait = 700;
