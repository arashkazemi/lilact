import { Dialog } from "@base-ui/react/dialog";
import { Menu } from "@base-ui/react/menu";
import { Select } from "@base-ui/react/select";
import { Tabs } from "@base-ui/react/tabs";
import { Accordion } from "@base-ui/react/accordion";

export const App = () => (
	<>
		<Dialog.Root>
			<Dialog.Trigger id="b">o</Dialog.Trigger>
			<Dialog.Portal>
				<Dialog.Popup>
					<Dialog.Title>t</Dialog.Title>
					<Dialog.Close id="c">x</Dialog.Close>
				</Dialog.Popup>
			</Dialog.Portal>
		</Dialog.Root>
		<Tabs.Root defaultValue="1">
			<Tabs.List>
				<Tabs.Tab value="1">1</Tabs.Tab>
				<Tabs.Tab id="t2" value="2">
					2
				</Tabs.Tab>
			</Tabs.List>
			<Tabs.Panel value="1">x</Tabs.Panel>
			<Tabs.Panel value="2">y</Tabs.Panel>
		</Tabs.Root>
		<Accordion.Root>
			<Accordion.Item value="a">
				<Accordion.Trigger id="a">a</Accordion.Trigger>
				<Accordion.Panel>pa</Accordion.Panel>
			</Accordion.Item>
		</Accordion.Root>
		<Menu.Root>
			<Menu.Trigger id="m">m</Menu.Trigger>
			<Menu.Portal>
				<Menu.Positioner>
					<Menu.Popup>
						<Menu.Item id="mi">i</Menu.Item>
					</Menu.Popup>
				</Menu.Positioner>
			</Menu.Portal>
		</Menu.Root>
	</>
);

export const steps = [{ click: "#t2" }, { click: "#a" }, { click: "#m" }, { click: "#mi" }, { click: "#b" }, { key: "Escape" }];
