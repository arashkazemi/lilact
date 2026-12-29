import useSWR, { mutate } from "swr";

let n = 0;
export const App = () => {
	const { data, isLoading } = useSWR("k", async () => {
		await new Promise(r => setTimeout(r, 30));
		return ++n;
	});
	return (
		<button id="b" onClick={() => mutate("k")}>
			{data}
			{String(isLoading)}
		</button>
	);
};

export const steps = [{ click: "#b" }];
