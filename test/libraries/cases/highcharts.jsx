import { useState } from "react";
import Highcharts from "highcharts";
import HighchartsReact from "highcharts-react-official";
export const App = () => {
	const [data, set] = useState([3, 5]);
	return (
		<>
			<button onClick={() => set([...data, 7])}>add</button>
			<HighchartsReact
				highcharts={Highcharts}
				options={{
					chart: { width: 300, height: 200, animation: false },
					title: { text: "chart" },
					plotOptions: { series: { animation: false } },
					series: [{ data }],
				}}
			/>
		</>
	);
};
export const steps = [{ click: "button" }];
export const wait = 900;
