import { useState } from "react";
import { IMaskInput, useIMask } from "react-imask";
import CurrencyInput from "react-currency-input-field";
import { Rifm } from "rifm";
const Hook = () => {
	const { ref, value } = useIMask({ mask: "00-00" });
	return (
		<>
			<input id="hook" ref={ref} />
			<i>{value}</i>
		</>
	);
};
export const App = () => {
	const [value, set] = useState("");
	const [money, setMoney] = useState("");
	const [n, setN] = useState("");
	return (
		<>
			<IMaskInput id="phone" mask="+{41} 00 000" value={value} onAccept={set} />
			<b>{value}</b>
			<Hook />
			<CurrencyInput id="money" prefix="$" decimalsLimit={2} onValueChange={x => setMoney(x ?? "")} />
			<b>{money}</b>
			<Rifm value={n} onChange={setN} format={x => (x.match(/\d+/g) ?? []).join("").replace(/(\d)(?=(\d{3})+$)/g, "$1,")}>
				{({ value, onChange }) => <input id="rifm" value={value} onChange={onChange} />}
			</Rifm>
		</>
	);
};
export const steps = [
	{ focus: "#phone" },
	{ type: "791234" },
	{ focus: "#hook" },
	{ type: "1234" },
	{ focus: "#money" },
	{ type: "1234.5" },
	{ key: "Tab" },
	{ focus: "#rifm" },
	{ type: "1234567" },
];
