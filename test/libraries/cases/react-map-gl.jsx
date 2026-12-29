import { useState } from "react";
import * as maplibregl from "maplibre-gl";
import { Map, Marker, NavigationControl, Popup } from "react-map-gl/maplibre";
export const App = () => {
	const [on, set] = useState(false);
	return (
		<>
			<button id="b" onClick={() => set(!on)}>
				popup
			</button>
			<Map
				mapLib={maplibregl}
				initialViewState={{ longitude: 8, latitude: 47, zoom: 4 }}
				style={{ width: 400, height: 300 }}
				mapStyle={{ version: 8, sources: {}, layers: [] }}
			>
				<Marker longitude={8} latitude={47}>
					<b>pin</b>
				</Marker>
				<NavigationControl />
				{on && (
					<Popup longitude={8} latitude={47} onClose={() => set(false)}>
						text
					</Popup>
				)}
			</Map>
		</>
	);
};
export const steps = [{ click: "#b" }, { click: "#b" }];
export const wait = 1200;
