import { useMachine } from "@xstate/react";
import { createMachine } from "xstate";

const m = createMachine({ initial: "off", states: { off: { on: { T: "on" } }, on: { on: { T: "off" }, after: { 5000: "off" } } } });
export const App = () => {
	const [s, send] = useMachine(m);
	return <button onClick={() => send({ type: "T" })}>{s.value}</button>;
};

export const steps = [{ click: "button" }, { click: "button" }];
