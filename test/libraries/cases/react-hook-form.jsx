import { useState } from "react";
import { useForm, Controller, useFieldArray } from "react-hook-form";

export const App = () => {
	const {
		register,
		handleSubmit,
		control,
		watch,
		formState: { errors, isDirty },
	} = useForm({ defaultValues: { a: "", l: [{ v: "1" }] } });
	const f = useFieldArray({ control, name: "l" });
	const [r, s] = useState("");
	return (
		<form onSubmit={handleSubmit(v => s(JSON.stringify(v)))}>
			<input id="a" {...register("a", { required: "req" })} />
			{errors.a?.message}
			{String(isDirty)}
			{watch("a")}
			{f.fields.map((x, i) => (
				<input key={x.id} {...register("l." + i + ".v")} />
			))}
			<button id="p" type="button" onClick={() => f.append({ v: "n" })}>
				+
			</button>
			<button id="s">s</button>
			<p>{r}</p>
		</form>
	);
};

export const steps = [{ click: "#s" }, { fill: "#a", text: "q" }, { click: "#p" }, { click: "#s" }];
