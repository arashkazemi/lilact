import { useState } from "react";
import { OTPInput } from "input-otp";
export const App = () => {
	const [value, set] = useState("");
	return (
		<>
			<OTPInput
				maxLength={4}
				value={value}
				onChange={set}
				render={({ slots }) => (
					<div>
						{slots.map((x, i) => (
							<i key={i} data-active={x.isActive}>
								{x.char ?? "_"}
								{x.hasFakeCaret && "|"}
							</i>
						))}
					</div>
				)}
			/>
			<b>{value}</b>
		</>
	);
};
export const steps = [{ focus: "input" }, { type: "12" }, { key: "Backspace" }, { type: "345" }];
