import { useState } from "react";
import { CKEditor } from "@ckeditor/ckeditor5-react";
import { ClassicEditor, Essentials, Paragraph, Bold, Italic } from "ckeditor5";

export const App = () => {
	const [text, set] = useState("");
	return <><CKEditor editor={ClassicEditor} config={{ licenseKey: "GPL", plugins: [Essentials, Paragraph, Bold, Italic], toolbar: ["bold", "italic", "undo"], root: { initialData: "<p>Hello</p>" } }} onChange={(_, x) => set(x.getData())}/><output>{text}</output></>;
};
export const steps = [{ click: ".ck-content" }, { type: "abc" }, { click: ".ck-toolbar button" }, { type: "d" }];
export const wait = 900;
