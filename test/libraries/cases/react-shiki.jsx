import { useState } from "react";
import ShikiHighlighter, { useShikiHighlighter } from "react-shiki/core";
import { createHighlighterCore, createJavaScriptRegexEngine } from "react-shiki/core";
import js from "@shikijs/langs/javascript";
import theme from "@shikijs/themes/github-dark";
import { InlineMath, BlockMath } from "react-katex";

const highlighter = await createHighlighterCore({ themes: [theme], langs: [js], engine: createJavaScriptRegexEngine() });
export const App = () => {
	const [n, set] = useState(1);
	return <><button onClick={() => set(x => x + 1)}>more</button><ShikiHighlighter highlighter={highlighter} language="javascript" theme="github-dark">{`const a = ${n};`}</ShikiHighlighter><InlineMath math={`x^${n}`}/><BlockMath math={n > 2 ? "\\bad{" : "\\frac{1}{2}"} renderError={x => <b>{x.name}</b>}/></>;
};
export const steps = [{ click: "button" }, { click: "button" }];
