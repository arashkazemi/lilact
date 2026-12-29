import { useState } from "react";
import { Puck, Render } from "@puckeditor/core";
const config = {
	components: {
		Heading: { fields: { text: { type: "text" } }, defaultProps: { text: "Heading" }, render: ({ text }) => <h1>{text}</h1> },
	},
};
const data = { root: {}, content: [{ type: "Heading", props: { id: "h1", text: "Hello" } }] };
export const App = () => {
	const [edit, set] = useState(false);
	return (
		<>
			<button id="edit" onClick={() => set(true)}>
				edit
			</button>
			<Render config={config} data={data} />
			{edit && <Puck config={config} data={data} iframe={{ enabled: false }} />}
		</>
	);
};
export const steps = [{ click: "#edit" }];
export const wait = 2000;
