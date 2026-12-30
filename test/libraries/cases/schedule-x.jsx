import "temporal-polyfill/global";
import { useCalendarApp, ScheduleXCalendar } from "@schedule-x/react";
import { createViewDay, createViewMonthGrid, createViewWeek } from "@schedule-x/calendar";

const at = x => Temporal.ZonedDateTime.from(`${x}[UTC]`);
const Event = ({ calendarEvent }) => <b className="own">{calendarEvent.title}</b>;
export const App = () => {
	const app = useCalendarApp({ timezone: "UTC", selectedDate: Temporal.PlainDate.from("2026-01-07"), views: [createViewWeek(), createViewDay(), createViewMonthGrid()], events: [{ id: 1, title: "One", start: at("2026-01-06T03:00:00"), end: at("2026-01-06T05:00:00") }] });
	return <div style={{ width: 800, height: 500 }}><ScheduleXCalendar calendarApp={app} customComponents={{ timeGridEvent: Event }}/></div>;
};
export const steps = [{ click: ".sx__today-button" }];
export const wait = 900;
