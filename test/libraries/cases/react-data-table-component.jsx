import { useState } from "react";
import DataTable from "react-data-table-component";
import Xarrow, { Xwrapper } from "react-xarrows";

const data = Array.from({ length: 12 }, (_, i) => ({ id: i, name: `n${(i * 5) % 12}`, age: i }));
export const App = () => {
	const [n, set] = useState(0);
	return <><DataTable title="T" columns={[{ name: "Name", selector: x => x.name, sortable: true }, { name: "Age", selector: x => x.age, right: true, cell: x => <b>{x.age}</b> }]} data={data} pagination paginationPerPage={5} paginationRowsPerPageOptions={[5, 10]} selectableRows onSelectedRowsChange={x => set(x.selectedCount)} expandableRows expandableRowsComponent={({ data }) => <pre>{data.name}</pre>}/><i>{n}</i>
		<Xwrapper><div style={{ display: "flex", gap: 90 }}><p id="xa">a</p><p id="xb">b</p></div><Xarrow start="xa" end="xb" animateDrawing={false}/></Xwrapper></>;
};
export const steps = [{ click: "[data-column-id='1'] div, .rdt_TableCol_Sortable" }, { click: "[role=row] input >> nth=2" }, { click: "[aria-label='Expand Row']" }, { click: "[aria-label='Next Page']" }];
