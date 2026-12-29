import { useState } from "react";
import Plotly from "plotly.js-basic-dist";
import createPlot from "react-plotly.js/factory";
const Plot = (createPlot.default ?? createPlot)(Plotly);
export const App = () => {
	const [y, set] = useState([3, 5]);
	return (
		<>
			<button onClick={() => set([...y, 7])}>add</button>
			<Plot data={[{ type: "bar", y }]} layout={{ width: 300, height: 200 }} config={{ staticPlot: true }} />
		</>
	);
};
export const steps = [{ click: "button" }];
export const wait = 1200;
