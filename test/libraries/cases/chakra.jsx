import { ChakraProvider, defaultSystem, Button, Dialog, Portal, Input, Checkbox, Tabs } from "@chakra-ui/react";

export const App = () => (
	<ChakraProvider value={defaultSystem}>
		<Dialog.Root>
			<Dialog.Trigger asChild>
				<Button id="b">o</Button>
			</Dialog.Trigger>
			<Portal>
				<Dialog.Backdrop />
				<Dialog.Positioner>
					<Dialog.Content>
						<Dialog.Body>body</Dialog.Body>
						<Dialog.CloseTrigger id="c">x</Dialog.CloseTrigger>
					</Dialog.Content>
				</Dialog.Positioner>
			</Portal>
		</Dialog.Root>
		<Tabs.Root defaultValue="a">
			<Tabs.List>
				<Tabs.Trigger value="a" id="ta">
					A
				</Tabs.Trigger>
				<Tabs.Trigger value="b" id="tb">
					B
				</Tabs.Trigger>
			</Tabs.List>
			<Tabs.Content value="a">ca</Tabs.Content>
			<Tabs.Content value="b">cb</Tabs.Content>
		</Tabs.Root>
		<Input />
	</ChakraProvider>
);

export const steps = [{ click: "#tb" }, { click: "#b" }, { key: "Escape" }];
