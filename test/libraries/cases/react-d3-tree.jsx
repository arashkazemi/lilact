import { useState } from "react";
import Tree from "react-d3-tree";
export const App = () => {
	const [name, set] = useState("CEO");
	return (
		<>
			<button onClick={() => set("Boss")}>rename</button>
			<div style={{ width: 400, height: 300 }}>
				<Tree
					data={{ name, children: [{ name: "A", children: [{ name: "C" }] }, { name: "B" }] }}
					translate={{ x: 50, y: 50 }}
					transitionDuration={0}
				/>
			</div>
		</>
	);
};
export const steps = [{ click: "button" }, { send: ".rd3t-node circle >> nth=0" }];
export const wait = 900;
