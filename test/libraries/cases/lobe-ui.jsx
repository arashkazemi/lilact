import { useState } from "react";
import { Accordion, AccordionItem, ActionIcon, Alert, Avatar, Button, Checkbox, CodeEditor, Collapse, Flexbox, Highlighter, Input, Markdown, Segmented, Snippet, Tabs, Tag, Tooltip } from "@lobehub/ui";
import * as all from "@lobehub/ui";
import { motion } from "motion/react";

export const App = () => {
	const [n, set] = useState(0);
	const [tab, setTab] = useState("a");
	const Provider = all.ConfigProvider ?? (({ children }) => children);
	return <Provider motion={motion}>
		<Button onClick={() => set(x => x + 1)}>more {n}</Button>
		<Alert type="info" message={`n ${n}`}/>
		<Tag>tag</Tag>
		<Avatar avatar="A"/>
		<Checkbox checked={n > 0}>c</Checkbox>
		<Input placeholder="write"/>
		<Tabs activeKey={tab} onChange={setTab} items={[{ key: "a", label: "A" }, { key: "b", label: "B" }]}/>
		<Markdown>{`# Hi ${n}\n\n**b** \`c\``}</Markdown>
	</Provider>;
};
export const steps = [{ click: "button" }, { fill: "[placeholder=write]", text: "ab" }, { click: "[role=tab]:nth-child(2)" }];
export const wait = 800;
