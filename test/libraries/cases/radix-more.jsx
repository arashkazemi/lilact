import { useState } from "react";
import {
	AlertDialog,
	AspectRatio,
	Avatar,
	Dialog,
	Direction,
	DropdownMenu,
	Form,
	Portal,
	ScrollArea,
	Select,
	Separator,
	Slot,
	Tabs,
	Toast,
	Toggle,
	VisuallyHidden,
	unstable_PasswordToggleField as PasswordToggleField,
} from "radix-ui";
import { forwardRef } from "react";
const Button = forwardRef(({ asChild, ...props }, ref) => {
	const Part = asChild ? Slot.Root : "button";
	return <Part {...props} ref={ref} data-own="" />;
});
export const App = () => {
	const [open, set] = useState(false);
	const [choice, choose] = useState("a");
	const [on, setOn] = useState(false);
	const [text, setText] = useState("");
	const [toast, setToast] = useState(false);
	return (
		<Toast.Provider duration={5000}>
			<Direction.Provider dir="ltr">
				<Dialog.Root open={open} onOpenChange={set}>
					<Dialog.Trigger asChild>
						<Button id="dialog">dialog</Button>
					</Dialog.Trigger>
					<Dialog.Portal>
						<Dialog.Overlay />
						<Dialog.Content
							onOpenAutoFocus={event => {
								event.preventDefault();
								document.querySelector("#second").focus();
							}}
						>
							<Dialog.Title>title</Dialog.Title>
							<Dialog.Description>about</Dialog.Description>
							<input id="first" />
							<input id="second" />
							<AlertDialog.Root>
								<AlertDialog.Trigger id="alert">delete</AlertDialog.Trigger>
								<AlertDialog.Portal>
									<AlertDialog.Overlay />
									<AlertDialog.Content>
										<AlertDialog.Title>sure?</AlertDialog.Title>
										<AlertDialog.Description>really</AlertDialog.Description>
										<AlertDialog.Cancel id="cancel">no</AlertDialog.Cancel>
										<AlertDialog.Action id="action" onClick={() => setText("deleted")}>
											yes
										</AlertDialog.Action>
									</AlertDialog.Content>
								</AlertDialog.Portal>
							</AlertDialog.Root>
							<Select.Root>
								<Select.Trigger id="select">
									<Select.Value placeholder="pick" />
								</Select.Trigger>
								<Select.Portal>
									<Select.Content position="popper">
										<Select.Viewport>
											<Select.Group>
												<Select.Label>group</Select.Label>
												{["x", "y"].map(x => (
													<Select.Item key={x} value={x}>
														<Select.ItemText>item {x}</Select.ItemText>
													</Select.Item>
												))}
											</Select.Group>
										</Select.Viewport>
									</Select.Content>
								</Select.Portal>
							</Select.Root>
							<Dialog.Close id="close">close</Dialog.Close>
						</Dialog.Content>
					</Dialog.Portal>
				</Dialog.Root>
				<p>{text}</p>
				<DropdownMenu.Root>
					<DropdownMenu.Trigger asChild>
						<Button id="menu">menu</Button>
					</DropdownMenu.Trigger>
					<DropdownMenu.Portal>
						<DropdownMenu.Content loop>
							<DropdownMenu.Item onSelect={() => setText("new")}>New</DropdownMenu.Item>
							<DropdownMenu.CheckboxItem checked={on} onCheckedChange={setOn} onSelect={event => event.preventDefault()}>
								<DropdownMenu.ItemIndicator>v</DropdownMenu.ItemIndicator>Show
							</DropdownMenu.CheckboxItem>
							<DropdownMenu.RadioGroup value={choice} onValueChange={choose}>
								<DropdownMenu.RadioItem value="a">A</DropdownMenu.RadioItem>
								<DropdownMenu.RadioItem value="b">B</DropdownMenu.RadioItem>
							</DropdownMenu.RadioGroup>
							<DropdownMenu.Sub>
								<DropdownMenu.SubTrigger>More</DropdownMenu.SubTrigger>
								<DropdownMenu.Portal>
									<DropdownMenu.SubContent>
										<DropdownMenu.Item onSelect={() => setText("deep")}>Deep</DropdownMenu.Item>
									</DropdownMenu.SubContent>
								</DropdownMenu.Portal>
							</DropdownMenu.Sub>
						</DropdownMenu.Content>
					</DropdownMenu.Portal>
				</DropdownMenu.Root>
				<b>
					{choice} {String(on)}
				</b>
				<Form.Root
					onSubmit={event => {
						event.preventDefault();
						setText("sent");
					}}
				>
					<Form.Field name="mail">
						<Form.Label>mail</Form.Label>
						<Form.Control type="email" required id="mail" />
						<Form.Message match="valueMissing">needed</Form.Message>
						<Form.Message match="typeMismatch">not a mail</Form.Message>
						<Form.Message match={value => value.endsWith("x.com")}>not this one</Form.Message>
					</Form.Field>
					<Form.Submit id="send">send</Form.Submit>
				</Form.Root>
				<Tabs.Root defaultValue="1" activationMode="manual">
					<Tabs.List>
						<Tabs.Trigger id="tab-1" value="1">
							one
						</Tabs.Trigger>
						<Tabs.Trigger value="2">two</Tabs.Trigger>
					</Tabs.List>
					<Tabs.Content value="1">first</Tabs.Content>
					<Tabs.Content value="2" forceMount>
						second
					</Tabs.Content>
				</Tabs.Root>
				<Toggle.Root id="toggle">toggle</Toggle.Root>
				<Avatar.Root>
					<Avatar.Image src="/none.png" />
					<Avatar.Fallback>AB</Avatar.Fallback>
				</Avatar.Root>
				<AspectRatio.Root ratio={2}>ratio</AspectRatio.Root>
				<Separator.Root decorative />
				<VisuallyHidden.Root>hidden</VisuallyHidden.Root>
				<PasswordToggleField.Root>
					<PasswordToggleField.Input id="pass" />
					<PasswordToggleField.Toggle id="eye">
						<PasswordToggleField.Icon visible={<i>o</i>} hidden={<i>-</i>} />
					</PasswordToggleField.Toggle>
				</PasswordToggleField.Root>
				<ScrollArea.Root type="always" style={{ height: 50, width: 100 }}>
					<ScrollArea.Viewport style={{ height: 50 }}>
						<p style={{ height: 200 }}>long</p>
					</ScrollArea.Viewport>
					<ScrollArea.Scrollbar>
						<ScrollArea.Thumb />
					</ScrollArea.Scrollbar>
				</ScrollArea.Root>
				<Portal.Root>in the body</Portal.Root>
				<button id="toast" onClick={() => setToast(true)}>
					toast
				</button>
				<Toast.Root open={toast} onOpenChange={setToast}>
					<Toast.Title>saved</Toast.Title>
					<Toast.Close id="toast-close">x</Toast.Close>
				</Toast.Root>
				<Toast.Viewport />
			</Direction.Provider>
		</Toast.Provider>
	);
};
export const steps = [
	{ click: "#dialog" },
	{ key: "Tab" },
	{ click: "#alert" },
	{ click: "#cancel" },
	{ click: "#alert" },
	{ click: "#action" },
	{ focus: "#select" },
	{ key: "ArrowDown" },
	{ key: "ArrowDown" },
	{ key: "Enter" },
	{ click: "#close" },
	{ click: "#menu" },
	{ key: "ArrowDown" },
	{ key: "ArrowDown" },
	{ key: "Space" },
	{ click: "[role=menuitemradio]:has-text('B')" },
	{ click: "#menu" },
	{ key: "End" },
	{ key: "ArrowRight" },
	{ key: "Enter" },
	{ click: "#send" },
	{ fill: "#mail", text: "a@x.com" },
	{ click: "#send" },
	{ fill: "#mail", text: "a@y.com" },
	{ click: "#send" },
	{ focus: "#tab-1" },
	{ key: "ArrowRight" },
	{ key: "Enter" },
	{ click: "#toggle" },
	{ fill: "#pass", text: "secret" },
	{ click: "#eye" },
	{ click: "#toast" },
	{ click: "#toast-close" },
];
export const wait = 350;
