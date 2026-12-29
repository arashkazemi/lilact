import { Editor, defaultValueCtx, rootCtx } from "@milkdown/kit/core";
import { commonmark } from "@milkdown/kit/preset/commonmark";
import { Milkdown, MilkdownProvider, useEditor } from "@milkdown/react";
const Text = () => {
	useEditor(root =>
		Editor.make()
			.config(ctx => {
				ctx.set(rootCtx, root);
				ctx.set(defaultValueCtx, "# Title\n\ntext");
			})
			.use(commonmark),
	);
	return <Milkdown />;
};
export const App = () => (
	<MilkdownProvider>
		<Text />
	</MilkdownProvider>
);
export const steps = [{ click: ".ProseMirror p" }, { key: "End" }, { type: "abc" }];
export const wait = 900;
