import { useState } from "react";
import { CircularProgressbar, buildStyles } from "react-circular-progressbar";
export const App = () => {
	const [n, set] = useState(20);
	return (
		<>
			<button onClick={() => set(66)}>go</button>
			<CircularProgressbar value={n} text={`${n}%`} styles={buildStyles({ pathColor: "red" })} />
		</>
	);
};
export const steps = [{ click: "button" }];
