import { useState } from "react";
import ReactECharts from "echarts-for-react";
export const App = () => {
	const [data, set] = useState([5, 20]);
	return (
		<>
			<button onClick={() => set([...data, 12])}>add</button>
			<ReactECharts
				opts={{ renderer: "svg" }}
				style={{ height: 200, width: 300 }}
				option={{
					animation: false,
					xAxis: { type: "category", data: data.map((_, i) => i) },
					yAxis: {},
					series: [{ type: "bar", data }],
				}}
			/>
		</>
	);
};
export const steps = [{ click: "button" }];
export const wait = 700;
