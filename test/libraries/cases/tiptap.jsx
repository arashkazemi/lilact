import { useEditor, EditorContent } from "@tiptap/react";
import SK from "@tiptap/starter-kit";

export const App = () => {
	const e = useEditor({ extensions: [SK], content: "<p>hello</p>", immediatelyRender: true });
	return (
		<>
			<button id="b" onClick={() => e.chain().focus().toggleBold().run()}>
				B
			</button>
			<EditorContent editor={e} />
		</>
	);
};

export const steps = [{ click: ".ProseMirror" }, { key: "End" }, { type: " you" }, { click: "#b" }, { type: "bold" }];
