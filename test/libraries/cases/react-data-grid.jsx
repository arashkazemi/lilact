import { useState } from "react";
import { DataGrid, SelectColumn, renderTextEditor } from "react-data-grid";
export const App = () => {
	const [rows, set] = useState(Array.from({ length: 50 }, (_, id) => ({ id, name: `name ${id}` })));
	const [selected, select] = useState(new Set());
	const [sort, setSort] = useState([]);
	return (
		<>
			<DataGrid
				style={{ height: 200 }}
				columns={[
					SelectColumn,
					{ key: "id", name: "ID", sortable: true },
					{ key: "name", name: "Name", renderEditCell: renderTextEditor },
				]}
				rows={rows}
				onRowsChange={set}
				getRowKey={x => x.id}
				selectedRows={selected}
				onSelectedRowsChange={select}
				sortColumns={sort}
				onSortColumnsChange={setSort}
			/>
			<p>
				{[...selected].join()} {JSON.stringify(sort)}
			</p>
		</>
	);
};
export const steps = [
	{ click: "[role=row] input >> nth=1" },
	{ click: "text=ID" },
	{ doubleClick: "text=name 1" },
	{ type: "x" },
	{ key: "Enter" },
];
export const wait = 700;
