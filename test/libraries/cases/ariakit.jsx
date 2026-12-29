import { useState } from "react";
import {
	Button,
	Dialog,
	useDialogStore,
	MenuProvider,
	MenuButton,
	Menu,
	MenuItem,
	ComboboxProvider,
	Combobox,
	ComboboxPopover,
	ComboboxItem,
} from "@ariakit/react";

export const App = () => {
	const d = useDialogStore();
	const [n, s] = useState(0);
	return (
		<>
			<Button id="b" onClick={d.show}>
				o
			</Button>
			<Dialog store={d}>
				dlg<button>q</button>
			</Dialog>
			<MenuProvider>
				<MenuButton id="m">menu</MenuButton>
				<Menu>
					<MenuItem id="mi" onClick={() => s(n + 1)}>
						i{n}
					</MenuItem>
				</Menu>
			</MenuProvider>
			<ComboboxProvider>
				<Combobox id="cb" />
				<ComboboxPopover sameWidth>
					<ComboboxItem value="apple" />
					<ComboboxItem value="banana" />
				</ComboboxPopover>
			</ComboboxProvider>
		</>
	);
};

export const steps = [
	{ click: "#b" },
	{ key: "Escape" },
	{ click: "#m" },
	{ click: "#mi" },
	{ fill: "#cb", text: "a" },
	{ key: "ArrowDown" },
	{ key: "Enter" },
];
