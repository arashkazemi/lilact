import { Drawer } from "vaul";

export const App = () => (
	<Drawer.Root>
		<Drawer.Trigger id="b">o</Drawer.Trigger>
		<Drawer.Portal>
			<Drawer.Overlay />
			<Drawer.Content>
				<Drawer.Title>t</Drawer.Title>
				<Drawer.Description>d</Drawer.Description>
				<Drawer.Close id="c">x</Drawer.Close>
			</Drawer.Content>
		</Drawer.Portal>
	</Drawer.Root>
);

export const steps = [{ click: "#b" }, { click: "#c" }];
export const wait = 800; // it has longer animations
