/* What benchmark.mjs measures, in milliseconds. It is the same code for React and Lilact. */
import { createContext, memo, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";

const pause = ms => new Promise(resolve => setTimeout(resolve, ms));

let id = 0;
const makeRows = count => Array.from({ length: count }, () => ({ id: ++id, label: `row ${id}` }));

const Row = memo(({ row, isSelected, onSelect, onRemove }) => <tr className={isSelected ? "selected" : ""}>
	<td>{row.id}</td>
	<td><a onClick={() => onSelect(row.id)}>{row.label}</a></td>
	<td><a onClick={() => onRemove(row.id)}>remove</a></td>
</tr>);

let setTable;
function Table() {
	const [{ rows, selected }, set] = useState({ rows: [] });
	setTable = set;
	const onSelect = useCallback(selected => set(x => ({ ...x, selected })), []);
	const onRemove = useCallback(id => set(x => ({ ...x, rows: x.rows.filter(row => row.id !== id) })), []);
	return <table><tbody>{rows.map(row => <Row key={row.id} row={row} isSelected={row.id === selected} onSelect={onSelect} onRemove={onRemove}/>)}</tbody></table>;
}

const Theme = createContext();
const Leaf = ({ i, n }) => {
	const [first] = useState(i);
	const theme = useContext(Theme);
	const double = useMemo(() => first * 2, [first]);
	useEffect(() => () => {}, [i]);
	return <span className={`leaf ${theme}`} style={{ color: n % 2 ? "red" : "blue", left: i }} title={`t${n}`} onClick={() => n}>{double} of {n}</span>;
};
const Tree = ({ depth, i, n }) => depth
	? <div className="node">{[0, 1, 2].map(k => <Tree key={k} depth={depth - 1} i={i * 3 + k} n={n}/>)}<p>{n > 2 && <b>more</b>}text</p></div>
	: <Leaf i={i} n={n}/>;

let setNumber;
function Page() {
	const [n, set] = useState(0);
	setNumber = set;
	return <Theme.Provider value={n % 4 < 2 ? "light" : "dark"}><Tree depth={6} i={0} n={n}/></Theme.Provider>;
}

const swap = ([a, b, ...rows]) => [a, rows.at(-2), ...rows.slice(0, -2), b, rows.at(-1)];

// Every one begins with the result of the previous one
const steps = {
	"create 1,000 rows": () => ({ rows: makeRows(1000) }),
	"replace all of them": () => ({ rows: makeRows(1000) }),
	"change every 10th row": x => ({ ...x, rows: x.rows.map((row, i) => i % 10 ? row : { ...row, label: `${row.label}!` }) }),
	"select a row": x => ({ ...x, selected: x.rows[5].id }),
	"swap two rows": x => ({ ...x, rows: swap(x.rows) }),
	"reverse the rows": x => ({ ...x, rows: [...x.rows].reverse() }),
	"remove a row": x => ({ ...x, rows: x.rows.filter((_, i) => i !== 4) }),
	"add 1,000 rows": x => ({ ...x, rows: [...x.rows, ...makeRows(1000)] }),
	"remove all of them": () => ({ rows: [] }),
};

function open(element) {
	const container = document.createElement("div");
	document.body.append(container);
	const root = createRoot(container);
	flushSync(() => root.render(element));
	return () => { root.unmount(); container.remove(); };
}

const megabytes = async () => {
	for (let i = 0; i < 3; i++) { await pause(100); globalThis.gc(); }
	return performance.memory.usedJSHeapSize / 1e6;
};

/** Returns the median of every step. */
window.benchmark = async rounds => {
	const times = {};

	// the layout of the page is a part of it, as it depends on how the document is changed
	const measure = (name, change, isCounted) => {
		const start = performance.now();
		const result = change();
		void document.body.offsetHeight;
		if (isCounted) (times[name] ??= []).push(performance.now() - start);
		return result;
	};

	const empty = await megabytes();
	let close = open(<Table/>);
	for (let i = -5; i < rounds; i++) for (const name in steps) {
		measure(name, () => flushSync(() => setTable(steps[name])), i >= 0);
		await pause(4);
	}
	flushSync(() => setTable({ rows: makeRows(10000) }));
	const memory = await megabytes() - empty;
	close();

	for (let i = -3; i < rounds; i++) {
		close = measure("draw a tree of 1,800 components", () => open(<Page/>), i >= 0);
		await pause(20);
		for (let n = 1; n < 6; n++) {
			measure("update all of them", () => flushSync(() => setNumber(n)), i >= 0);
			await pause(5);
		}
		measure("remove the tree", close, i >= 0);
		await pause(20);
	}

	const medians = Object.entries(times).map(([name, list]) => [name, list.sort((a, b) => a - b)[list.length >> 1]]);
	return { ...Object.fromEntries(medians), "memory of 10,000 rows, in MB": memory };
};
