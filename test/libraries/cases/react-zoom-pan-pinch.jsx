import { TransformComponent, TransformWrapper, useControls } from "react-zoom-pan-pinch";
const Controls = () => {
	const { zoomIn, zoomOut, resetTransform } = useControls();
	return (
		<>
			<button id="in" onClick={() => zoomIn(0.5, 0)}>
				+
			</button>
			<button id="out" onClick={() => zoomOut(0.5, 0)}>
				-
			</button>
			<button id="reset" onClick={() => resetTransform(0)}>
				0
			</button>
		</>
	);
};
export const App = () => (
	<TransformWrapper>
		<Controls />
		<TransformComponent>
			<div style={{ width: 200, height: 100, background: "red" }}>zoom</div>
		</TransformComponent>
	</TransformWrapper>
);
export const steps = [
	{ click: "#in" },
	{ click: "#in" },
	{
		drag: [
			[60, 60],
			[90, 80],
		],
	},
	{ click: "#reset" },
];
export const wait = 700;
