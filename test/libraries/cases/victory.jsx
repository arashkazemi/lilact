import { VictoryChart, VictoryBar } from "victory";

export const App = () => (
	<VictoryChart>
		<VictoryBar
			data={[
				{ x: 1, y: 2 },
				{ x: 2, y: 4 },
			]}
		/>
	</VictoryChart>
);

export const steps = [];
export const wait = 900; // it has longer animations
