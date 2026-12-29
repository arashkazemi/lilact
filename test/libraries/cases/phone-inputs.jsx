import { useState } from "react";
import { PhoneInput } from "react-international-phone";
import OtherInput from "react-phone-input-2";
const Other = OtherInput.default ?? OtherInput;
export const App = () => {
	const [a, setA] = useState("");
	const [b, setB] = useState("41");
	return (
		<>
			<PhoneInput defaultCountry="ch" value={a} onChange={setA} inputProps={{ id: "a" }} />
			<Other country="ch" value={b} onChange={setB} inputProps={{ id: "b" }} />
			<p>
				{a} {b}
			</p>
		</>
	);
};
export const steps = [
	{ focus: "#a" },
	{ type: "791234567" },
	{ focus: "#b" },
	{ type: "7912" },
	{ click: ".react-international-phone-country-selector-button" },
];
