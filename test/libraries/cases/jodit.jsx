import { useState } from "react";
import JoditEditor from "jodit-react";

export const App = () => {
	const [v, set] = useState("<p>Hello</p>");
	return <><JoditEditor value={v} config={{ toolbar: true, buttons: "bold,italic", showCharsCounter: false }} onChange={set}/><output>{v}</output></>;
};
export const steps = [{ click: ".jodit-wysiwyg" }, { type: "abc" }, { click: ".jodit-toolbar-button_bold button" }, { type: "d" }];
export const wait = 900;
