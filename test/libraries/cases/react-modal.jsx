import { useState } from "react";
import M from "react-modal";

M.setAppElement("#app");
export const App = () => {
	const [o, s] = useState(false);
	return (
		<>
			<button id="b" onClick={() => s(true)}>
				o
			</button>
			<M isOpen={o} onRequestClose={() => s(false)}>
				<button id="c">in</button>
			</M>
		</>
	);
};

export const steps = [{ click: "#b" }, { key: "Escape" }, { click: "#b" }];
