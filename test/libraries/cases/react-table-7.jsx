import { useMemo, useState } from "react";
import { useTable, useSortBy, useGlobalFilter, usePagination, useExpanded } from "react-table";

export const App = () => {
	const [rows, set] = useState(() => Array.from({ length: 12 }, (_, i) => ({ name: `n${(i * 7) % 12}`, age: i })));
	const columns = useMemo(() => [{ Header: "Name", accessor: "name" }, { Header: "Age", accessor: "age", Cell: ({ value }) => <b>{value}</b> }], []);
	const t = useTable({ columns, data: rows, initialState: { pageSize: 5 } }, useGlobalFilter, useSortBy, useExpanded, usePagination);
	return <>
		<input value={t.state.globalFilter ?? ""} onChange={x => t.setGlobalFilter(x.target.value)}/>
		<button id="less" onClick={() => set(x => x.slice(1))}>less</button>
		<button id="next" onClick={() => t.nextPage()} disabled={!t.canNextPage}>next</button>
		<table {...t.getTableProps()}>
			<thead>{t.headerGroups.map(g => { const { key, ...p } = g.getHeaderGroupProps(); return <tr key={key} {...p}>{g.headers.map(c => { const { key, ...p } = c.getHeaderProps(c.getSortByToggleProps()); return <th key={key} {...p}>{c.render("Header")}{c.isSorted ? c.isSortedDesc ? "↓" : "↑" : ""}</th>; })}</tr>; })}</thead>
			<tbody {...t.getTableBodyProps()}>{t.page.map(r => { t.prepareRow(r); const { key, ...p } = r.getRowProps(); return <tr key={key} {...p}>{r.cells.map(c => { const { key, ...p } = c.getCellProps(); return <td key={key} {...p}>{c.render("Cell")}</td>; })}</tr>; })}</tbody>
		</table>
	</>;
};
export const steps = [{ click: "th" }, { click: "th" }, { click: "#next" }, { fill: "input", text: "1" }, { click: "#less" }];
