import { useState } from "react";
import { Dropdown, Modal, Overlay } from "react-overlays";
import { useRef } from "react";
export const App = () => {
	const [open, set] = useState("");
	const ref = useRef(null);
	return (
		<>
			<button id="modal" onClick={() => set("modal")}>
				modal
			</button>
			<button id="over" ref={ref} onClick={() => set("over")}>
				overlay
			</button>
			<Modal show={open === "modal"} onHide={() => set("")} renderBackdrop={props => <div {...props} />}>
				<p>modal</p>
			</Modal>
			<Overlay show={open === "over"} rootClose onHide={() => set("")} target={ref} placement="bottom">
				{({ props }) => <div {...props}>overlay</div>}
			</Overlay>
		</>
	);
};
export const steps = [{ click: "#modal" }, { key: "Escape" }, { click: "#over" }, { clickAt: [500, 500] }];
