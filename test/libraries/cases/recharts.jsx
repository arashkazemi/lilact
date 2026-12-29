import { useState } from "react";
import { LineChart, Line, XAxis, YAxis, Tooltip, BarChart, Bar } from "recharts";

export const App = () => {
	const [d, s] = useState([
		{ n: "a", v: 1 },
		{ n: "b", v: 3 },
		{ n: "c", v: 2 },
	]);
	return (
		<div>
			<button id="b" onClick={() => s([...d, { n: "d", v: 5 }])}>
				+
			</button>
			<LineChart width={300} height={200} data={d}>
				<XAxis dataKey="n" />
				<YAxis />
				<Tooltip />
				<Line dataKey="v" isAnimationActive={false} />
			</LineChart>
			<BarChart width={300} height={200} data={d}>
				<Bar dataKey="v" isAnimationActive={false} />
			</BarChart>
		</div>
	);
};

export const steps = [{ click: "#b" }];
export const wait = 1800; // it has longer animations
