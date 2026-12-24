import { forwardRef, useImperativeHandle, useRef } from "lilact";

const DOTS = 240;
const RINGS = 14;
const SIZE = 340;
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

const rings = Array.from({ length: RINGS }, () => []);

for (let i = 0; i < DOTS; i++) {
	const radius = Math.sqrt(i / DOTS);
	const angle = i * GOLDEN_ANGLE;

	rings[Math.floor(radius * RINGS)].push(<circle key={i}
		cx={SIZE / 2 * (1 + 0.97 * radius * Math.cos(angle))}
		cy={SIZE / 2 * (1 + 0.97 * radius * Math.sin(angle))}
		r={i ? 2 : 4}/>);
}

/** The rings behind the preview. Every render of the demo lights them from the root out. */
export default forwardRef(function Rings(props, ref) {
	const svg = useRef(null);
	const last_time = useRef(0);

	useImperativeHandle(ref, () => ({
		pulse() {
			const now = performance.now();
			if (now - last_time.current < 900 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
			last_time.current = now;

			[...svg.current.children].forEach((ring, i) => {
				ring.animate({ opacity: [0.1, 0.45, 0.1] }, { duration: 420, delay: i * 38, easing: "ease-out" });
			});
		},
	}), []);

	return <svg className="rings" ref={svg} viewBox={`0 0 ${SIZE} ${SIZE}`} aria-hidden="true">
		{rings.map((dots, i) => <g key={i}>{dots}</g>)}
	</svg>;
});
