import { useState } from "react";
import { JsonViewer } from "@textea/json-viewer";
import { useDrag, useDrop } from "react-dnd";
import { HTML5DragTransition } from "react-dnd-multi-backend";
import { HTML5Backend } from "react-dnd-html5-backend";
import { DndProvider as Multi } from "react-dnd-multi-backend";

const Item = () => { const [{ on }, ref] = useDrag(() => ({ type: "a", item: { id: 1 }, collect: x => ({ on: x.isDragging() }) })); return <p id="d" ref={ref}>{String(on)}</p>; };
const Place = () => { const [n, set] = useState(0); const [{ over }, ref] = useDrop(() => ({ accept: "a", drop: () => set(x => x + 1), collect: x => ({ over: x.isOver() }) })); return <div id="p" ref={ref} style={{ height: 40 }}>{n} {String(over)}</div>; };
export const App = () => {
	const [n, set] = useState(1);
	return <><JsonViewer value={{ a: n, b: [1, { c: "x" }], d: null }} defaultInspectDepth={2} rootName="r"/><button id="b" onClick={() => set(x => x + 1)}>more</button><Multi options={{ backends: [{ id: "h", backend: HTML5Backend, transition: HTML5DragTransition }] }}><Item/><Place/></Multi></>;
};
export const steps = [{ click: "#b" }, { drop: "#d", on: "#p" }];
