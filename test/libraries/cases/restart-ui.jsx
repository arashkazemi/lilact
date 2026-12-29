import { useState } from "react";
import { useRef } from "react";
import { Button, Dropdown, Modal, Overlay, Tabs, TabPanel, Nav, NavItem, useDropdownMenu, useDropdownToggle } from "@restart/ui";
const Toggle = () => {
	const [props] = useDropdownToggle();
	return (
		<button id="toggle" {...props}>
			drop
		</button>
	);
};
const Menu = () => {
	const [props, { show }] = useDropdownMenu({ offset: [0, 4] });
	return show ? (
		<div {...props}>
			<a href="#">item</a>
		</div>
	) : null;
};
export const App = () => {
	const [open, set] = useState("");
	const ref = useRef(null);
	return (
		<>
			<Button id="modal" onClick={() => set("modal")}>
				modal
			</Button>
			<Modal show={open === "modal"} onHide={() => set("")} renderBackdrop={x => <div {...x} />}>
				<p>inside</p>
			</Modal>
			<button id="over" ref={ref} onClick={() => set("over")}>
				over
			</button>
			<Overlay show={open === "over"} target={ref} rootClose onHide={() => set("")}>
				{x => <div {...x}>overlay</div>}
			</Overlay>
			<Dropdown>
				<Toggle />
				<Menu />
			</Dropdown>
			<Tabs defaultActiveKey="a">
				<Nav>
					<NavItem as="button" eventKey="a">
						A
					</NavItem>
					<NavItem as="button" id="b" eventKey="b">
						B
					</NavItem>
				</Nav>
				<TabPanel eventKey="a">1</TabPanel>
				<TabPanel eventKey="b">2</TabPanel>
			</Tabs>
		</>
	);
};
export const steps = [
	{ click: "#modal" },
	{ key: "Escape" },
	{ click: "#over" },
	{ clickAt: [600, 500] },
	{ click: "text=drop" },
	{ key: "Escape" },
	{ click: "[role=tab]:has-text('B')" },
];
