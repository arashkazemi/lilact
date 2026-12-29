import { useState } from "react";
import { EditorProvider, PortableTextEditable, defineSchema, useEditor } from "@portabletext/editor";
import { EventListenerPlugin } from "@portabletext/editor/plugins";
const schema = defineSchema({ decorators: [{ name: "strong" }], styles: [{ name: "normal" }, { name: "h1" }] });
const Bold = () => {
	const editor = useEditor();
	return (
		<button id="bold" onClick={() => editor.send({ type: "decorator.toggle", decorator: "strong" })}>
			B
		</button>
	);
};
export const App = () => {
	const [text, set] = useState("");
	return (
		<>
			<EditorProvider initialConfig={{ schemaDefinition: schema }}>
				<EventListenerPlugin
					on={event => {
						if (event.type === "mutation") set(event.value?.map(x => x.children.map(y => y.text).join("|")).join());
					}}
				/>
				<Bold />
				<PortableTextEditable renderDecorator={({ children }) => <strong>{children}</strong>} />
			</EditorProvider>
			<p>{text}</p>
		</>
	);
};
export const steps = [{ click: "[contenteditable]" }, { type: "hello" }];
export const wait = 1200;
