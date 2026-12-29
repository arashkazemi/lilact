import { useState } from "react";
import PhoneInput from "react-phone-number-input";
export const App = () => {
	const [value, set] = useState();
	return (
		<>
			<PhoneInput defaultCountry="CH" value={value} onChange={set} />
			<b>{value}</b>
		</>
	);
};
export const steps = [{ click: "input" }, { type: "0791234567" }, { select: "select", value: "DE" }];
