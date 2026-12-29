import { useState } from "react";
import { DayPicker } from "react-day-picker";

export const App = () => {
	const [d, s] = useState();
	return (
		<>
			<DayPicker mode="single" selected={d} onSelect={s} defaultMonth={new Date(2024, 1, 1)} today={new Date(2024, 1, 2)} />
			<p>{d?.toDateString()}</p>
		</>
	);
};

export const steps = [{ click: "td[data-day='2024-02-14'] button" }, { click: "button.rdp-button_next" }];
