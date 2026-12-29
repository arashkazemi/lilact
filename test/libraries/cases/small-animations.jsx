import { useState } from "react";
import AnimateHeight from "react-animate-height";
import { useTransition as useTransitionState } from "react-transition-state";
import { Animate } from "react-simple-animate";
import { Motion, spring } from "react-motion";
import Marquee from "react-fast-marquee";
const State = ({ on }) => {
	const [state, toggle] = useTransitionState({ timeout: 50, unmountOnExit: true, preEnter: true });
	return (
		<>
			<button id="state" onClick={() => toggle()}>
				{state.status}
			</button>
			{state.isMounted && <p>{on}shown</p>}
		</>
	);
};
export const App = () => {
	const [on, set] = useState(false);
	return (
		<>
			<button id="on" onClick={() => set(!on)}>
				on
			</button>
			<AnimateHeight duration={50} height={on ? "auto" : 0}>
				<p>content</p>
			</AnimateHeight>
			<State />
			<Animate play={on} start={{ opacity: 0 }} end={{ opacity: 1 }} duration={0.05}>
				<p>fade</p>
			</Animate>
			<Motion defaultStyle={{ x: 0 }} style={{ x: spring(on ? 100 : 0, { stiffness: 300, damping: 30 }) }}>
				{({ x }) => <i>{Math.round(x)}</i>}
			</Motion>
			<Marquee play={false}>moving</Marquee>
		</>
	);
};
export const steps = [{ click: "#on" }, { click: "#state" }, { click: "#on" }, { click: "#state" }];
export const wait = 1500;
