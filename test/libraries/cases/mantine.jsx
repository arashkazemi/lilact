import { useState } from "react";
import { MantineProvider, Button, Select, Modal, TextInput, Accordion, Switch, Menu } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";

export const App = () => {
	const [o, h] = useDisclosure(false);
	const [v, s] = useState("");
	return (
		<MantineProvider>
			<Button id="b" onClick={h.open}>
				o
			</Button>
			<Modal opened={o} onClose={h.close} title="T" transitionProps={{ duration: 0 }}>
				<p id="in">body</p>
			</Modal>
			<TextInput id="t" label="L" value={v} onChange={e => s(e.currentTarget.value)} />
			<Select id="s" data={["a", "b"]} />
			<Switch id="w" label="sw" />
			<Accordion>
				<Accordion.Item value="1">
					<Accordion.Control id="ac">c</Accordion.Control>
					<Accordion.Panel>p</Accordion.Panel>
				</Accordion.Item>
			</Accordion>
		</MantineProvider>
	);
};

export const steps = [
	{ fill: "#t", text: "abc" },
	{ click: "#s" },
	{ key: "ArrowDown" },
	{ key: "Enter" },
	{ click: "#ac" },
	{ click: "#b" },
	{ key: "Escape" },
];
export const wait = 500; // it has longer animations
