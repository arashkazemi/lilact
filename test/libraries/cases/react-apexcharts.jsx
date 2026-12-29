import { useState } from "react";
import Chart from "react-apexcharts";
export const App = () => {
	const [data, set] = useState([3, 5]);
	return (
		<>
			<button onClick={() => set([...data, 7])}>add</button>
			<Chart
				type="bar"
				width={300}
				height={200}
				options={{ chart: { id: "chart", animations: { enabled: false }, toolbar: { show: false } } }}
				series={[{ name: "x", data }]}
			/>
		</>
	);
};
export const steps = [{ click: "button" }];
export const wait = 900;
