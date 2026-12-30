import { EmailEditor } from "@react-email/editor";
import { useState } from "react";

export const App = () => {
	const [n, set] = useState(0);
	return <><EmailEditor content="<p>Hello</p>" onUpdate={() => set(x => x + 1)}/><i>{n > 0 ? "changed" : "same"}</i></>;
};
export const steps = [{ click: ".ProseMirror" }, { type: "abc" }, { key: "Enter" }, { type: "d" }];
