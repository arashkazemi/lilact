import { useState } from "react";
import { PrimeReactProvider } from "@primereact/core";
import { Button } from "primereact/button";
import { Dialog } from "primereact/dialog";
import { InputText } from "primereact/inputtext";
import { Tabs } from "primereact/tabs";

export const App = () => {
	const [text, setText] = useState("");
	return (
		<PrimeReactProvider>
			<InputText id="i" value={text} onChange={event => setText(event.target.value)} />
			<Button onClick={() => setText(`${text}!`)}>{text || "empty"}</Button>
			<Dialog.Root>
				<Dialog.Trigger>open</Dialog.Trigger>
				<Dialog.Portal>
					<Dialog.Popup>
						<Dialog.Title>title</Dialog.Title>
						<Dialog.Close>close</Dialog.Close>
					</Dialog.Popup>
				</Dialog.Portal>
			</Dialog.Root>
			<Tabs.Root defaultValue="a">
				<Tabs.List>
					<Tabs.Tab value="a">A</Tabs.Tab>
					<Tabs.Tab value="b">B</Tabs.Tab>
				</Tabs.List>
				<Tabs.Panels>
					<Tabs.Panel value="a">1</Tabs.Panel>
					<Tabs.Panel value="b">2</Tabs.Panel>
				</Tabs.Panels>
			</Tabs.Root>
		</PrimeReactProvider>
	);
};

export const steps = [{ fill: "#i", text: "x" }, { click: "text=x" }, { click: "text=B" }, { click: "text=open" }, { key: "Escape" }];
