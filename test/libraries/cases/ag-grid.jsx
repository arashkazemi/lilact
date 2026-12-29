import { useState } from "react";
import { AgGridReact } from "ag-grid-react";
import { AllCommunityModule, ModuleRegistry } from "ag-grid-community";
ModuleRegistry.registerModules([AllCommunityModule]);
const Cell = ({ value }) => <b>{value}!</b>;
const columns = [
	{ field: "name", filter: true, editable: true },
	{ field: "price", cellRenderer: Cell },
];
export const App = () => {
	const [rows, set] = useState(["c", "a", "b"].map((name, i) => ({ name, price: i * 10 })));
	return (
		<>
			<button id="add" onClick={() => set([...rows, { name: "d", price: 99 }])}>
				add
			</button>
			<div style={{ height: 300, width: 500 }}>
				<AgGridReact rowData={rows} columnDefs={columns} rowSelection={{ mode: "multiRow" }} />
			</div>
		</>
	);
};
export const steps = [
	{ click: "#add" },
	{ click: "[role=columnheader][col-id=name] .ag-header-cell-text" },
	{ click: ".ag-row input" },
	{ doubleClick: ".ag-row [col-id=name]" },
	{ key: "Escape" },
];
export const wait = 900;
