import { useState } from "react";
import Highlighter from "react-highlight-words";
import Linkify from "linkify-react";
export const App = () => {
	const [word, set] = useState("a");
	return (
		<>
			<input value={word} onChange={event => set(event.target.value)} />
			<Highlighter searchWords={[word]} autoEscape textToHighlight="a banana is yellow" />
			<Linkify as="p" options={{ target: "_blank" }}>
				see lilact.dev or mail@example.com {word}
			</Linkify>
		</>
	);
};
export const steps = [{ fill: "input", text: "an" }];
