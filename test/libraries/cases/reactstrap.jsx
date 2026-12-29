import { useState } from "react";
import { Button, Modal, ModalBody, Collapse, UncontrolledDropdown, DropdownToggle, DropdownMenu, DropdownItem } from "reactstrap";

export const App = () => {
	const [o, s] = useState(false);
	const [c, sc] = useState(false);
	return (
		<>
			<Button id="b" onClick={() => s(!o)}>
				o
			</Button>
			<Modal isOpen={o} toggle={() => s(!o)} fade={false}>
				<ModalBody>x</ModalBody>
			</Modal>
			<Button id="c" onClick={() => sc(!c)}>
				c
			</Button>
			<Collapse isOpen={c}>col</Collapse>
		</>
	);
};

export const steps = [{ click: "#c" }, { click: "#b" }, { key: "Escape" }];
