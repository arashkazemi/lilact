import { useState } from "react";
import {
	Accordion,
	AccordionDetails,
	AccordionSummary,
	Alert,
	Autocomplete,
	Avatar,
	Badge,
	Button,
	Checkbox,
	Chip,
	Dialog,
	DialogTitle,
	Drawer,
	FormControlLabel,
	LinearProgress,
	List,
	ListItemButton,
	Menu,
	MenuItem,
	Pagination,
	Radio,
	RadioGroup,
	Rating,
	Select,
	Slider,
	Snackbar,
	Stepper,
	Step,
	StepLabel,
	Switch,
	Tab,
	Table,
	TableBody,
	TableCell,
	TableRow,
	Tabs,
	TextField,
	ThemeProvider,
	ToggleButton,
	ToggleButtonGroup,
	Tooltip,
	createTheme,
} from "@mui/material";
export const App = () => {
	const [open, setOpen] = useState("");
	const [tab, setTab] = useState(0);
	const [anchor, setAnchor] = useState(null);
	const [mode, setMode] = useState("light");
	const close = () => setOpen("");
	return (
		<ThemeProvider theme={createTheme({ palette: { mode } })}>
			<Button id="mode" variant="contained" onClick={() => setMode(mode === "light" ? "dark" : "light")}>
				{mode}
			</Button>
			{["dialog", "drawer", "snack"].map(x => (
				<Button key={x} id={x} onClick={() => setOpen(x)}>
					{x}
				</Button>
			))}
			<Dialog open={open === "dialog"} onClose={close}>
				<DialogTitle>title</DialogTitle>
			</Dialog>
			<Drawer open={open === "drawer"} onClose={close}>
				<List>
					<ListItemButton>item</ListItemButton>
				</List>
			</Drawer>
			<Snackbar open={open === "snack"} message="saved" onClose={close} />
			<Button id="menu" onClick={event => setAnchor(event.currentTarget)}>
				menu
			</Button>
			<Menu anchorEl={anchor} open={Boolean(anchor)} onClose={() => setAnchor(null)}>
				<MenuItem onClick={() => setAnchor(null)}>one</MenuItem>
				<MenuItem>two</MenuItem>
			</Menu>
			<Tabs value={tab} onChange={(_, x) => setTab(x)}>
				<Tab label="a" />
				<Tab label="b" id="tab-b" />
			</Tabs>
			<TextField id="text" label="name" helperText="help" />
			<Select id="select" defaultValue={1}>
				<MenuItem value={1}>first</MenuItem>
				<MenuItem value={2}>second</MenuItem>
			</Select>
			<Autocomplete id="auto" options={["apple", "pear", "peach"]} renderInput={x => <TextField {...x} />} />
			<FormControlLabel control={<Checkbox id="check" />} label="check" />
			<Switch id="switch" />
			<RadioGroup defaultValue="x">
				<Radio value="x" />
				<Radio value="y" />
			</RadioGroup>
			<Slider aria-label="volume" defaultValue={30} />
			<Rating defaultValue={2} />
			<Accordion>
				<AccordionSummary id="accordion">more</AccordionSummary>
				<AccordionDetails>details</AccordionDetails>
			</Accordion>
			<Alert severity="info">info</Alert>
			<Badge badgeContent={4}>
				<Avatar>A</Avatar>
			</Badge>
			<Chip label="chip" onDelete={() => {}} />
			<LinearProgress variant="determinate" value={20} />
			<Pagination count={10} />
			<Stepper activeStep={1}>
				<Step>
					<StepLabel>1</StepLabel>
				</Step>
				<Step>
					<StepLabel>2</StepLabel>
				</Step>
			</Stepper>
			<Table>
				<TableBody>
					<TableRow>
						<TableCell>cell</TableCell>
					</TableRow>
				</TableBody>
			</Table>
			<ToggleButtonGroup>
				<ToggleButton value="b">B</ToggleButton>
			</ToggleButtonGroup>
			<Tooltip title="tip">
				<span id="tip">hover</span>
			</Tooltip>
		</ThemeProvider>
	);
};
export const steps = [
	{ click: "#mode" },
	{ click: "#dialog" },
	{ key: "Escape" },
	{ click: "#drawer" },
	{ key: "Escape" },
	{ click: "#snack" },
	{ click: "#menu" },
	{ key: "ArrowDown" },
	{ key: "Escape" },
	{ click: "#tab-b" },
	{ fill: "#text", text: "abc" },
	{ click: "#select" },
	{ key: "ArrowDown" },
	{ key: "Enter" },
	{ fill: "#auto", text: "pe" },
	{ key: "ArrowDown" },
	{ key: "Enter" },
	{ click: "#check" },
	{ click: "#switch" },
	{ focus: "input[type=range]" },
	{ key: "ArrowRight" },
	{ click: "#accordion" },
	{ click: "[aria-label='Go to page 3']" },
	{ hover: "#tip" },
];
export const wait = 900;
