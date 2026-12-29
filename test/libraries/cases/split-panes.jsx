import { useState } from "react";
import { Pane, SplitPane } from "@rexxars/react-split-pane";
import { Allotment } from "allotment";
export const App = () => {
	const [size, set] = useState(0);
	return (
		<>
			<div style={{ position: "relative", height: 100, width: 400 }}>
				<SplitPane split="vertical" minSize={50} defaultSize={100} onChange={set}>
					<div>a</div>
					<div>b</div>
				</SplitPane>
			</div>
			<p>{size}</p>
			<div style={{ width: 400, height: 100 }}>
				<Allotment defaultSizes={[100, 300]}>
					<div>one</div>
					<div>two</div>
				</Allotment>
			</div>
		</>
	);
};
export const steps = [
	{
		drag: [
			[101, 50],
			[181, 50],
		],
	},
];
export const wait = 700;
