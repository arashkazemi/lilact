import { useState } from "react";
import { MantineProvider } from "@mantine/core";
import { DataTable } from "mantine-datatable";

const all = Array.from({ length: 9 }, (_, i) => ({ id: i, name: `n${(i * 4) % 9}` }));
export const App = () => {
	const [page, set] = useState(1);
	const [chosen, choose] = useState([]);
	const [sort, setSort] = useState({ columnAccessor: "id", direction: "asc" });
	return <MantineProvider><DataTable records={all.slice((page - 1) * 4, page * 4)} columns={[{ accessor: "id", sortable: true }, { accessor: "name", render: x => <b>{x.name}</b> }]} totalRecords={9} recordsPerPage={4} page={page} onPageChange={set} selectedRecords={chosen} onSelectedRecordsChange={choose} sortStatus={sort} onSortStatusChange={setSort} rowExpansion={{ content: ({ record }) => <p>{record.name}</p> }}/></MantineProvider>;
};
export const steps = [{ send: "tbody input" }, { send: "tbody tr td:nth-child(2)" }, { send: "th[role=button], th [role=button]" }, { send: ".mantine-Pagination-control >> nth=2" }];
