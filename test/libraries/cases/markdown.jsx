import { useState } from "react";
import Markdown from "markdown-to-jsx";
import ReactMarkdown from "react-markdown";
import { Streamdown } from "streamdown";
import parse from "html-react-parser";
import { PortableText } from "@portabletext/react";
const texts = [
	"# One\n\nA *text* with a [link](https://lilact.dev).\n\n- a\n- b",
	"## Two\n\n| a | b |\n|---|---|\n| 1 | 2 |\n\n> quote\n\n`code`",
];
export const App = () => {
	const [i, set] = useState(0);
	return (
		<>
			<button onClick={() => set(1 - i)}>other</button>
			<Markdown>{texts[i]}</Markdown>
			<ReactMarkdown>{texts[i]}</ReactMarkdown>
			<Streamdown>{texts[i]}</Streamdown>
			<div>{parse(`<p class="a" style="color: red">${i} <b>bold</b><br><input disabled></p>`)}</div>
			<PortableText
				value={[
					{
						_type: "block",
						_key: "a",
						style: i ? "h2" : "normal",
						markDefs: [],
						children: [{ _type: "span", _key: "b", text: "text", marks: i ? ["strong"] : [] }],
					},
				]}
			/>
		</>
	);
};
export const steps = [{ click: "text=other" }, { click: "text=other" }];
