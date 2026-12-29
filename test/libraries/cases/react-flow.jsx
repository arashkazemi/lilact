import { ReactFlow, Controls, useNodesState } from "@xyflow/react";

export const App = () => {
	const [n, , on] = useNodesState([
		{ id: "1", position: { x: 0, y: 0 }, data: { label: "A" } },
		{ id: "2", position: { x: 100, y: 100 }, data: { label: "B" } },
	]);
	return (
		<div style={{ width: 400, height: 300 }}>
			<ReactFlow nodes={n} onNodesChange={on} edges={[{ id: "e", source: "1", target: "2" }]} proOptions={{ hideAttribution: true }}>
				<Controls />
			</ReactFlow>
		</div>
	);
};

export const steps = [{ send: ".react-flow__controls-zoomin" }];
export const wait = 700; // it has longer animations
