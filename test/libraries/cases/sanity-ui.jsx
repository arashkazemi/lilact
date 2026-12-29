import { useState } from "react";
import { Box, Button, Card, Checkbox, Dialog, Flex, Stack, Text, TextInput, ThemeProvider } from "@sanity/ui";
import { Menu, MenuButton, MenuItem } from "@sanity/ui/menu";
import { buildTheme } from "@sanity/ui/theme";
const theme = buildTheme();
export const App = () => {
	const [open, set] = useState(false);
	const [text, setText] = useState("");
	return (
		<ThemeProvider theme={theme}>
			<Card padding={4}>
				<Stack>
					<TextInput id="text" value={text} onChange={event => setText(event.currentTarget.value)} />
					<Flex>
						<Button id="open" text="open" onClick={() => set(true)} />
						<Checkbox id="check" />
					</Flex>
					<MenuButton
						id="menu"
						button={<Button text="menu" />}
						menu={
							<Menu>
								<MenuItem text="one" />
								<MenuItem text="two" />
							</Menu>
						}
					/>
					<Text>{text}</Text>
				</Stack>
			</Card>
			{open && (
				<Dialog id="dialog" header="title" onClose={() => set(false)}>
					<Box padding={3}>content</Box>
				</Dialog>
			)}
		</ThemeProvider>
	);
};
export const steps = [
	{ fill: "#text", text: "abc" },
	{ send: "#check" },
	{ send: "button:has-text(\"open\")" },
	{ key: "Escape" },
	{ focus: "#menu" },
	{ key: "Enter" },
	{ key: "ArrowDown" },
];
export const wait = 700;
