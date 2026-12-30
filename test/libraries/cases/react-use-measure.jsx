import { useCallback, useState } from "react";
import useMeasure from "react-use-measure";

const show = bounds => JSON.stringify(bounds, (_, x) => typeof x === "number" ? Math.round(x) : x);

function Box({ width, options }) {
	const [ref, bounds, refresh] = useMeasure(options);
	return (
		<div className="outer" style={{ height: 120, overflow: "auto" }}>
			<div ref={ref} style={{ width, height: 300 }} onDoubleClick={refresh}>{show(bounds)}</div>
		</div>
	);
}

// the element is another one after a change of its tag
function Moving({ Tag }) {
	const [ref, { width }] = useMeasure();
	const both = useCallback(x => { ref(x); }, [ref]);
	return <Tag ref={both} style={{ display: "block", width: Tag === "p" ? 70 : 90 }}>{Math.round(width)}</Tag>;
}

export const App = () => {
	const [n, set] = useState(0);
	return (
		<>
			<button id="a" onClick={() => set(n + 1)}>next</button>
			<Box width={200 + n * 10}/>
			<Box width={100 + n * 10} options={{ scroll: true, debounce: { scroll: 20, resize: 40 } }}/>
			<Box width={150} options={{ scroll: true, offsetSize: true }}/>
			<Moving Tag={n % 2 ? "p" : "section"}/>
			{n < 3 && <Box width="50%" options={{ debounce: 30 }}/>}
		</>
	);
};
export const steps = [{ click: "#a" }, { scroll: ".outer:nth-of-type(2)", to: 40 }, { scroll: ".outer:nth-of-type(3)", to: 90 }, { click: "#a" }, { click: "#a" }, { doubleClick: ".outer > div" }];
