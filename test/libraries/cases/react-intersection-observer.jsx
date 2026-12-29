import { InView, useInView } from "react-intersection-observer";
export const App = () => {
	const { ref, inView } = useInView({ threshold: 0.5 });
	return (
		<>
			<b style={{ position: "fixed" }}>{String(inView)}</b>
			<div style={{ height: 1500 }} />
			<p ref={ref}>target</p>
			<InView triggerOnce>{({ inView, ref }) => <i ref={ref}>{String(inView)}</i>}</InView>
		</>
	);
};
export const steps = [
	{ scroll: "html", to: 1500 },
	{ scroll: "html", to: 0 },
];
