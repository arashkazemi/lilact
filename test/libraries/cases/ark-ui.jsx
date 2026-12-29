import { useState } from "react";
import { Accordion } from "@ark-ui/react/accordion";
import { Dialog } from "@ark-ui/react/dialog";
import { NumberInput } from "@ark-ui/react/number-input";
import { Portal } from "@ark-ui/react/portal";
import { Select, createListCollection } from "@ark-ui/react/select";
import { Switch } from "@ark-ui/react/switch";
import { Tabs } from "@ark-ui/react/tabs";
const colors = createListCollection({ items: ["red", "green", "blue"] });
export const App = () => {
	const [value, set] = useState([]);
	return (
		<>
			<Accordion.Root collapsible>
				<Accordion.Item value="a">
					<Accordion.ItemTrigger id="acc">a</Accordion.ItemTrigger>
					<Accordion.ItemContent>content</Accordion.ItemContent>
				</Accordion.Item>
			</Accordion.Root>
			<Dialog.Root>
				<Dialog.Trigger id="dialog">dialog</Dialog.Trigger>
				<Portal>
					<Dialog.Backdrop />
					<Dialog.Positioner>
						<Dialog.Content>
							<Dialog.Title>title</Dialog.Title>
							<Dialog.CloseTrigger id="close">close</Dialog.CloseTrigger>
						</Dialog.Content>
					</Dialog.Positioner>
				</Portal>
			</Dialog.Root>
			<Select.Root collection={colors} value={value} onValueChange={x => set(x.value)}>
				<Select.Control>
					<Select.Trigger id="select">
						<Select.ValueText placeholder="pick" />
					</Select.Trigger>
				</Select.Control>
				<Select.Positioner>
					<Select.Content>
						{colors.items.map(x => (
							<Select.Item key={x} item={x}>
								<Select.ItemText>{x}</Select.ItemText>
							</Select.Item>
						))}
					</Select.Content>
				</Select.Positioner>
			</Select.Root>
			<Switch.Root id="switch">
				<Switch.Control>
					<Switch.Thumb />
				</Switch.Control>
				<Switch.HiddenInput />
			</Switch.Root>
			<Tabs.Root defaultValue="1">
				<Tabs.List>
					<Tabs.Trigger value="1">one</Tabs.Trigger>
					<Tabs.Trigger value="2" id="tab">
						two
					</Tabs.Trigger>
				</Tabs.List>
				<Tabs.Content value="1">first</Tabs.Content>
				<Tabs.Content value="2">second</Tabs.Content>
			</Tabs.Root>
			<NumberInput.Root defaultValue="3">
				<NumberInput.Input id="number" />
				<NumberInput.IncrementTrigger id="more">+</NumberInput.IncrementTrigger>
			</NumberInput.Root>
		</>
	);
};
export const steps = [
	{ click: "#acc" },
	{ click: "#dialog" },
	{ click: "#close" },
	{ click: "#select" },
	{ key: "ArrowDown" },
	{ key: "Enter" },
	{ click: "#tab" },
	{ click: "#more" },
];
export const wait = 700;
