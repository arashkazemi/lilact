import { useState } from "react";
import { CopyToClipboard } from "react-copy-to-clipboard";
export const App = () => {
	const [text, set] = useState("");
	return (
		<CopyToClipboard text="copied text" onCopy={(x, isDone) => set(`${x} ${isDone}`)}>
			<button onClick={() => {}}>copy {text}</button>
		</CopyToClipboard>
	);
};
export const steps = [{ click: "button" }];
