import { useState } from "react";
import Select from "react-select";
import Creatable from "react-select/creatable";
const options = ["red", "green", "blue"].map(x => ({ value: x, label: x }));
export const App = () => {
	const [value, set] = useState([]);
	return (
		<>
			<Select inputId="many" isMulti options={options} value={value} onChange={set} />
			<Creatable inputId="new" options={options} isClearable />
			<b>{value.map(x => x.label).join()}</b>
		</>
	);
};
export const steps = [
	{ click: "#many" },
	{ key: "ArrowDown" },
	{ key: "Enter" },
	{ type: "bl" },
	{ key: "Enter" },
	{ key: "Backspace" },
	{ click: "#new" },
	{ type: "pink" },
	{ key: "Enter" },
];
