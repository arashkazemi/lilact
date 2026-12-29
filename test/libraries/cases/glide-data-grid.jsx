import { useState } from "react";
import { DataEditor, GridCellKind } from "@glideapps/glide-data-grid";
export const App = () => {
	const [text, set] = useState("");
	return (
		<>
			<DataEditor
				width={300}
				height={150}
				columns={[
					{ title: "A", width: 100 },
					{ title: "B", width: 100 },
				]}
				rows={20}
				getCellContent={([x, y]) => ({ kind: GridCellKind.Text, data: `${x}/${y}`, displayData: `${x}/${y}`, allowOverlay: true })}
				onCellClicked={([x, y]) => set(`${x} ${y}`)}
			/>
			<p>{text}</p>
			<div id="portal" />
		</>
	);
};
export const steps = [{ clickAt: [50, 60] }, { key: "ArrowDown" }];
export const wait = 900;
