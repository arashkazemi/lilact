import { defineStepper } from "@stepperize/react";

const stepper = defineStepper([{ id: "a", title: "First" }, { id: "b", title: "Second" }, { id: "c", title: "Third" }]);
const { useStepper } = stepper;
export const App = () => {
	const s = useStepper();
	const x = s.state ?? s, nav = s.navigation ?? s;
	return <>
		<p>{JSON.stringify(x.current?.data ?? x.current)} {String(x.isFirst)} {String(x.isLast)}</p>
		<button id="n" onClick={() => nav.next()}>next</button><button id="p" onClick={() => nav.prev?.()}>prev</button><button id="r" onClick={() => nav.reset?.()}>reset</button>
	</>;
};
export const steps = [{ click: "#n" }, { click: "#n" }, { click: "#p" }, { click: "#r" }];
