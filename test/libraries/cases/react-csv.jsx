import { useState } from "react";
import { CSVLink } from "react-csv";
import Ansi from "ansi-to-react";
import replace from "react-string-replace";

export const App = () => {
	const [n, set] = useState(1);
	return <>
		<button onClick={() => set(x => x + 1)}>more</button>
		<CSVLink data={Array.from({ length: n }, (_, i) => ({ a: i, b: `x"${i}` }))} filename="a.csv" className="csv">get</CSVLink>
		<Ansi linkify useClasses>{`\u001b[31mred ${n}\u001b[0m and \u001b[1;32mgreen\u001b[0m https://a.b`}</Ansi>
		<p>{replace(`one ${n} two @ada and #tag`, /(@\w+|#\w+)/g, (x, i) => <b key={i}>{x}</b>)}</p>
	</>;
};
export const steps = [{ click: "button" }, { click: "button" }];
