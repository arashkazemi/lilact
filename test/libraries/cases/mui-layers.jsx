import { useState } from "react";
import {
	Accordion,
	AccordionActions,
	AccordionDetails,
	AccordionSummary,
	AppBar,
	Avatar,
	AvatarGroup,
	Backdrop,
	Badge,
	BottomNavigation,
	BottomNavigationAction,
	Box,
	Button,
	ClickAwayListener,
	Collapse,
	CssBaseline,
	Dialog,
	DialogActions,
	DialogContent,
	DialogTitle,
	Drawer,
	Fade,
	Grow,
	IconButton,
	List,
	ListItemButton,
	ListItemText,
	Menu,
	MenuItem,
	MobileStepper,
	Popover,
	Popper,
	Slide,
	Snackbar,
	SpeedDial,
	SpeedDialAction,
	SwipeableDrawer,
	Tab,
	Tabs,
	ThemeProvider,
	Toolbar,
	Tooltip,
	Zoom,
	createTheme,
	useMediaQuery,
} from "@mui/material";
export const App = () => {
	const [open, setOpen] = useState("");
	const [anchor, setAnchor] = useState(null);
	const [tab, setTab] = useState(0);
	const [mode, setMode] = useState("light");
	const close = () => {
		setOpen("");
		setAnchor(null);
	};
	const isWide = useMediaQuery("(min-width:600px)");
	const show = x => event => {
		setAnchor(event.currentTarget);
		setOpen(x);
	};
	return (
		<ThemeProvider theme={createTheme({ palette: { mode } })}>
			<CssBaseline />
			<AppBar position="static">
				<Toolbar>
					<Badge badgeContent={tab + 1} color="error">
						<IconButton id="mode" onClick={() => setMode(mode === "light" ? "dark" : "light")}>
							{mode}
						</IconButton>
					</Badge>
					{String(isWide)}
				</Toolbar>
			</AppBar>
			{["dialog", "drawer", "swipe", "menu", "popover", "popper", "snack", "backdrop"].map(x => (
				<Button key={x} id={x} onClick={show(x)}>
					{x}
				</Button>
			))}
			<Dialog open={open === "dialog"} onClose={close} fullWidth>
				<DialogTitle>title</DialogTitle>
				<DialogContent>
					<input id="inner" autoFocus />
					<Button id="nested" onClick={event => setAnchor(event.currentTarget)}>
						nested
					</Button>
					<Popover
						open={Boolean(anchor) && open === "dialog" && anchor.id === "nested"}
						anchorEl={anchor}
						onClose={() => setAnchor(null)}
					>
						over the dialog
					</Popover>
				</DialogContent>
				<DialogActions>
					<Button id="ok" onClick={close}>
						ok
					</Button>
				</DialogActions>
			</Dialog>
			<Drawer anchor="right" open={open === "drawer"} onClose={close}>
				<List>
					<ListItemButton selected>
						<ListItemText primary="one" secondary="first" />
					</ListItemButton>
				</List>
			</Drawer>
			<SwipeableDrawer open={open === "swipe"} onOpen={() => {}} onClose={close}>
				<p>swipe</p>
			</SwipeableDrawer>
			<Menu open={open === "menu"} anchorEl={anchor} onClose={close}>
				<MenuItem onClick={close}>first</MenuItem>
				<MenuItem disabled>second</MenuItem>
				<MenuItem onClick={close}>third</MenuItem>
			</Menu>
			<Popover open={open === "popover"} anchorEl={anchor} onClose={close} anchorOrigin={{ vertical: "bottom", horizontal: "left" }}>
				<Box sx={{ p: 2 }}>popover text</Box>
			</Popover>
			<Popper open={open === "popper"} anchorEl={anchor} transition>
				{({ TransitionProps }) => (
					<Fade {...TransitionProps}>
						<div>popper text</div>
					</Fade>
				)}
			</Popper>
			<Snackbar
				open={open === "snack"}
				message="saved"
				onClose={close}
				action={
					<Button id="undo" onClick={close}>
						undo
					</Button>
				}
			/>
			<Backdrop open={open === "backdrop"} onClick={close} id="back">
				wait
			</Backdrop>
			<ClickAwayListener onClickAway={() => {}}>
				<div>
					<Tabs value={tab} onChange={(_event, x) => setTab(x)}>
						<Tab label="A" />
						<Tab label="B" />
						<Tab label="C" disabled />
					</Tabs>
				</div>
			</ClickAwayListener>
			{[Collapse, Zoom, Grow].map((X, i) => (
				<X key={i} in={tab === 1}>
					<p>moves {i}</p>
				</X>
			))}
			<Slide in={tab === 1} direction="up" mountOnEnter unmountOnExit>
				<p>slide</p>
			</Slide>
			<Accordion>
				<AccordionSummary id="acc">summary</AccordionSummary>
				<AccordionDetails>details</AccordionDetails>
				<AccordionActions>
					<Button>do</Button>
				</AccordionActions>
			</Accordion>
			<Tooltip title="help" enterDelay={0} arrow>
				<span id="tip">tip</span>
			</Tooltip>
			<AvatarGroup max={3}>
				{["A", "B", "C", "D"].map(x => (
					<Avatar key={x}>{x}</Avatar>
				))}
			</AvatarGroup>
			<MobileStepper steps={3} activeStep={tab} position="static" nextButton={<i>next</i>} backButton={<i>back</i>} />
			<BottomNavigation showLabels value={tab}>
				<BottomNavigationAction label="Home" />
				<BottomNavigationAction label="Me" />
			</BottomNavigation>
			<SpeedDial ariaLabel="dial" icon={<b>+</b>} sx={{ position: "fixed", bottom: 90, right: 16 }}>
				<SpeedDialAction icon={<b>c</b>} slotProps={{ tooltip: { title: "Copy" } }} />
			</SpeedDial>
		</ThemeProvider>
	);
};
export const steps = [
	{ click: "#mode" },
	{ click: "#dialog" },
	{ type: "abc" },
	{ click: "#nested" },
	{ key: "Escape" },
	{ click: "#ok" },
	{ click: "#drawer" },
	{ key: "Escape" },
	{ click: "#swipe" },
	{ key: "Escape" },
	{ click: "#menu" },
	{ key: "ArrowDown" },
	{ key: "Enter" },
	{ click: "#popover" },
	{ key: "Escape" },
	{ click: "#popper" },
	{ click: "#snack" },
	{ click: "#undo" },
	{ click: "#backdrop" },
	{ click: "#back" },
	{ click: "[role=tab]:has-text('B')" },
	{ click: "#acc" },
	{ click: "[role=tab]:has-text('A')" },
	{ focus: "#mode" },
	{ send: "[aria-label=dial]" },
];
export const wait = 600;
