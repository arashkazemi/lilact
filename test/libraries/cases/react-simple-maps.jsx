import { useState } from "react";
import { ComposableMap, Geographies, Geography, Marker, ZoomableGroup } from "react-simple-maps";
const world = {
	type: "FeatureCollection",
	features: [
		{
			type: "Feature",
			properties: { name: "square" },
			geometry: {
				type: "Polygon",
				coordinates: [
					[
						[0, 0],
						[0, 40],
						[40, 40],
						[40, 0],
						[0, 0],
					],
				],
			},
		},
	],
};
export const App = () => {
	const [name, set] = useState("");
	return (
		<>
			<p>{name}</p>
			<ComposableMap width={400} height={300}>
				<ZoomableGroup>
					<Geographies geography={world}>
						{({ geographies }) => geographies.map((x, i) => <Geography key={i} geography={x} onClick={() => set("clicked")} />)}
					</Geographies>
					<Marker coordinates={[8, 47]}>
						<circle r={4} />
					</Marker>
				</ZoomableGroup>
			</ComposableMap>
		</>
	);
};
export const steps = [{ send: "path" }];
