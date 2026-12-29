import { useState } from "react";
import { useForm } from "@tanstack/react-form";

export const App = () => {
	const [r, s] = useState("");
	const f = useForm({ defaultValues: { n: "" }, onSubmit: ({ value }) => s(JSON.stringify(value)) });
	return (
		<form
			onSubmit={e => {
				e.preventDefault();
				f.handleSubmit();
			}}
		>
			<f.Field name="n" validators={{ onChange: ({ value }) => (value.length < 2 ? "short" : undefined) }}>
				{x => (
					<>
						<input id="n" value={x.state.value} onChange={e => x.handleChange(e.target.value)} />
						<i>{x.state.meta.errors.join()}</i>
					</>
				)}
			</f.Field>
			<button>s</button>
			<p>{r}</p>
		</form>
	);
};

export const steps = [{ fill: "#n", text: "a" }, { fill: "#n", text: "abc" }, { click: "button" }];
