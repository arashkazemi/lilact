import { useRef, useState } from "react";
import Area from "react-textarea-autosize";

export const App = () => {
	const [text, set] = useState("a"), [n, setN] = useState(0), [heights, setHeights] = useState([]), ref = useRef(null);
	return (
		<>
			<Area id="controlled" minRows={2} maxRows={6} value={text} onChange={event => set(event.target.value)} onHeightChange={(height, { rowHeight }) => setHeights(x => [...x, `${height}/${rowHeight}`])}/>
			<Area id="free" ref={ref} defaultValue={"one\ntwo"} placeholder="write here" cacheMeasurements style={{ width: 100 + n * 40, boxSizing: n % 2 ? "content-box" : "border-box", padding: n * 3, lineHeight: 1.5 }}/>
			<Area id="empty" placeholder={"a placeholder\nwith lines"} maxRows={n + 2} readOnly={n > 1}/>
			<form><Area name="x" defaultValue={"1\n2\n3\n4"}/><button type="reset" id="reset">reset</button></form>
			<button id="next" onClick={() => { setN(n + 1); ref.current.focus(); }}>next</button>
			<p>{heights.join(" ")}</p>
		</>
	);
};
export const steps = [
	{ fill: "#controlled", text: "a\nb\nc\nd" },
	{ fill: "#controlled", text: "a\nb\nc\nd\ne\nf\ng\nh" },
	{ fill: "#controlled", text: "" },
	{ fill: "#free", text: "some longer text that needs more than one line to be shown" },
	{ click: "#next" }, { key: "End" }, { key: "Enter" }, { type: "more" }, { click: "#next" },
	{ fill: "[name=x]", text: "1" }, { click: "#reset" }, { click: "#next" }, { click: "#empty" }, { type: "x" },
];
