import { useState } from "react";
import { DynamicDataSheetGrid, DataSheetGrid, checkboxColumn, textColumn, keyColumn } from "react-datasheet-grid";
import { Typeahead, Highlighter } from "react-bootstrap-typeahead";

const columns = [{ ...keyColumn("on", checkboxColumn), title: "On" }, { ...keyColumn("name", textColumn), title: "Name" }];
export const App = () => {
	const [data, set] = useState([{ on: true, name: "Ada" }, { on: false, name: "Alan" }]);
	const [chosen, choose] = useState([]);
	return <><DataSheetGrid value={data} onChange={set} columns={columns}/><pre>{JSON.stringify(data)}</pre><Typeahead id="ty" options={["Zurich", "Zug", "Bern"]} selected={chosen} onChange={choose} multiple minLength={1}/><i>{chosen.join()}</i></>;
};
export const steps = [{ clickAt: [300, 60] }, { type: "x" }, { key: "Enter" }, { click: ".rbt-input-main" }, { type: "z" }, { key: "ArrowDown" }, { key: "Enter" }, { key: "Backspace" }, { key: "Backspace" }];
