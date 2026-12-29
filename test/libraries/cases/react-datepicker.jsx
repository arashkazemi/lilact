import { useState } from "react";
import DP from "react-datepicker";

export const App = () => {
	const [d, s] = useState(new Date(2024, 1, 2));
	return <DP id="d" selected={d} onChange={s} />;
};

export const steps = [
	{ click: "#d" },
	{ click: ".react-datepicker__day--014" },
	{ click: "#d" },
	{ click: ".react-datepicker__navigation--next" },
];
