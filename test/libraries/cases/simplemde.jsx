import { useMemo, useState } from "react";
import SimpleMDE from "react-simplemde-editor";

export const App = () => {
	const [v, set] = useState("# Hello");
	const options = useMemo(() => ({ autofocus: false, spellChecker: false, status: false, autoDownloadFontAwesome: false }), []);
	return <><button id="x" onClick={() => set("other")}>other</button><SimpleMDE id="e" value={v} onChange={set} options={options}/><output>{v}</output></>;
};
export const steps = [{ click: ".CodeMirror" }, { type: "ab" }, { click: "#x" }, { click: "button.bold" }];
