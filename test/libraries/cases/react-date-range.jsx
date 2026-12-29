import { useState } from "react";
import { Calendar, DateRange } from "react-date-range";
const day = x => new Date(2026, 4, x);
export const App = () => {
	const [date, set] = useState(day(4));
	const [range, setRange] = useState([{ startDate: day(4), endDate: day(8), key: "selection" }]);
	return (
		<>
			<Calendar date={date} onChange={set} />
			<p>{date.getDate()}</p>
			<DateRange ranges={range} onChange={x => setRange([x.selection])} />
			<p>
				{range[0].startDate.getDate()} {range[0].endDate.getDate()}
			</p>
		</>
	);
};
export const steps = [{ click: ".rdrDayNumber:has-text('15') >> nth=0" }, { click: ".rdrNextButton >> nth=0" }];
export const wait = 700;
