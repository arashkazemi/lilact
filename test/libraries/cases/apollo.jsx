import { useState } from "react";
import { ApolloClient, InMemoryCache, ApolloLink, Observable, gql } from "@apollo/client";
import { ApolloProvider, useQuery } from "@apollo/client/react";

const client = new ApolloClient({
	cache: new InMemoryCache(),
	link: new ApolloLink(
		o =>
			new Observable(s => {
				setTimeout(() => {
					s.next({ data: { v: "d" + o.variables.i } });
					s.complete();
				}, 20);
			}),
	),
});
const Q = gql`
	query ($i: Int) {
		v(i: $i)
	}
`;
const In = () => {
	const [i, s] = useState(1);
	const { data, loading } = useQuery(Q, { variables: { i } });
	return (
		<button id="b" onClick={() => s(i + 1)}>
			{data?.v}
			{String(loading)}
		</button>
	);
};
export const App = () => (
	<ApolloProvider client={client}>
		<In />
	</ApolloProvider>
);

export const steps = [{ click: "#b" }];
