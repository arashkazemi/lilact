import { useState } from "react";
import { ReactSortable } from "react-sortablejs";
export const App = () => {
	const [list, set] = useState([
		{ id: 1, name: "a" },
		{ id: 2, name: "b" },
	]);
	return (
		<>
			<ReactSortable list={list} setList={set}>
				{list.map(x => (
					<p key={x.id}>{x.name}</p>
				))}
			</ReactSortable>
		</>
	);
};
export const steps = [];
