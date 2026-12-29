import { useState } from "react";
import { DockviewReact } from "dockview-react";
const components = {
	text: ({ params, api }) => {
		const [n, set] = useState(0);
		return (
			<button className={api.id} onClick={() => set(n + 1)}>
				{params.text} {n}
			</button>
		);
	},
};
export const App = () => (
	<div style={{ height: 300, width: 500 }}>
		<DockviewReact
			components={components}
			onReady={({ api }) => {
				api.addPanel({ id: "one", component: "text", params: { text: "first" } });
				api.addPanel({ id: "two", component: "text", params: { text: "second" }, position: { direction: "right" } });
				api.addPanel({ id: "three", component: "text", params: { text: "third" } });
			}}
		/>
	</div>
);
export const steps = [{ click: ".one" }, { click: ".three" }, { click: ".dv-tab >> nth=1" }];
export const wait = 700;
