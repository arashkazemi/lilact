import { useState } from "react";
import { Client, Provider, useQuery } from "urql";
import { fromValue, pipe, map, delay } from "wonka";

const client = new Client({
	url: "http://x",
	exchanges: [
		() => ops =>
			pipe(
				ops,
				delay(20),
				map(o => ({ operation: o, data: { v: "d" + o.variables.i }, stale: false, hasNext: false })),
			),
	],
});
const In = () => {
	const [i, s] = useState(1);
	const [{ data, fetching }] = useQuery({ query: "query($i:Int){v(i:$i)}", variables: { i } });
	return (
		<button id="b" onClick={() => s(i + 1)}>
			{data?.v}
			{String(fetching)}
		</button>
	);
};
export const App = () => (
	<Provider value={client}>
		<In />
	</Provider>
);

export const steps = [{ click: "#b" }];
