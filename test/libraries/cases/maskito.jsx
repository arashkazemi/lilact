import { useState } from "react";
import { useMaskito } from "@maskito/react";
import { maskitoNumberOptionsGenerator } from "@maskito/kit";
import MaskedInput from "react-text-mask";

const options = maskitoNumberOptionsGenerator({ thousandSeparator: "_", maximumFractionDigits: 2 });
export const App = () => {
	const ref = useMaskito({ options });
	const [v, set] = useState("");
	const [t, setT] = useState("");
	return <><input id="n" ref={ref} value={v} onInput={x => set(x.currentTarget.value)}/><i>{v}</i><MaskedInput id="m" mask={["(", /\d/, /\d/, ")", " ", /\d/, /\d/]} value={t} onChange={x => setT(x.target.value)}/><b>{t}</b></>;
};
export const steps = [{ focus: "#n" }, { type: "1234567.891" }, { focus: "#m" }, { type: "0791" }, { key: "Backspace" }];
