import { useState } from "react";
import FocusLock, { AutoFocusInside } from "react-focus-lock";
export const App = () => {
	const [on, set] = useState(false);
	return (
		<>
			<button id="a" onClick={() => set(true)}>
				open
			</button>
			{on && (
				<FocusLock returnFocus>
					<input id="i" />
					<AutoFocusInside>
						<button id="b" onClick={() => set(false)}>
							close
						</button>
					</AutoFocusInside>
				</FocusLock>
			)}
			<input id="out" />
		</>
	);
};
export const steps = [{ click: "#a" }, { key: "Tab" }, { key: "Tab" }, { click: "#b" }];
