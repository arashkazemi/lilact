import { useState } from "react";
import { AxisBottom, AxisLeft } from "@visx/axis";
import { Group } from "@visx/group";
import { scaleBand, scaleLinear } from "@visx/scale";
import { Bar, LinePath, Pie } from "@visx/shape";
import { useTooltip, TooltipWithBounds } from "@visx/tooltip";
export const App = () => {
	const [data, set] = useState([3, 7, 5]);
	const tip = useTooltip();
	const x = scaleBand({ domain: data.map((_, i) => i), range: [0, 200], padding: 0.2 });
	const y = scaleLinear({ domain: [0, 10], range: [150, 0] });
	return (
		<>
			<button onClick={() => set([...data, 9])}>add</button>
			<svg width={400} height={200}>
				<Group left={40} top={10}>
					{data.map((d, i) => (
						<Bar
							key={i}
							className="bar"
							x={x(i)}
							y={y(d)}
							width={x.bandwidth()}
							height={150 - y(d)}
							onMouseMove={() => tip.showTooltip({ tooltipData: d, tooltipLeft: x(i), tooltipTop: y(d) })}
							onMouseLeave={tip.hideTooltip}
						/>
					))}
					<LinePath data={data} x={(_, i) => x(i)} y={y} stroke="red" />
					<AxisLeft scale={y} />
					<AxisBottom scale={x} top={150} />
				</Group>
				<Group left={320} top={80}>
					<Pie data={data} pieValue={d => d} outerRadius={50} />
				</Group>
			</svg>
			{tip.tooltipOpen && (
				<TooltipWithBounds left={tip.tooltipLeft} top={tip.tooltipTop}>
					{tip.tooltipData}
				</TooltipWithBounds>
			)}
		</>
	);
};
export const steps = [{ click: "button" }, { hover: ".bar:nth-child(2)" }, { moveTo: [700, 500] }];
