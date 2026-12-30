import { useState } from "react";
import MaterialTable from "@material-table/core";

export const App = () => {
	const [data, set] = useState([{ id: 1, name: "b", n: 2 }, { id: 2, name: "a", n: 1 }]);
	return <MaterialTable title="T" columns={[{ title: "Name", field: "name" }, { title: "N", field: "n", type: "numeric" }]} data={data} options={{ selection: true, search: true, debounceInterval: 10 }} editable={{ onRowDelete: async x => set(y => y.filter(z => z.id !== x.id)) }}/>;
};
export const steps = [{ click: "th >> nth=2" }, { click: "tbody input[type=checkbox]" }, { fill: "input[type=text]", text: "a" }];
export const wait = 900;
