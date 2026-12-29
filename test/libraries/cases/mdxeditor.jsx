import { useState } from "react";
import {
	BoldItalicUnderlineToggles,
	MDXEditor,
	UndoRedo,
	headingsPlugin,
	listsPlugin,
	quotePlugin,
	toolbarPlugin,
} from "@mdxeditor/editor";
export const App = () => {
	const [text, set] = useState("");
	return (
		<>
			<MDXEditor
				markdown={"# Title\n\ntext"}
				onChange={set}
				plugins={[
					headingsPlugin(),
					listsPlugin(),
					quotePlugin(),
					toolbarPlugin({
						toolbarContents: () => (
							<>
								<UndoRedo />
								<BoldItalicUnderlineToggles />
							</>
						),
					}),
				]}
			/>
			<pre>{text}</pre>
		</>
	);
};
export const steps = [{ click: "[contenteditable] p" }, { key: "End" }, { type: "abc" }, { key: "Control+b" }, { type: "bold" }];
export const wait = 900;
