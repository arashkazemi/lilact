import { useState } from "react";
import { Circle, MapContainer, Marker, Popup, useMapEvents } from "react-leaflet";
import { divIcon } from "leaflet";
const Clicks = ({ onClick }) => {
	useMapEvents({ click: event => onClick(event.latlng.lat.toFixed(1)) });
	return null;
};
export const App = () => {
	const [at, set] = useState("none");
	const [n, setN] = useState(1);
	return (
		<>
			<button onClick={() => setN(n + 1)}>{at}</button>
			<MapContainer center={[47, 8]} zoom={5} style={{ height: 300, width: 400 }} zoomAnimation={false} fadeAnimation={false}>
				<Clicks onClick={set} />
				{Array.from({ length: n }, (_, i) => (
					<Marker key={i} position={[47 + i, 8]} icon={divIcon({ className: "pin" })}>
						<Popup>place {i}</Popup>
					</Marker>
				))}
				<Circle center={[47, 8]} radius={n * 50000} />
			</MapContainer>
		</>
	);
};
export const steps = [{ click: "button" }, { click: ".pin" }, { clickAt: [100, 200] }, { click: ".leaflet-control-zoom-in" }];
export const wait = 800;
