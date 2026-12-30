import { MapContainer, Marker, Popup } from "react-leaflet";
import MarkerClusterGroup from "react-leaflet-cluster";
import { useState } from "react";

export const App = () => {
	const [n, set] = useState(4);
	return <><button id="more" onClick={() => set(x => x + 2)}>more</button><MapContainer center={[47, 8]} zoom={8} maxZoom={18} style={{ width: 300, height: 200 }} zoomAnimation={false} fadeAnimation={false}><MarkerClusterGroup animate={false} chunkedLoading={false}>{Array.from({ length: n }, (_, i) => <Marker key={i} position={[47 + (i % 2) + i / 100, 8 + i / 100]}><Popup>p{i}</Popup></Marker>)}</MarkerClusterGroup></MapContainer></>;
};
export const steps = [{ send: "#more" }, { send: ".marker-cluster" }];
