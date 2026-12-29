import { useState, useRef } from "react";
import { Swiper, SwiperSlide } from "swiper/react";

export const App = () => {
	const [i, s] = useState(0);
	const r = useRef();
	return (
		<>
			<button id="n" onClick={() => r.current.slideNext(0)}>
				{i}
			</button>
			<Swiper
				style={{ width: 200 }}
				onSwiper={x => {
					r.current = x;
				}}
				onSlideChange={x => s(x.activeIndex)}
			>
				<SwiperSlide>a</SwiperSlide>
				<SwiperSlide>b</SwiperSlide>
			</Swiper>
		</>
	);
};

export const steps = [{ click: "#n" }];
