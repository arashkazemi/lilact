import { useState } from "react";
import { documentToReactComponents } from "@contentful/rich-text-react-renderer";
import JsxParser from "react-jsx-parser";
import TimeAgo from "react-timeago";
import Countdown from "react-countdown";
const Parser = JsxParser.default ?? JsxParser;
const doc = n => ({
	nodeType: "document",
	data: {},
	content: [
		{
			nodeType: n ? "heading-1" : "paragraph",
			data: {},
			content: [{ nodeType: "text", value: "text", marks: [{ type: "bold" }], data: {} }],
		},
	],
});
export const App = () => {
	const [n, set] = useState(0);
	return (
		<>
			<button onClick={() => set(1 - n)}>{n}</button>
			{documentToReactComponents(doc(n))}
			<Parser
				bindings={{ n }}
				components={{ Box: ({ children }) => <section>{children}</section> }}
				jsx={"<Box><b>{n}</b><i class='x'>text</i></Box>"}
			/>
			<TimeAgo date="2020-01-01" live={false} formatter={(x, unit) => `about ${unit}`} />
			<Countdown date={0}>
				<b>over</b>
			</Countdown>
		</>
	);
};
export const steps = [{ click: "button" }];
