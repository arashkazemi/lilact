import { useRef, useState } from "react";
import Ruler from "@scena/react-ruler";
import Guides from "@scena/react-guides";
import { Flipper, Flipped } from "react-flip-toolkit";

export const App = () => {
	const [list, set] = useState(["a", "b", "c"]);
	return <><button onClick={() => set(x => [...x].reverse())}>turn</button><div style={{ width: 200, height: 30 }}><Ruler type="horizontal" zoom={list[0] === "a" ? 50 : 80} width={200} height={30}/></div><div style={{ width: 200, height: 30 }}><Guides type="horizontal" zoom={50}/></div>
		<Flipper flipKey={list.join()} spring="noWobble">{list.map(x => <Flipped key={x} flipId={x}><p>{x}</p></Flipped>)}</Flipper></>;
};
export const steps = [{ click: "button" }];
export const wait = 1200;
