import { useState } from "react";
import { JsonForms } from "@jsonforms/react";
import { vanillaCells, vanillaRenderers } from "@jsonforms/vanilla-renderers";

const schema = { type: "object", properties: { name: { type: "string", minLength: 3 }, age: { type: "integer" }, ok: { type: "boolean" }, kind: { type: "string", enum: ["a", "b"] }, list: { type: "array", items: { type: "object", properties: { x: { type: "string" } } } } }, required: ["name"] };
export const App = () => {
	const [data, set] = useState({ name: "Ada", list: [{ x: "1" }] });
	return <><JsonForms schema={schema} data={data} renderers={vanillaRenderers} cells={vanillaCells} onChange={x => set(x.data)}/><pre>{JSON.stringify(data)}</pre></>;
};
export const steps = [{ fill: "input[type=text]", text: "Al" }, { fill: "input[type=number]", text: "36" }, { click: "input[type=checkbox]" }, { select: "select", value: "b" }, { send: ".array-table-layout button, .array-control-layout button, button" }];
