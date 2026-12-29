import { useState } from "react";
import Form from "@rjsf/core";
import validator from "@rjsf/validator-ajv8";
const schema = {
	type: "object",
	required: ["name"],
	properties: {
		name: { type: "string", title: "Name" },
		age: { type: "integer", minimum: 1 },
		isOk: { type: "boolean", title: "ok" },
		color: { type: "string", enum: ["red", "blue"] },
		list: { type: "array", items: { type: "string" } },
	},
};
export const App = () => {
	const [text, set] = useState("");
	return (
		<>
			<Form schema={schema} validator={validator} onSubmit={({ formData }) => set(JSON.stringify(formData))} />
			<p>{text}</p>
		</>
	);
};
export const steps = [
	{ click: "button[type=submit]" },
	{ fill: "#root_name", text: "Ann" },
	{ fill: "#root_age", text: "5" },
	{ click: "#root_isOk" },
	{ click: ".rjsf-array-item-add button, .btn-add" },
	{ click: "button[type=submit]" },
];
