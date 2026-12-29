import { useState } from "react";
import {
	Menu,
	MenuButton,
	MenuItems,
	MenuItem,
	Dialog,
	DialogPanel,
	Listbox,
	ListboxButton,
	ListboxOptions,
	ListboxOption,
	Switch,
	Disclosure,
	DisclosureButton,
	DisclosurePanel,
	Combobox,
	ComboboxInput,
	ComboboxOptions,
	ComboboxOption,
} from "@headlessui/react";

export const App = () => {
	const [v, s] = useState("a");
	const [o, so] = useState(false);
	const [q, sq] = useState("");
	return (
		<>
			<Menu>
				<MenuButton id="m">m</MenuButton>
				<MenuItems>
					<MenuItem>
						<a id="mi">i</a>
					</MenuItem>
				</MenuItems>
			</Menu>
			<Listbox value={v} onChange={s}>
				<ListboxButton id="l">{v}</ListboxButton>
				<ListboxOptions>
					<ListboxOption value="a">a</ListboxOption>
					<ListboxOption id="lb" value="b">
						b
					</ListboxOption>
				</ListboxOptions>
			</Listbox>
			<button id="b" onClick={() => so(true)}>
				o
			</button>
			<Dialog open={o} onClose={() => so(false)}>
				<DialogPanel>
					<button>in</button>
				</DialogPanel>
			</Dialog>
			<Disclosure>
				<DisclosureButton id="d">d</DisclosureButton>
				<DisclosurePanel>p</DisclosurePanel>
			</Disclosure>
		</>
	);
};

export const steps = [
	{ click: "#m" },
	{ click: "[role=menuitem]" },
	{ click: "#l" },
	{ click: "[role=option]:last-child" },
	{ click: "#d" },
	{ click: "#b" },
	{ key: "Escape" },
];
