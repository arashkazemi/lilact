import { useState } from "react";
import { JsonEditor } from "json-edit-react";
export const App = () => {
	const [data, set] = useState({ name: "Ann", list: [1, 2] });
	return (
		<>
			<JsonEditor data={data} setData={set} />
			<p>{JSON.stringify(data)}</p>
		</>
	);
};
export const steps = [{ doubleClick: "text=Ann" }, { key: "Escape" }];
export const wait = 700;
