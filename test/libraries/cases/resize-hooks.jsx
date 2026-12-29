import { useState } from "react";
import { useResizeObserver } from "use-resize-observer";
import { useResizeDetector } from "react-resize-detector";
export const App = () => {
	const [w, set] = useState(100);
	const { ref, width } = useResizeObserver() ?? {};
	const other = useResizeDetector();
	return (
		<>
			<button onClick={() => set(220)}>wide</button>
			<div ref={ref} style={{ width: w }}>
				{width}
			</div>
			<div ref={other.ref} style={{ width: w }}>
				{other.width}
			</div>
		</>
	);
};
export const steps = [{ click: "button" }];
export const wait = 700;
