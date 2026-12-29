import { useState } from "react";
import Area from "react-textarea-autosize";
export const App = () => {
	const [text, set] = useState("a");
	return <Area minRows={2} maxRows={6} value={text} onChange={event => set(event.target.value)} />;
};
export const steps = [
	{ fill: "textarea", text: "a\nb\nc\nd" },
	{ fill: "textarea", text: "a\nb\nc\nd\ne\nf\ng\nh" },
	{ fill: "textarea", text: "" },
];
