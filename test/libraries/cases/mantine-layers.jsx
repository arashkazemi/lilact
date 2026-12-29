import { useState } from "react";
import {
	Accordion,
	ActionIcon,
	Affix,
	Alert,
	Avatar,
	Badge,
	Burger,
	Button,
	Card,
	Code,
	Collapse,
	Combobox,
	CopyButton,
	Dialog,
	Divider,
	Drawer,
	Grid,
	HoverCard,
	Indicator,
	Kbd,
	List,
	Loader,
	LoadingOverlay,
	MantineProvider,
	Menu,
	Modal,
	NavLink,
	Notification,
	Overlay,
	Pagination,
	Popover,
	Progress,
	RingProgress,
	ScrollArea,
	SimpleGrid,
	Spoiler,
	Stack,
	Stepper,
	Table,
	Tabs,
	Text,
	Timeline,
	Title,
	Tooltip,
	Transition,
	Tree,
	UnstyledButton,
	useCombobox,
	useMantineColorScheme,
} from "@mantine/core";
const Scheme = () => {
	const { colorScheme, setColorScheme } = useMantineColorScheme();
	return (
		<ActionIcon id="scheme" aria-label="scheme" onClick={() => setColorScheme(colorScheme === "dark" ? "light" : "dark")}>
			{colorScheme[0]}
		</ActionIcon>
	);
};
const Own = () => {
	const combobox = useCombobox();
	const [value, set] = useState("");
	return (
		<Combobox
			store={combobox}
			onOptionSubmit={x => {
				set(x);
				combobox.closeDropdown();
			}}
		>
			<Combobox.Target>
				<Button id="own" onClick={() => combobox.toggleDropdown()}>
					own {value}
				</Button>
			</Combobox.Target>
			<Combobox.Dropdown>
				<Combobox.Options>
					<Combobox.Option value="p">option p</Combobox.Option>
					<Combobox.Option value="q">option q</Combobox.Option>
				</Combobox.Options>
			</Combobox.Dropdown>
		</Combobox>
	);
};
export const App = () => {
	const [open, set] = useState("");
	const [step, setStep] = useState(0);
	const close = () => set("");
	return (
		<MantineProvider>
			<Scheme />
			<Own />
			<Stack>
				{["modal", "drawer", "dialog", "wait"].map(x => (
					<Button key={x} id={x} onClick={() => set(open === x ? "" : x)}>
						{x}
					</Button>
				))}
			</Stack>
			<Modal opened={open === "modal"} onClose={close} title="title">
				<input id="inner" data-autofocus />
			</Modal>
			<Drawer opened={open === "drawer"} onClose={close} position="right">
				drawer text
			</Drawer>
			<Dialog opened={open === "dialog"} onClose={close} withCloseButton>
				dialog text
			</Dialog>
			<Collapse expanded={open === "wait"} in={open === "wait"}>
				<p>collapse</p>
			</Collapse>
			<Transition mounted={open === "wait"} transition="fade" duration={50}>
				{style => <p style={style}>transition</p>}
			</Transition>
			<LoadingOverlay visible={open === "never"} />
			<Menu>
				<Menu.Target>
					<Button id="menu">menu</Button>
				</Menu.Target>
				<Menu.Dropdown>
					<Menu.Label>label</Menu.Label>
					<Menu.Item>first</Menu.Item>
					<Menu.Divider />
					<Menu.Item color="red" leftSection="x">
						second
					</Menu.Item>
				</Menu.Dropdown>
			</Menu>
			<Popover>
				<Popover.Target>
					<Button id="pop">pop</Button>
				</Popover.Target>
				<Popover.Dropdown>pop text</Popover.Dropdown>
			</Popover>
			<Tooltip label="help" openDelay={0}>
				<Button id="tip">tip</Button>
			</Tooltip>
			<HoverCard openDelay={0}>
				<HoverCard.Target>
					<b id="hover">hover</b>
				</HoverCard.Target>
				<HoverCard.Dropdown>card</HoverCard.Dropdown>
			</HoverCard>
			<Accordion multiple>
				<Accordion.Item value="a">
					<Accordion.Control id="acc">a</Accordion.Control>
					<Accordion.Panel>panel</Accordion.Panel>
				</Accordion.Item>
			</Accordion>
			<Tabs defaultValue="1">
				<Tabs.List>
					<Tabs.Tab value="1">one</Tabs.Tab>
					<Tabs.Tab value="2">two</Tabs.Tab>
				</Tabs.List>
				<Tabs.Panel value="1">first</Tabs.Panel>
				<Tabs.Panel value="2">second</Tabs.Panel>
			</Tabs>
			<Stepper active={step} onStepClick={setStep}>
				<Stepper.Step label="s1">one</Stepper.Step>
				<Stepper.Step label="s2">two</Stepper.Step>
				<Stepper.Completed>all</Stepper.Completed>
			</Stepper>
			<Pagination total={10} value={step + 1} onChange={x => setStep(x - 1)} />
			<NavLink label="nav" id="nav" component="button">
				<NavLink label="child" />
			</NavLink>
			<Tree data={[{ value: "r", label: "root", children: [{ value: "l", label: "leaf" }] }]} />
			<Burger opened={step > 0} aria-label="burger" />
			<Table
				striped
				data={{
					head: ["a", "b"],
					body: [
						[1, 2],
						[3, 4],
					],
				}}
			/>
			<Grid>
				<Grid.Col span={{ base: 12, md: 6 }}>col</Grid.Col>
			</Grid>
			<SimpleGrid cols={2}>
				<Card withBorder>card</Card>
				<Badge>badge</Badge>
			</SimpleGrid>
			<Progress value={step * 20} />
			<RingProgress sections={[{ value: step * 20, color: "blue" }]} />
			<Timeline active={step}>
				<Timeline.Item title="t1" />
				<Timeline.Item title="t2" />
			</Timeline>
			<Alert title="alert" withCloseButton>
				text
			</Alert>
			<Notification title="note" />
			<Avatar name="Ann Bee" color="initials" />
			<Indicator label={step}>
				<Kbd>K</Kbd>
			</Indicator>
			<Spoiler maxHeight={10} showLabel="more" hideLabel="less">
				<p>1</p>
				<p>2</p>
			</Spoiler>
			<ScrollArea h={50}>
				<p>scroll</p>
			</ScrollArea>
			<CopyButton value="x">{({ copied, copy }) => <UnstyledButton onClick={copy}>{String(copied)}</UnstyledButton>}</CopyButton>
			<Affix position={{ bottom: 5, right: 5 }}>affix</Affix>
			<List>
				<List.Item>item</List.Item>
			</List>
			<Title order={2}>title</Title>
			<Text c="dimmed" truncate>
				text
			</Text>
			<Code block>code</Code>
			<Divider label="or" />
			<Loader type="dots" />
			{open === "never" && <Overlay />}
		</MantineProvider>
	);
};
export const steps = [
	{ click: "#scheme" },
	{ click: "#own" },
	{ click: "text=option q" },
	{ click: "#modal" },
	{ type: "ab" },
	{ key: "Escape" },
	{ click: "#drawer" },
	{ key: "Escape" },
	{ click: "#dialog" },
	{ click: "#wait" },
	{ send: "text=menu" },
	{ key: "ArrowDown" },
	{ key: "Enter" },
	{ send: "text=pop" },
	{ key: "Escape" },
	{ send: "#acc" },
	{ send: "[role=tab]:has-text('two')" },
	{ send: "text=s2" },
	{ send: "button:text-is('10')" },
	{ send: "#nav" },
	{ send: "text=root" },
	{ send: "button:text-is('more')" },
];
export const wait = 600;
