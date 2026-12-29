import { useState } from "react";
import {
	Accordion,
	Checkbox,
	Collapsible,
	ContextMenu,
	HoverCard,
	Label,
	Menubar,
	NavigationMenu,
	Popover,
	Progress,
	RadioGroup,
	ScrollArea,
	Select,
	Slider,
	Switch,
	Toast,
	ToggleGroup,
	Toolbar,
	Tooltip,
	unstable_OneTimePasswordField as OneTimePasswordField,
} from "radix-ui";
export const App = () => {
	const [open, setOpen] = useState(false);
	return (
		<Tooltip.Provider delayDuration={0}>
			<Toast.Provider>
				<Accordion.Root type="single" collapsible>
					{["a", "b"].map(x => (
						<Accordion.Item key={x} value={x}>
							<Accordion.Trigger id={"acc-" + x}>{x}</Accordion.Trigger>
							<Accordion.Content>content {x}</Accordion.Content>
						</Accordion.Item>
					))}
				</Accordion.Root>
				<Label.Root htmlFor="check">label</Label.Root>
				<Checkbox.Root id="check">
					<Checkbox.Indicator>yes</Checkbox.Indicator>
				</Checkbox.Root>
				<Switch.Root id="switch">
					<Switch.Thumb />
				</Switch.Root>
				<RadioGroup.Root defaultValue="1">
					{["1", "2"].map(x => (
						<RadioGroup.Item key={x} id={"radio-" + x} value={x}>
							<RadioGroup.Indicator>on</RadioGroup.Indicator>
						</RadioGroup.Item>
					))}
				</RadioGroup.Root>
				<ToggleGroup.Root type="multiple">
					<ToggleGroup.Item id="bold" value="b">
						B
					</ToggleGroup.Item>
					<ToggleGroup.Item value="i">I</ToggleGroup.Item>
				</ToggleGroup.Root>
				<Collapsible.Root>
					<Collapsible.Trigger id="collapse">more</Collapsible.Trigger>
					<Collapsible.Content>hidden text</Collapsible.Content>
				</Collapsible.Root>
				<Slider.Root defaultValue={[30]} style={{ position: "relative", display: "block", width: 200, height: 20 }}>
					<Slider.Track>
						<Slider.Range />
					</Slider.Track>
					<Slider.Thumb id="thumb" />
				</Slider.Root>
				<Progress.Root value={40}>
					<Progress.Indicator />
				</Progress.Root>
				<Select.Root defaultValue="x">
					<Select.Trigger id="select">
						<Select.Value />
					</Select.Trigger>
					<Select.Portal>
						<Select.Content>
							<Select.Viewport>
								{["x", "y", "z"].map(x => (
									<Select.Item key={x} value={x}>
										<Select.ItemText>item {x}</Select.ItemText>
									</Select.Item>
								))}
							</Select.Viewport>
						</Select.Content>
					</Select.Portal>
				</Select.Root>
				<Popover.Root>
					<Popover.Trigger id="popover">popover</Popover.Trigger>
					<Popover.Portal>
						<Popover.Content>
							<input id="inner" />
							<Popover.Close>close</Popover.Close>
						</Popover.Content>
					</Popover.Portal>
				</Popover.Root>
				<Tooltip.Root>
					<Tooltip.Trigger id="tip">tip</Tooltip.Trigger>
					<Tooltip.Portal>
						<Tooltip.Content>tooltip</Tooltip.Content>
					</Tooltip.Portal>
				</Tooltip.Root>
				<HoverCard.Root openDelay={0} closeDelay={0}>
					<HoverCard.Trigger id="card" href="#">
						card
					</HoverCard.Trigger>
					<HoverCard.Portal>
						<HoverCard.Content>card content</HoverCard.Content>
					</HoverCard.Portal>
				</HoverCard.Root>
				<Menubar.Root>
					<Menubar.Menu>
						<Menubar.Trigger id="file">File</Menubar.Trigger>
						<Menubar.Portal>
							<Menubar.Content>
								<Menubar.Item>New</Menubar.Item>
								<Menubar.Sub>
									<Menubar.SubTrigger>Share</Menubar.SubTrigger>
									<Menubar.Portal>
										<Menubar.SubContent>
											<Menubar.Item>Mail</Menubar.Item>
										</Menubar.SubContent>
									</Menubar.Portal>
								</Menubar.Sub>
							</Menubar.Content>
						</Menubar.Portal>
					</Menubar.Menu>
					<Menubar.Menu>
						<Menubar.Trigger>Edit</Menubar.Trigger>
						<Menubar.Portal>
							<Menubar.Content>
								<Menubar.Item>Undo</Menubar.Item>
							</Menubar.Content>
						</Menubar.Portal>
					</Menubar.Menu>
				</Menubar.Root>
				<NavigationMenu.Root>
					<NavigationMenu.List>
						<NavigationMenu.Item>
							<NavigationMenu.Trigger id="nav">nav</NavigationMenu.Trigger>
							<NavigationMenu.Content>nav content</NavigationMenu.Content>
						</NavigationMenu.Item>
					</NavigationMenu.List>
					<NavigationMenu.Viewport />
				</NavigationMenu.Root>
				<ContextMenu.Root>
					<ContextMenu.Trigger id="context">right click</ContextMenu.Trigger>
					<ContextMenu.Portal>
						<ContextMenu.Content>
							<ContextMenu.CheckboxItem checked>checked</ContextMenu.CheckboxItem>
						</ContextMenu.Content>
					</ContextMenu.Portal>
				</ContextMenu.Root>
				<Toolbar.Root>
					<Toolbar.Button id="toast" onClick={() => setOpen(true)}>
						toast
					</Toolbar.Button>
					<Toolbar.Link href="#">link</Toolbar.Link>
				</Toolbar.Root>
				<Toast.Root open={open} onOpenChange={setOpen}>
					<Toast.Title>saved</Toast.Title>
					<Toast.Close id="toast-close">x</Toast.Close>
				</Toast.Root>
				<Toast.Viewport />
				<OneTimePasswordField.Root id="otp">
					<OneTimePasswordField.Input />
					<OneTimePasswordField.Input />
					<OneTimePasswordField.HiddenInput />
				</OneTimePasswordField.Root>
				<ScrollArea.Root style={{ height: 40, width: 100 }}>
					<ScrollArea.Viewport>
						<p style={{ height: 200 }}>long</p>
					</ScrollArea.Viewport>
					<ScrollArea.Scrollbar orientation="vertical">
						<ScrollArea.Thumb />
					</ScrollArea.Scrollbar>
				</ScrollArea.Root>
			</Toast.Provider>
		</Tooltip.Provider>
	);
};
export const steps = [
	{ click: "#acc-a" },
	{ click: "#acc-b" },
	{ click: "#check" },
	{ click: "#switch" },
	{ click: "#radio-2" },
	{ click: "#bold" },
	{ click: "#collapse" },
	{ focus: "#thumb" },
	{ key: "ArrowRight" },
	{ key: "End" },
	{ focus: "#select" },
	{ key: "Enter" },
	{ key: "ArrowDown" },
	{ key: "Enter" },
	{ click: "#popover" },
	{ type: "abc" },
	{ key: "Escape" },
	{ hover: "#tip" },
	{ hover: "#card" },
	{ moveTo: [900, 700] },
	{ click: "#file" },
	{ key: "ArrowDown" },
	{ key: "ArrowDown" },
	{ key: "ArrowRight" },
	{ key: "Escape" },
	{ click: "#nav" },
	{ key: "Escape" },
	{ rightClick: "#context" },
	{ key: "Escape" },
	{ click: "#toast" },
	{ click: "#toast-close" },
	{ focus: "#otp input" },
	{ type: "12" },
];
