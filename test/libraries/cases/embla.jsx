import { useState, useEffect } from "react";
import E from "embla-carousel-react";

export const App = () => {
	const [r, a] = E();
	const [i, s] = useState(0);
	useEffect(() => {
		a?.on("select", () => s(a.selectedScrollSnap()));
	}, [a]);
	return (
		<>
			<div ref={r} style={{ width: 100, overflow: "hidden" }}>
				<div style={{ display: "flex" }}>
					{[1, 2, 3].map(x => (
						<div key={x} style={{ flex: "0 0 100%" }}>
							{x}
						</div>
					))}
				</div>
			</div>
			<button onClick={() => a.scrollNext()}>n{i}</button>
		</>
	);
};

export const steps = [{ click: "button" }];
export const wait = 1500; // it has longer animations
