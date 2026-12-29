import { useState } from "react";
import CountUp, { useCountUp } from "react-countup";
import { useRef } from "react";
const Hook = () => {
	const ref = useRef(null);
	useCountUp({ ref, end: 10, duration: 0.05 });
	return <b ref={ref} />;
};
export const App = () => {
	const [end, set] = useState(1000);
	return (
		<>
			<button onClick={() => set(2500)}>more</button>
			<CountUp end={end} duration={0.05} separator="," prefix="$" />
			<Hook />
		</>
	);
};
export const steps = [{ click: "button" }];
export const wait = 900;
