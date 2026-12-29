import { useState } from "react";
import "react-dates/initialize";
import moment from "moment";
import { SingleDatePicker } from "react-dates";
export const App = () => {
	const [date, set] = useState(moment("2026-05-04"));
	const [focused, setFocused] = useState(false);
	return (
		<SingleDatePicker
			id="d"
			date={date}
			focused={focused}
			onDateChange={set}
			onFocusChange={x => setFocused(x.focused)}
			isOutsideRange={() => false}
		/>
	);
};
export const steps = [{ click: "#d" }];
export const wait = 900;
