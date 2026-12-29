import { useState } from "react";
import { FocusTrap } from "focus-trap-react";
export const App = () => {
	const [on, set] = useState(false);
	return (
		<>
			<button id="on" onClick={() => set(true)}>
				on
			</button>
			<input id="out" />
			<FocusTrap active={on} focusTrapOptions={{ onDeactivate: () => set(false) }}>
				<div>
					<input id="a" />
					<button id="off" onClick={() => set(false)}>
						off
					</button>
				</div>
			</FocusTrap>
		</>
	);
};
export const steps = [{ click: "#on" }, { key: "Tab" }, { key: "Tab" }, { key: "Escape" }];
