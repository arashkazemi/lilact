import { ProgressProvider, useProgress } from "@bprogress/react";
import { NProgress, useNProgress } from "@tanem/react-nprogress";
import { useState } from "react";

const Inner = () => { const { start, stop, set } = useProgress(); return <><button id="a" onClick={() => start()}>start</button><button id="s" onClick={() => set(0.7)}>set</button><button id="b" onClick={() => stop()}>stop</button></>; };
const Bar = ({ on }) => { const { isFinished } = useNProgress({ isAnimating: on, animationDuration: 50, incrementDuration: 1e6 }); return <i>{String(isFinished)}</i>; };
export const App = () => {
	const [on, set] = useState(false);
	return <ProgressProvider color="red" options={{ trickle: false, speed: 50 }}><Inner/><button id="c" onClick={() => set(!on)}>{String(on)}</button><Bar on={on}/>
		<NProgress isAnimating={on} animationDuration={50} incrementDuration={1e6}>{({ isFinished, progress }) => <u>{String(isFinished)} {progress > 0 ? "+" : "0"}</u>}</NProgress></ProgressProvider>;
};
export const steps = [{ click: "#a" }, { click: "#s" }, { click: "#b" }, { click: "#c" }, { click: "#c" }];
export const wait = 700;
