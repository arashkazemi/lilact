import { useState } from "react";
import { BorderBeam } from "border-beam";
import { GradientAvatar } from "@outpacelabs/avatars";
import { BotAvatar } from "bot-avatars";

export const App = () => {
	const [on, set] = useState(false);
	return <>
		<button onClick={() => set(!on)}>switch</button>
		<BorderBeam active={on} size="md"><div>beam {String(on)}</div></BorderBeam>
		<GradientAvatar seed={on ? "a" : "b"} size={40}/>
		<BotAvatar size={40} seed="x" paused/>
	</>;
};
export const steps = [{ click: "button" }, { click: "button" }];
