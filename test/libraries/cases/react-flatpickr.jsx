import { useState } from "react";
import Flatpickr from "react-flatpickr";
import DatePicker from "react-multi-date-picker";
import TimePicker from "react-time-picker";
import Moment from "react-moment";
import ReactTimeAgo from "react-time-ago";
import TimeAgo from "javascript-time-ago";
import en from "javascript-time-ago/locale/en";

TimeAgo.addDefaultLocale(en);
export const App = () => {
	const [d, set] = useState(new Date(2026, 0, 15));
	const [t, setT] = useState("10:00");
	return <><Flatpickr id="f" value={d} onChange={([x]) => set(x)} options={{ dateFormat: "Y-m-d" }}/><b>{d?.toDateString()}</b><DatePicker value={d} onChange={x => set(x?.toDate?.())} id="m"/><TimePicker value={t} onChange={setT} disableClock locale="en-GB"/><i>{t}</i><Moment format="YYYY/MM/DD" date={d}/><Moment diff="2025-01-15" unit="days">{d}</Moment><ReactTimeAgo date={Date.now() - 1000 * 3600 * 5} locale="en" tooltip={false}/></>;
};
export const steps = [{ click: "#f" }, { click: ".flatpickr-day:not(.prevMonthDay) >> nth=4" }, { click: ".rmdp-input" }, { click: ".rmdp-day:not(.rmdp-deactive) >> nth=9" }, { fill: "input[name=hour24], .react-time-picker__inputGroup__hour", text: "12" }];
