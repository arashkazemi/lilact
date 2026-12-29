import { useState } from "react";
import { Formik, Form, Field, ErrorMessage, FieldArray } from "formik";

export const App = () => {
	const [r, s] = useState("");
	return (
		<Formik initialValues={{ a: "", l: ["x"] }} validate={v => (v.a ? {} : { a: "need" })} onSubmit={v => s(JSON.stringify(v))}>
			{({ values }) => (
				<Form>
					<Field name="a" id="a" />
					<ErrorMessage name="a" component="i" />
					<FieldArray name="l">
						{h => (
							<div>
								{values.l.map((x, i) => (
									<Field key={i} name={"l." + i} />
								))}
								<button id="p" type="button" onClick={() => h.push("n")}>
									+
								</button>
							</div>
						)}
					</FieldArray>
					<button id="s" type="submit">
						s
					</button>
					<p>{r}</p>
				</Form>
			)}
		</Formik>
	);
};

export const steps = [{ click: "#s" }, { fill: "#a", text: "k" }, { click: "#p" }, { click: "#s" }];
