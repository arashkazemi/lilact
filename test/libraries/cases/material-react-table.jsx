import { MaterialReactTable, useMaterialReactTable } from "material-react-table";
const data = Array.from({ length: 15 }, (_, i) => ({ name: `name ${15 - i}`, age: i }));
const columns = [
	{ accessorKey: "name", header: "Name" },
	{ accessorKey: "age", header: "Age" },
];
export const App = () => (
	<MaterialReactTable table={useMaterialReactTable({ columns, data, enableRowSelection: true, enableGrouping: true })} />
);
export const steps = [
	{ click: "[aria-label^='Sort by Name']" },
	{ click: "tbody input >> nth=0" },
	{ click: "[aria-label='Go to next page']" },
];
export const wait = 1200;
