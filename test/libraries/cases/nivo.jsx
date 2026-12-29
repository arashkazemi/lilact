import { useState } from "react";
import { Bar } from "@nivo/bar";

export const App = () => {
	const [d, s] = useState([
		{ id: "a", v: 3 },
		{ id: "b", v: 5 },
	]);
	return (
		<>
			<button
				id="b"
				onClick={() =>
					s([
						{ id: "a", v: 7 },
						{ id: "b", v: 2 },
					])
				}
			>
				x
			</button>
			<Bar width={300} height={200} data={d} keys={["v"]} indexBy="id" animate={false} />
		</>
	);
};

export const steps = [{ click: "#b" }];
export const wait = 900; // it has longer animations
