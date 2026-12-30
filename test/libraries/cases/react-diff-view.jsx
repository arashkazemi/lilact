import { useState } from "react";
import { parseDiff, Diff, Hunk, Decoration, tokenize, useSourceExpansion } from "react-diff-view";
import { DiffView, DiffModeEnum } from "@git-diff-view/react";

const text = "diff --git a/a.js b/a.js\nindex 1..2 100644\n--- a/a.js\n+++ b/a.js\n@@ -1,3 +1,4 @@\n const a = 1;\n-let b = 2;\n+let b = 3;\n+let c = 4;\n a + b;\n";
const files = parseDiff(text);
export const App = () => {
	const [type, set] = useState("split");
	const [chosen, choose] = useState([]);
	return <>
		<button onClick={() => set(x => x === "split" ? "unified" : "split")}>{type}</button>
		{files.map(f => <Diff key={f.newRevision} viewType={type} diffType={f.type} hunks={f.hunks} selectedChanges={chosen} widgets={{ [chosen[0]]: <em>note</em> }}>{hunks => hunks.flatMap(h => [<Decoration key={`d${h.content}`}><div>{h.content}</div></Decoration>, <Hunk key={h.content} hunk={h} gutterEvents={{ onClick: ({ change }) => choose([change.type === "insert" ? `I${change.lineNumber}` : `D${change.lineNumber}`]) }}/>])}</Diff>)}
		<DiffView data={{ oldFile: { fileName: "a.js", content: "a\nb\n" }, newFile: { fileName: "a.js", content: "a\nc\n" }, hunks: ["--- a.js\n+++ a.js\n@@ -1,2 +1,2 @@\n a\n-b\n+c\n"] }} diffViewMode={type === "split" ? DiffModeEnum.Split : DiffModeEnum.Unified} diffViewHighlight={false}/>
	</>;
};
export const steps = [{ click: ".diff-gutter-insert" }, { click: "button" }, { click: "button" }];
