import { useCreateBlockNote } from "@blocknote/react";
import { BlockNoteView } from "@blocknote/mantine";
export const App = () => {
	const editor = useCreateBlockNote({
		initialContent: [
			{ id: "a", type: "heading", content: "Title" },
			{ id: "b", type: "paragraph", content: "text" },
		],
	});
	return <BlockNoteView editor={editor} />;
};
export const steps = [{ click: "[data-id=b] p" }, { key: "End" }, { type: " more" }];
export const wait = 1200;
