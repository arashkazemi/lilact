import { useState } from "react";
import ReactPlayer from "react-player";
export const App = () => {
	const [on, set] = useState(true);
	return (
		<>
			<button onClick={() => set(!on)}>toggle</button>
			{on && <ReactPlayer src="/none.mp4" controls width={200} height={100} />}
			<ReactPlayer src="/none.mp4" light="data:," width={100} height={50} />
		</>
	);
};
export const steps = [{ click: "button" }, { click: "button" }];
export const wait = 900;
