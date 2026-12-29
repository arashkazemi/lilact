import { useState } from "react";
import { Bar, Doughnut, Line } from "react-chartjs-2";
import { ArcElement, BarElement, CategoryScale, Chart, Legend, LineElement, LinearScale, PointElement, Tooltip } from "chart.js";
Chart.register(ArcElement, BarElement, CategoryScale, Legend, LineElement, LinearScale, PointElement, Tooltip);
const options = { animation: false, responsive: false };
export const App = () => {
	const [data, set] = useState([3, 5]);
	const all = { labels: data.map((_, i) => `${i}`), datasets: [{ label: "x", data, backgroundColor: "red" }] };
	return (
		<>
			<button onClick={() => set([...data, 7])}>add</button>
			<Bar data={all} options={options} width={200} height={100} />
			<Line data={all} options={options} width={200} height={100} />
			<Doughnut data={all} options={options} width={100} height={100} />
		</>
	);
};
export const steps = [{ click: "button" }];
