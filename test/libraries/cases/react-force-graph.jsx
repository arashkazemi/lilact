import { useState } from "react";
import ForceGraph2D from "react-force-graph-2d";
export const App = () => {
	const [n, set] = useState(2);
	return (
		<>
			<button onClick={() => set(n + 1)}>{n}</button>
			<ForceGraph2D
				width={200}
				height={150}
				cooldownTicks={0}
				graphData={{
					nodes: Array.from({ length: n }, (_, i) => ({ id: i, x: i * 10, y: 0, fx: i * 10, fy: 0 })),
					links: [{ source: 0, target: 1 }],
				}}
			/>
		</>
	);
};
export const steps = [{ click: "button" }];
export const wait = 900;
