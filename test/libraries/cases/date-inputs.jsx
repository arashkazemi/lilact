import { useState } from "react";
import DatePicker from "react-date-picker";
import Datetime from "react-datetime";
const Time = Datetime.default ?? Datetime;
export const App = () => {
	const [date, set] = useState(new Date(2026, 4, 4));
	return (
		<>
			<DatePicker value={date} onChange={set} locale="en-US" />
			<p>{date?.getDate()}</p>
			<Time initialValue={new Date(2026, 4, 4, 10)} utc={false} />
		</>
	);
};
export const steps = [{ click: ".react-date-picker__calendar-button" }, { click: "abbr:text-is('12')" }, { click: ".rdt input" }];
export const wait = 700;
