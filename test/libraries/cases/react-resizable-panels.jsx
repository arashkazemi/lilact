import * as P from "react-resizable-panels";

const G = P.PanelGroup ?? P.Group,
	H = P.PanelResizeHandle ?? P.Separator;
export const App = () => (
	<div style={{ width: 400, height: 100 }}>
		<G direction="horizontal" orientation="horizontal" id="g">
			<P.Panel id="a">a</P.Panel>
			<H id="h" style={{ width: 10 }} />
			<P.Panel id="b">b</P.Panel>
		</G>
	</div>
);

export const steps = [
	{
		drag: [
			[200, 50],
			[280, 50],
		],
	},
];
