import { Theme, Button, DropdownMenu, Checkbox, Tabs, Slider, Switch } from "@radix-ui/themes";

export const App = () => (
	<Theme>
		<DropdownMenu.Root>
			<DropdownMenu.Trigger>
				<Button id="b">o</Button>
			</DropdownMenu.Trigger>
			<DropdownMenu.Content>
				<DropdownMenu.Item id="i">one</DropdownMenu.Item>
				<DropdownMenu.Sub>
					<DropdownMenu.SubTrigger id="s">more</DropdownMenu.SubTrigger>
					<DropdownMenu.SubContent>
						<DropdownMenu.Item>two</DropdownMenu.Item>
					</DropdownMenu.SubContent>
				</DropdownMenu.Sub>
			</DropdownMenu.Content>
		</DropdownMenu.Root>
		<Switch id="w" />
		<Slider defaultValue={[20]} />
	</Theme>
);

export const steps = [{ click: "#w" }, { click: "#b" }, { hover: "#s" }, { key: "Escape" }];
