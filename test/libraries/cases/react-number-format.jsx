import { useState } from "react";
import { NumericFormat } from "react-number-format";
import { IMaskInput } from "react-imask";

export const App = () => {
	const [v, s] = useState("");
	return (
		<>
			<NumericFormat id="n" thousandSeparator onValueChange={x => s(x.value)} />
			<IMaskInput id="m" mask="000-000" />
			<p>{v}</p>
		</>
	);
};

export const steps = [{ click: "#n" }, { type: "1234567" }, { key: "Backspace" }, { click: "#m" }, { type: "123456" }];
