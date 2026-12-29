import { KBarAnimator, KBarPortal, KBarPositioner, KBarProvider, KBarResults, KBarSearch, useMatches } from "kbar";
const Results = () => {
	const { results } = useMatches();
	return (
		<KBarResults
			items={results}
			onRender={({ item, active }) => (
				<p style={{ color: active ? "red" : "black" }}>{typeof item === "string" ? item : item.name}</p>
			)}
		/>
	);
};
export const App = () => (
	<KBarProvider
		actions={[
			{ id: "blog", name: "Blog", section: "Go", perform() {} },
			{ id: "mail", name: "Mail", perform() {} },
		]}
	>
		<KBarPortal>
			<KBarPositioner>
				<KBarAnimator>
					<KBarSearch />
					<Results />
				</KBarAnimator>
			</KBarPositioner>
		</KBarPortal>
		<input id="i" />
	</KBarProvider>
);
export const steps = [{ key: "Control+k" }, { type: "ma" }, { key: "Escape" }];
export const wait = 900;
