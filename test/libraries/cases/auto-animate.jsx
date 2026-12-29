import { useState } from "react";
import { useAutoAnimate } from "@formkit/auto-animate/react";

export const App = () => {
	const [p] = useAutoAnimate();
	const [l, s] = useState([1, 2]);
	return (
		<>
			<button id="b" onClick={() => s([3, ...l])}>
				x
			</button>
			<ul ref={p}>
				{l.map(x => (
					<li key={x}>{x}</li>
				))}
			</ul>
		</>
	);
};

export const steps = [{ click: "#b" }];
