import { useState } from "react";
import { EditorState, ContentState, convertToRaw } from "draft-js";
import { Editor } from "react-draft-wysiwyg";

export const App = () => {
	const [state, set] = useState(() => EditorState.createWithContent(ContentState.createFromText("Hello")));
	return <><Editor editorState={state} onEditorStateChange={set} toolbar={{ options: ["inline", "blockType", "list", "link"] }}/><output>{convertToRaw(state.getCurrentContent()).blocks.map(x => `${x.type}:${x.text}`).join()}</output></>;
};
export const steps = [{ click: "[contenteditable]" }, { type: "abc" }, { click: ".rdw-dropdown-wrapper a" }, { click: ".rdw-dropdownoption-default:nth-child(2)" }, { click: ".rdw-list-wrapper .rdw-option-wrapper" }];
