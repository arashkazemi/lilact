import { useState } from "react";
import { Editor, EditorState, RichUtils } from "draft-js";
export const App = () => {
	const [state, set] = useState(() => EditorState.createEmpty());
	return (
		<>
			<button
				id="bold"
				onMouseDown={event => {
					event.preventDefault();
					set(RichUtils.toggleInlineStyle(state, "BOLD"));
				}}
			>
				B
			</button>
			<Editor editorState={state} onChange={set} />
			<p>{state.getCurrentContent().getPlainText()}</p>
		</>
	);
};
export const steps = [{ click: "[contenteditable]" }, { type: "ab" }, { click: "#bold" }, { type: "cd" }];
