import { useState } from "react";
import Switch from "react-switch";
import { Range, getTrackBackground } from "react-range";
import ReactSlider from "react-slider";
import { ReactCompareSlider } from "react-compare-slider";
const Toggle = Switch.default ?? Switch;
export const App = () => {
	const [on, set] = useState(false);
	const [values, setValues] = useState([20]);
	return (
		<>
			<Toggle checked={on} onChange={set} id="switch" />
			<Range
				min={0}
				max={100}
				values={values}
				onChange={setValues}
				renderTrack={({ props, children }) => (
					<div
						{...props}
						style={{
							...props.style,
							height: 6,
							width: 200,
							margin: 20,
							background: getTrackBackground({ values, colors: ["red", "#ccc"], min: 0, max: 100 }),
						}}
					>
						{children}
					</div>
				)}
				renderThumb={({ props: { key, ...props } }) => (
					<div key={key} {...props} id="thumb" style={{ ...props.style, height: 20, width: 20 }} />
				)}
			/>
			<b>
				{values[0]} {String(on)}
			</b>
			<ReactSlider
				defaultValue={[10, 40]}
				ariaLabel={["low", "high"]}
				renderThumb={({ key, ...props }, state) => (
					<div key={key} {...props}>
						{state.valueNow}
					</div>
				)}
			/>
			<div style={{ width: 200 }}>
				<ReactCompareSlider itemOne={<p>one</p>} itemTwo={<p>two</p>} />
			</div>
		</>
	);
};
export const steps = [
	{ send: "#switch" },
	{ focus: "#thumb" },
	{ key: "ArrowRight" },
	{ focus: "[aria-label=low]" },
	{ key: "ArrowRight" },
];
