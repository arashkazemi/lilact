import { useState } from "react";
import { Tree } from "react-arborist";
const data = [
	{
		id: "1",
		name: "fruit",
		children: [
			{ id: "2", name: "apple" },
			{ id: "3", name: "pear" },
		],
	},
	{ id: "4", name: "tea" },
];
export const App = () => {
	const [name, set] = useState("");
	return (
		<>
			<Tree
				initialData={data}
				openByDefault={false}
				width={200}
				height={200}
				onSelect={nodes => set(nodes.map(x => x.data.name).join())}
			/>
			<p>{name}</p>
		</>
	);
};
export const steps = [{ click: "text=tea" }, { key: "ArrowUp" }, { key: "ArrowRight" }, { key: "ArrowDown" }];
export const wait = 700;
