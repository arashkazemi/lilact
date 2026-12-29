import { useState } from "react";
import { useSpring, animated, useTransition } from "@react-spring/web";

export const App = () => {
	const [o, s] = useState(false);
	const st = useSpring({ width: o ? 200 : 100 });
	const tr = useTransition(o ? ["a", "b"] : ["a"], { from: { opacity: 0 }, enter: { opacity: 1 }, leave: { opacity: 0 } });
	return (
		<>
			<button onClick={() => s(!o)}>x</button>
			<animated.div style={st} />
			{tr((s, x) => (
				<animated.i style={s}>{x}</animated.i>
			))}
		</>
	);
};

export const steps = [{ click: "button" }, { click: "button" }];
export const wait = 1500; // it has longer animations
