import { useState } from "react";
import Autosuggest from "react-autosuggest";
import ContentEditable from "react-contenteditable";
const Suggest = Autosuggest.default ?? Autosuggest;
const Editable = ContentEditable.default ?? ContentEditable;
const all = ["apple", "apricot", "pear"];
export const App = () => {
	const [value, set] = useState("");
	const [list, setList] = useState([]);
	const [html, setHtml] = useState("<b>x</b>");
	return (
		<>
			<Suggest
				suggestions={list}
				onSuggestionsFetchRequested={({ value }) => setList(all.filter(x => x.startsWith(value)))}
				onSuggestionsClearRequested={() => setList([])}
				getSuggestionValue={x => x}
				renderSuggestion={x => <i>{x}</i>}
				inputProps={{ value, onChange: (_event, { newValue }) => set(newValue) }}
			/>
			<Editable html={html} onChange={event => setHtml(event.target.value)} />
			<p>{html}</p>
		</>
	);
};
export const steps = [
	{ focus: "input" },
	{ type: "ap" },
	{ key: "ArrowDown" },
	{ key: "Enter" },
	{ click: "[contenteditable]" },
	{ key: "End" },
	{ type: "y" },
];
