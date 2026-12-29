import { useState } from "react";
import { LexicalComposer } from "@lexical/react/LexicalComposer";
import { RichTextPlugin } from "@lexical/react/LexicalRichTextPlugin";
import { ContentEditable } from "@lexical/react/LexicalContentEditable";
import { HistoryPlugin } from "@lexical/react/LexicalHistoryPlugin";
import { LexicalErrorBoundary } from "@lexical/react/LexicalErrorBoundary";
import { OnChangePlugin } from "@lexical/react/LexicalOnChangePlugin";

export const App = () => {
	const [t, s] = useState("");
	return (
		<LexicalComposer
			initialConfig={{
				namespace: "x",
				onError(e) {
					throw e;
				},
			}}
		>
			<RichTextPlugin contentEditable={<ContentEditable id="e" />} placeholder={<i>ph</i>} ErrorBoundary={LexicalErrorBoundary} />
			<HistoryPlugin />
			<OnChangePlugin onChange={x => s(String(x.read(() => x._nodeMap.size)))} />
			<p>{t}</p>
		</LexicalComposer>
	);
};

export const steps = [{ click: "#e" }, { type: "hello" }, { key: "Enter" }, { type: "b" }, { key: "Backspace" }];
