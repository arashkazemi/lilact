import { useState } from "react";
import {
	ActionButton,
	Button,
	ButtonGroup,
	Cell,
	Checkbox,
	Column,
	ComboBox,
	Content,
	Dialog,
	DialogTrigger,
	Heading,
	Item,
	Menu,
	MenuTrigger,
	NumberField,
	Picker,
	Provider,
	Row,
	Slider,
	Switch,
	TabList,
	TabPanels,
	TableBody,
	TableHeader,
	TableView,
	Tabs,
	TextField,
	defaultTheme,
} from "@adobe/react-spectrum";
export const App = () => {
	const [text, set] = useState("");
	const [picked, pick] = useState("none");
	return (
		<Provider theme={defaultTheme} colorScheme="light">
			<style>{"[data-testid=underlay] { position: fixed; }"}</style>
			<TextField id="text" label="name" value={text} onChange={set} />
			<ButtonGroup>
				<Button variant="accent" onPress={() => set("pressed")}>
					press
				</Button>
			</ButtonGroup>
			<Checkbox>check</Checkbox>
			<Switch>switch</Switch>
			<NumberField label="number" defaultValue={3} />
			<Slider label="slider" defaultValue={20} />
			<MenuTrigger>
				<ActionButton id="menu">menu</ActionButton>
				<Menu onAction={pick}>
					<Item key="cut">Cut</Item>
					<Item key="copy">Copy</Item>
				</Menu>
			</MenuTrigger>
			<b>{picked}</b>
			<Picker label="pick">
				<Item key="a">A</Item>
				<Item key="b">B</Item>
			</Picker>
			<ComboBox label="combo">
				<Item key="red">Red</Item>
				<Item key="green">Green</Item>
			</ComboBox>
			<DialogTrigger>
				<ActionButton id="dialog">dialog</ActionButton>
				{close => (
					<Dialog>
						<Heading>title</Heading>
						<Content>content</Content>
						<ButtonGroup>
							<Button variant="secondary" onPress={close}>
								close
							</Button>
						</ButtonGroup>
					</Dialog>
				)}
			</DialogTrigger>
			<Tabs aria-label="tabs">
				<TabList>
					<Item key="1">one</Item>
					<Item key="2">two</Item>
				</TabList>
				<TabPanels>
					<Item key="1">first</Item>
					<Item key="2">second</Item>
				</TabPanels>
			</Tabs>
			<TableView aria-label="table" selectionMode="multiple" height={150}>
				<TableHeader>
					<Column key="name">Name</Column>
					<Column key="age">Age</Column>
				</TableHeader>
				<TableBody>
					<Row key="1">
						<Cell>Ann</Cell>
						<Cell>30</Cell>
					</Row>
					<Row key="2">
						<Cell>Bob</Cell>
						<Cell>40</Cell>
					</Row>
				</TableBody>
			</TableView>
		</Provider>
	);
};
export const steps = [
	{ fill: "#text", text: "abc" },
	{ click: "text=press" },
	{ click: "text=check" },
	{ click: "text=switch" },
	{ click: "#menu" },
	{ key: "ArrowDown" },
	{ key: "Enter" },
	{ focus: "[role=combobox]" },
	{ type: "gr" },
	{ key: "ArrowDown" },
	{ key: "Enter" },
	{ click: "#dialog" },
	{ click: "text=close" },
	{ click: "[role=tab]:has-text('two')" },
];
export const wait = 900;
