import { useState } from "react";
import { DndProvider, useDrag, useDrop } from "react-dnd";
import { HTML5Backend } from "react-dnd-html5-backend";

const A = () => {
	const [{ d }, r] = useDrag(() => ({ type: "x", item: { v: 1 }, collect: m => ({ d: m.isDragging() }) }));
	return (
		<b id="a" ref={r}>
			{String(d)}
		</b>
	);
};
const B = () => {
	const [n, s] = useState(0);
	const [{ o }, r] = useDrop(() => ({ accept: "x", drop: i => s(k => k + i.v), collect: m => ({ o: m.isOver() }) }));
	return (
		<i id="b" ref={r} style={{ display: "block", height: 50 }}>
			{n}
			{String(o)}
		</i>
	);
};
export const App = () => (
	<DndProvider backend={HTML5Backend}>
		<A />
		<B />
	</DndProvider>
);

export const steps = [{ drop: "#a", on: "#b" }];
