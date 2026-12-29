import * as G from "react-grid-layout";

const L = G.default ?? G.GridLayout;
export const App = () => (
	<L
		width={400}
		cols={4}
		rowHeight={30}
		gridConfig={{ cols: 4, rowHeight: 30 }}
		layout={[
			{ i: "a", x: 0, y: 0, w: 1, h: 1 },
			{ i: "b", x: 1, y: 0, w: 1, h: 1 },
		]}
	>
		<div key="a">a</div>
		<div key="b">b</div>
	</L>
);

export const steps = [
	{
		drag: [
			[40, 25],
			[250, 30],
		],
	},
];
