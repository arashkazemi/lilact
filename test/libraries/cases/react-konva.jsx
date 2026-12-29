import { Component, Suspense, createContext, memo, use, useContext, useEffect, useMemo, useReducer, useRef, useState } from "react";
import { FiberProvider } from "its-fine";
import { Group, Layer, Rect, Stage, Text } from "react-konva";
const Color = createContext("black");
class Old extends Component {
	state = { n: 1 };
	componentDidMount() {
		this.setState({ n: 2 });
	}
	render() {
		return <Text y={60} text={`class ${this.state.n} ${this.props.n}`} />;
	}
}
const Box = memo(({ n, onClick }) => {
	const color = useContext(Color);
	const [clicks, add] = useReducer(x => x + 1, 0);
	const ref = useRef(null);
	const width = useMemo(() => n * 10, [n]);
	const [found, set] = useState("");
	useEffect(() => {
		set(ref.current.getClassName());
	}, []);
	return (
		<Group>
			<Rect
				ref={ref}
				width={width + 20}
				height={40}
				fill={color}
				onClick={() => {
					add();
					onClick();
				}}
			/>
			<Text text={`${clicks} ${found}`} y={45} />
		</Group>
	);
});
const Loaded = ({ promise }) => <Text x={100} text={use(promise)} />;
const promise = new Promise(resolve => setTimeout(resolve, 100, "loaded"));
export const App = () => {
	const [n, set] = useState(1);
	const [clicks, setClicks] = useState(0);
	return (
		<Color.Provider value={n % 2 ? "red" : "blue"}>
			<button onClick={() => set(n + 1)}>
				{n} {clicks}
			</button>
			<FiberProvider>
				<Stage width={200} height={100}>
					<Layer>
						{n < 4 && <Box n={n} onClick={() => setClicks(x => x + 1)} />}
						<Old n={n} />
						<Suspense fallback={<Text text="wait" />}>
							<Loaded promise={promise} />
						</Suspense>
					</Layer>
				</Stage>
			</FiberProvider>
		</Color.Provider>
	);
};
export const steps = [{ click: "button" }, { clickAt: [10, 30] }, { click: "button" }, { click: "button" }];
