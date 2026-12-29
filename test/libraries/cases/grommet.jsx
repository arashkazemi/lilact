import { useState } from "react";
import { Grommet, Button, Box, Select, Layer, TextInput, Accordion, AccordionPanel } from "grommet";

export const App = () => {
	const [o, s] = useState(false);
	const [v, sv] = useState("a");
	return (
		<Grommet>
			<Button id="b" label="o" onClick={() => s(true)} />
			{o && (
				<Layer onEsc={() => s(false)} animate={false}>
					<Box>L</Box>
				</Layer>
			)}
			<Select id="s" options={["a", "b"]} value={v} onChange={({ option }) => sv(option)} />
			<Accordion animate={false}>
				<AccordionPanel label="p">x</AccordionPanel>
			</Accordion>
		</Grommet>
	);
};

export const steps = [{ click: "#b" }, { key: "Escape" }];
