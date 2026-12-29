import { Editor } from "@tinymce/tinymce-react";
import tinymce from "tinymce";
import "tinymce/icons/default";
import "tinymce/models/dom";
import "tinymce/themes/silver";
import { useState } from "react";
export const App = () => {
	const [text, set] = useState("<p>a</p>");
	return (
		<>
			<Editor
				id="editor"
				licenseKey="gpl"
				value={text}
				onEditorChange={set}
				init={{ menubar: false, skin: false, content_css: false, inline: true, promotion: false }}
			/>
			<p>{text}</p>
		</>
	);
};
export const steps = [{ click: "#editor" }, { key: "End" }, { type: "b" }];
export const wait = 1500;
