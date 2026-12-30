import { useState } from "react";
import { useKeenSlider } from "keen-slider/react";
import Carousel from "react-multi-carousel";
import { Splide, SplideSlide } from "@splidejs/react-splide";

export const App = () => {
	const [at, set] = useState(0);
	const [ref, slider] = useKeenSlider({ initial: 0, slideChanged: x => set(x.track.details.rel), created: () => set(0) });
	return <div style={{ width: 300 }}>
		<div ref={ref} className="keen-slider">{[1, 2, 3].map(x => <div key={x} className="keen-slider__slide">{x}</div>)}</div><button id="k" onClick={() => slider.current?.moveToIdx(1, true, { duration: 0 })}>{at}</button>
		<Carousel responsive={{ d: { breakpoint: { max: 3000, min: 0 }, items: 2 } }} infinite showDots>{[1, 2, 3, 4].map(x => <p key={x}>{x}</p>)}</Carousel>
		<Splide options={{ speed: 0, perPage: 1 }} aria-label="s">{[1, 2, 3].map(x => <SplideSlide key={x}>{x}</SplideSlide>)}</Splide>
	</div>;
};
export const steps = [{ send: "#k" }, { send: ".react-multiple-carousel__arrow--right" }, { send: ".splide__arrow--next" }];
export const wait = 900;
