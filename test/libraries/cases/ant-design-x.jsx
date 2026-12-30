import { useState } from "react";
import { Bubble, Conversations, Prompts, Sender, Suggestion, ThoughtChain, Welcome, XProvider } from "@ant-design/x";

export const App = () => {
	const [list, set] = useState(["Hello"]);
	const [text, setText] = useState("");
	return <XProvider><Welcome title="Hi" description="there"/><Conversations items={[{ key: "1", label: "one" }, { key: "2", label: "two" }]} defaultActiveKey="1"/><Bubble.List items={list.map((x, i) => ({ key: i, role: "user", content: x }))} role={{ user: { placement: "end" } }}/><Prompts items={[{ key: "a", description: "ask" }]} onItemClick={() => setText("asked")}/><Sender value={text} onChange={setText} onSubmit={x => { set(y => [...y, x]); setText(""); }}/><ThoughtChain items={[{ title: "think", description: "d" }]}/></XProvider>;
};
export const steps = [{ click: ".ant-conversations-item >> nth=1" }, { click: ".ant-prompts-item" }, { focus: "textarea" }, { type: "!" }, { key: "Enter" }];
export const wait = 900;
