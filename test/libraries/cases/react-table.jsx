import { useState } from "react";
import { useReactTable, getCoreRowModel, getSortedRowModel, flexRender } from "@tanstack/react-table";

const data = [
		{ a: 2, b: "x" },
		{ a: 1, b: "y" },
	],
	columns = [{ accessorKey: "a" }, { accessorKey: "b", cell: i => <i>{i.getValue()}</i> }];
export const App = () => {
	const [sorting, setSorting] = useState([]);
	const t = useReactTable({
		data,
		columns,
		state: { sorting },
		onSortingChange: setSorting,
		getCoreRowModel: getCoreRowModel(),
		getSortedRowModel: getSortedRowModel(),
	});
	return (
		<table>
			<thead>
				{t.getHeaderGroups().map(g => (
					<tr key={g.id}>
						{g.headers.map(h => (
							<th key={h.id} onClick={h.column.getToggleSortingHandler()}>
								{flexRender(h.column.columnDef.header, h.getContext())}
								{h.column.getIsSorted()}
							</th>
						))}
					</tr>
				))}
			</thead>
			<tbody>
				{t.getRowModel().rows.map(r => (
					<tr key={r.id}>
						{r.getVisibleCells().map(c => (
							<td key={c.id}>{flexRender(c.column.columnDef.cell, c.getContext())}</td>
						))}
					</tr>
				))}
			</tbody>
		</table>
	);
};

export const steps = [{ click: "th" }, { click: "th" }];
