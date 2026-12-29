import { createContext, useContext, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
const Color = createContext("white");
const Box = ({ n, onClick }) => {
	const color = useContext(Color);
	const ref = useRef(null);
	const width = useThree(state => state.size.width);
	const [isBig, set] = useState(false);
	useFrame(() => {
		ref.current.rotation.z = n;
	});
	return (
		<mesh
			ref={ref}
			scale={isBig ? 3 : 1}
			onClick={() => {
				set(!isBig);
				onClick(width);
			}}
		>
			<boxGeometry />
			<meshBasicMaterial color={color} />
		</mesh>
	);
};
export const App = () => {
	const [n, set] = useState(1);
	const [text, setText] = useState("");
	return (
		<Color.Provider value={n % 2 ? "red" : "blue"}>
			<button onClick={() => set(n + 1)}>
				{n} {text}
			</button>
			<div style={{ width: 200, height: 200 }}>
				<Canvas gl={{ preserveDrawingBuffer: true, antialias: false }}>
					{n < 4 && <Box n={n} onClick={width => setText(String(width))} />}
				</Canvas>
			</div>
		</Color.Provider>
	);
};
export const steps = [{ click: "button" }, { clickAt: [100, 120] }, { click: "button" }, { click: "button" }];
export const wait = 900;
