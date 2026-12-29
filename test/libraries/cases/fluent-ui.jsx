import {
	FluentProvider,
	webLightTheme,
	Button,
	Dialog,
	DialogTrigger,
	DialogSurface,
	DialogBody,
	DialogTitle,
	Checkbox,
	Input,
	Menu,
	MenuTrigger,
	MenuPopover,
	MenuList,
	MenuItem,
} from "@fluentui/react-components";

export const App = () => (
	<FluentProvider theme={webLightTheme}>
		<Dialog>
			<DialogTrigger>
				<Button id="b">o</Button>
			</DialogTrigger>
			<DialogSurface>
				<DialogBody>
					<DialogTitle>t</DialogTitle>
				</DialogBody>
			</DialogSurface>
		</Dialog>
		<Menu>
			<MenuTrigger>
				<Button id="m">m</Button>
			</MenuTrigger>
			<MenuPopover>
				<MenuList>
					<MenuItem id="mi">i</MenuItem>
				</MenuList>
			</MenuPopover>
		</Menu>
		<Checkbox label="c" />
	</FluentProvider>
);

export const steps = [{ click: "#m" }, { click: "#mi" }, { click: "#b" }, { key: "Escape" }];
