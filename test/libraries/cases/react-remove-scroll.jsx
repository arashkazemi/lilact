import { useState } from "react";
import { RemoveScroll } from "react-remove-scroll";
export const App = () => {
	const [on, set] = useState(false);
	return (
		<>
			<button onClick={() => set(!on)}>toggle</button>
			<RemoveScroll enabled={on} allowPinchZoom>
				<p>content</p>
			</RemoveScroll>
			<div style={{ height: 3000 }} />
		</>
	);
};
export const steps = [{ click: "button" }, { click: "button" }];
