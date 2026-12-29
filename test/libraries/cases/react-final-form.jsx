import { useState } from "react";
import { Form, Field } from "react-final-form";

export const App = () => {
	const [r, s] = useState("");
	return (
		<Form
			onSubmit={v => s(JSON.stringify(v))}
			validate={v => (v.a ? {} : { a: "need" })}
			render={({ handleSubmit, pristine }) => (
				<form onSubmit={handleSubmit}>
					<Field name="a">
						{({ input, meta }) => (
							<>
								<input id="a" {...input} />
								{meta.touched && meta.error}
							</>
						)}
					</Field>
					{String(pristine)}
					<button id="s">s</button>
					<p>{r}</p>
				</form>
			)}
		/>
	);
};

export const steps = [{ click: "#s" }, { fill: "#a", text: "k" }, { click: "#s" }];
