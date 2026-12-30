import { useState } from "react";
import * as ui from "@wordpress/ui";

const { Badge, Button, Checkbox, Input, Tabs, Stack, Tooltip, Collapsible, Dialog, Switch } = ui;
export const App = () => {
	const [n, set] = useState(0);
	return <Stack direction="column" gap="md">
		<Button onClick={() => set(x => x + 1)}>more</Button>
		<Badge>{`n ${n}`}</Badge>
		<Input placeholder="write"/>
		<Tabs.Root defaultValue="a"><Tabs.List><Tabs.Tab value="a">A</Tabs.Tab><Tabs.Tab value="b">B</Tabs.Tab></Tabs.List><Tabs.Panel value="a">1</Tabs.Panel><Tabs.Panel value="b">2</Tabs.Panel></Tabs.Root>
		<Collapsible.Root><Collapsible.Trigger>col</Collapsible.Trigger><Collapsible.Panel>lapsed</Collapsible.Panel></Collapsible.Root>
		<Dialog.Root><Dialog.Trigger>dialog</Dialog.Trigger><Dialog.Popup><Dialog.Header><Dialog.Title>Title</Dialog.Title><Dialog.CloseIconButton/></Dialog.Header>body</Dialog.Popup></Dialog.Root>
	</Stack>;
};
export const steps = [{ send: "button" }, { send: "[role=tab]:nth-child(2)" }, { send: "text=col" }, { send: "text=dialog" }, { key: "Escape" }];
