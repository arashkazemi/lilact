import React from "react";
import { QueryClient, QueryClientProvider, useQuery, useMutation, useInfiniteQuery, useSuspenseQuery } from "@tanstack/react-query";

const q = new QueryClient();
let n = 0;
const get = async () => {
	await new Promise(r => setTimeout(r, 40));
	return ++n;
};
const S = () => (
	<i>
		{
			useSuspenseQuery({
				queryKey: ["s"],
				queryFn: async () => {
					await new Promise(r => setTimeout(r, 40));
					return "S";
				},
			}).data
		}
	</i>
);
const In = () => {
	const { data, isFetching, status } = useQuery({ queryKey: ["a"], queryFn: get });
	const m = useMutation({ mutationFn: async x => x * 2, onSuccess: () => q.invalidateQueries({ queryKey: ["a"] }) });
	return (
		<button id="b" onClick={() => m.mutate(4)}>
			{status}
			{data}
			{String(isFetching)}
			{m.data}
		</button>
	);
};
export const App = () => (
	<QueryClientProvider client={q}>
		<In />
		<React.Suspense fallback="w">
			<S />
		</React.Suspense>
	</QueryClientProvider>
);

export const steps = [{ click: "#b" }];
