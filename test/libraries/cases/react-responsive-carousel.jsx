import { useState } from "react";
import { Carousel } from "react-responsive-carousel";
import Swipe from "react-easy-swipe";
export const App = () => {
	const [n, set] = useState(0);
	return (
		<>
			<Carousel showThumbs={false} transitionTime={0} onChange={set}>
				{[1, 2, 3].map(x => (
					<div key={x}>
						<p>slide {x}</p>
					</div>
				))}
			</Carousel>
			<b>{n}</b>
			<Swipe onSwipeStart={() => {}}>
				<i>swipe</i>
			</Swipe>
		</>
	);
};
export const steps = [{ send: ".control-next" }, { send: ".dot:last-child" }, { send: ".control-prev" }];
export const wait = 700;
