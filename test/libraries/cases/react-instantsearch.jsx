import { InstantSearch, SearchBox, Hits, RefinementList, Pagination, Highlight, Stats, SortBy, useHits, Configure, ClearRefinements } from "react-instantsearch";

const all = ["Ada", "Alan", "Grace", "Linus", "Margaret", "Dennis", "Ken", "Barbara"].map((name, i) => ({ objectID: String(i), name, kind: i % 2 ? "odd" : "even" }));
const client = {
	search: async requests => ({
		results: requests.map(({ indexName, params: { query = "", page = 0, facetFilters = [], hitsPerPage = 3 } }) => {
			const wanted = facetFilters.flat().map(x => x.split(":")[1]);
			const found = all.filter(x => x.name.toLowerCase().includes(query.toLowerCase()) && (!wanted.length || wanted.includes(x.kind)));
			const mark = x => ({ value: query ? x.replace(new RegExp(query, "i"), "__ais-highlight__$&__/ais-highlight__") : x, matchLevel: "full" });
			return { index: indexName, query, page, hitsPerPage, nbHits: found.length, nbPages: Math.ceil(found.length / hitsPerPage), processingTimeMS: 1, params: "", exhaustiveNbHits: true, facets: { kind: { odd: found.filter(x => x.kind === "odd").length, even: found.filter(x => x.kind === "even").length } }, hits: found.slice(page * hitsPerPage, (page + 1) * hitsPerPage).map(x => ({ ...x, _highlightResult: { name: mark(x.name) } })) };
		}),
	}),
};
const Count = () => <i>{useHits().items.length}</i>;

export const App = () => <InstantSearch searchClient={client} indexName="a" future={{ preserveSharedStateOnUnmount: true }}>
	<Configure hitsPerPage={3}/>
	<SearchBox/>
	<Stats/>
	<Count/>
	<RefinementList attribute="kind"/>
	<ClearRefinements/>
	<Hits hitComponent={({ hit }) => <Highlight attribute="name" hit={hit}/>}/>
	<Pagination/>
</InstantSearch>;
export const steps = [{ click: "[aria-label='Page 2'], .ais-Pagination-item--page:nth-child(4) a" }, { fill: "input[type=search]", text: "a" }, { click: ".ais-RefinementList-checkbox" }, { click: ".ais-ClearRefinements-button" }, { click: "[type=reset]" }];
