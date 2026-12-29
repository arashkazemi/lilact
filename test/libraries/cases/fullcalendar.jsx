import { useState } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGrid from "@fullcalendar/react/daygrid";
import theme from "@fullcalendar/react/themes/classic";
export const App = () => {
	const [events, set] = useState([{ title: "one", date: "2026-05-04" }]);
	return (
		<>
			<button id="add" onClick={() => set([...events, { title: "two", date: "2026-05-12" }])}>
				add
			</button>
			<FullCalendar
				plugins={[dayGrid, theme]}
				initialView="dayGridMonth"
				initialDate="2026-05-01"
				events={events}
				eventContent={({ event }) => <b>{event.title}</b>}
			/>
		</>
	);
};
export const steps = [{ click: "#add" }, { click: "text=one" }];
export const wait = 700;
