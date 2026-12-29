import { useState } from "react";
import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
export const App = () => {
	const [x, set] = useState(0);
	const ref = useRef(null);
	useGSAP(
		() => {
			gsap.to(".box", { x, duration: 0.05 });
		},
		{ dependencies: [x], scope: ref, revertOnUpdate: false },
	);
	return (
		<div ref={ref}>
			<button onClick={() => set(x + 50)}>go</button>
			<p className="box">box</p>
		</div>
	);
};
export const steps = [{ click: "button" }, { click: "button" }];
export const wait = 700;
