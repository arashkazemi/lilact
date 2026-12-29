import { useState } from "react";
import { VGrid, VList } from "virtua";
export const App = () => {
	const [n, set] = useState(1000);
	return (
		<>
			<button onClick={() => set(5)}>less</button>
			<VList style={{ height: 200 }}>
				{Array.from({ length: n }, (_, i) => (
					<div key={i} style={{ height: 20 + (i % 3) * 10 }}>
						{i}
					</div>
				))}
			</VList>
			<VGrid
				id="grid"
				style={{ height: 100, width: 200 }}
				rows={Array.from({ length: 100 }, (_, i) => i)}
				cols={Array.from({ length: 50 }, (_, i) => i)}
			>
				{(row, col) => (
					<i>
						{row}/{col}
					</i>
				)}
			</VGrid>
		</>
	);
};
export const steps = [{ scroll: "#app > div", to: 3000 }, { scroll: "#grid", to: 900 }, { click: "button" }];
export const wait = 900;
