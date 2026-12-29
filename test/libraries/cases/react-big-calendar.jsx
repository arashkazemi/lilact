import { Calendar, dateFnsLocalizer } from "react-big-calendar";
import { format, parse, startOfWeek, getDay } from "date-fns";

const l = dateFnsLocalizer({ format, parse, startOfWeek, getDay, locales: {} });
export const App = () => (
	<div style={{ height: 500 }}>
		<Calendar
			localizer={l}
			defaultDate={new Date(2024, 1, 2)}
			events={[{ title: "E", start: new Date(2024, 1, 5, 10), end: new Date(2024, 1, 5, 12) }]}
		/>
	</div>
);

export const steps = [{ click: ".rbc-btn-group:last-child button:nth-child(2)" }];
