import { useState } from "react";
import Editor from "react-simple-code-editor";
import AceEditor from "react-ace";
export const App = () => {
	const [code, set] = useState("let a = 1;");
	return (
		<>
			<Editor value={code} onValueChange={set} highlight={x => x.split(" ").map((y, i) => <b key={i}>{y} </b>)} padding={5} />
			<AceEditor name="ace" value={code} onChange={set} width="300px" height="100px" setOptions={{ useWorker: false }} />
		</>
	);
};
export const steps = [{ click: "textarea" }, { key: "End" }, { key: "Tab" }, { type: "x" }];
export const wait = 700;
