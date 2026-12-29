import { useState } from "react";
import C from "react-calendar";

export const App = () => {
	const [d, s] = useState(new Date(2024, 1, 2));
	return (
		<>
			<C value={d} onChange={s} locale="en-US" />
			<p>{d.toDateString()}</p>
		</>
	);
};

export const steps = [{ click: ".react-calendar__month-view__days button:nth-child(20)" }, { click: ".react-calendar__navigation__label" }];
