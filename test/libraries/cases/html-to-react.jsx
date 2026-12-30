import { useState } from "react";
import { Parser, ProcessNodeDefinitions } from "html-to-react";
import parse from "react-html-parser";
import Linkify from "react-linkify";
import LiteYouTubeEmbed from "react-lite-youtube-embed";

const process = new ProcessNodeDefinitions();
const html = "<div class='a' style='color: red'>x <b>y</b><br/><input value='1' readonly/><table><tbody><tr><td>c</td></tr></tbody></table></div>";
export const App = () => {
	const [n, set] = useState(0);
	return <>
		<button onClick={() => set(x => x + 1)}>more</button>
		{Parser().parse(html.replace("x", `x${n}`))}
		{Parser().parseWithInstructions("<p><em>one</em> two</p>", () => true, [{ shouldProcessNode: x => x.name === "em", processNode: (x, c) => <mark key="m">{c}{n}</mark> }, { shouldProcessNode: () => true, processNode: process.processDefaultNode }])}
		<LiteYouTubeEmbed id="abc" title="Video" thumbnail="data:,"/>
	</>;
};
export const steps = [{ click: "button" }, { send: ".lty-playbtn" }];
