import { useState } from "react";
import Selecto from "react-selecto";
import Moveable from "react-moveable";
import { useRef } from "react";
export const App = () => {
	const [names, set] = useState("");
	const ref = useRef(null);
	return (
		<>
			<div className="box" style={{ position: "absolute", left: 50, top: 50, width: 40, height: 40 }}>
				a
			</div>
			<div className="box" style={{ position: "absolute", left: 120, top: 50, width: 40, height: 40 }}>
				b
			</div>
			<p style={{ position: "absolute", top: 200 }}>{names}</p>
			<Selecto selectableTargets={[".box"]} hitRate={0} onSelect={x => set(x.selected.map(y => y.textContent).join())} />
			<div ref={ref} style={{ position: "absolute", left: 50, top: 300, width: 80, height: 50 }}>
				move
			</div>
			<Moveable
				target={ref}
				draggable
				onDrag={x => {
					x.target.style.transform = x.transform;
				}}
			/>
		</>
	);
};
export const steps = [
	{
		drag: [
			[30, 30],
			[180, 110],
		],
	},
	{
		drag: [
			[80, 320],
			[130, 340],
		],
	},
];
export const wait = 700;
