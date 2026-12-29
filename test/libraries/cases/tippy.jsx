import { useState } from "react";
import Tippy, { useSingleton } from "@tippyjs/react";
export const App = () => {
	const [on, set] = useState(false);
	const [source, target] = useSingleton();
	return (
		<div style={{ padding: 100 }}>
			<Tippy content="hello" duration={0} delay={0}>
				<button id="a">a</button>
			</Tippy>
			<Tippy content={<b>shown</b>} visible={on} duration={0}>
				<button id="b" onClick={() => set(!on)}>
					b
				</button>
			</Tippy>
			<Tippy singleton={source} duration={0} />
			<Tippy content="one" singleton={target}>
				<i id="c">c</i>
			</Tippy>
		</div>
	);
};
export const steps = [{ hover: "#a" }, { click: "#b" }, { click: "#b" }, { hover: "#c" }];
export const wait = 700;
