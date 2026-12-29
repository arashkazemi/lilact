import { useState } from "react";
import Animate from "react-smooth";
export const App = () => {
	const [on, set] = useState(true);
	return (
		<>
			<button onClick={() => set(!on)}>go</button>
			<Animate key={on} from={{ opacity: 0 }} to={{ opacity: 1 }} duration={200} attributeName="opacity">
				{on ? <b>on</b> : <i>off</i>}
			</Animate>
		</>
	);
};
export const steps = [{ click: "button" }, { click: "button" }];
export const wait = 900;
