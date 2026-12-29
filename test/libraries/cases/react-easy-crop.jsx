import { useState } from "react";
import Cropper from "react-easy-crop";
const image =
	"data:image/svg+xml," +
	encodeURIComponent(
		'<svg xmlns="http://www.w3.org/2000/svg" width="300" height="200"><rect width="300" height="200" fill="red"/></svg>',
	);
export const App = () => {
	const [crop, setCrop] = useState({ x: 0, y: 0 });
	const [zoom, setZoom] = useState(1);
	const [area, setArea] = useState();
	return (
		<>
			<div style={{ position: "relative", width: 300, height: 200 }}>
				<Cropper
					image={image}
					crop={crop}
					zoom={zoom}
					aspect={1}
					onCropChange={setCrop}
					onZoomChange={setZoom}
					onCropComplete={(_, x) => setArea(x)}
				/>
			</div>
			<button onClick={() => setZoom(2)}>{JSON.stringify(area)}</button>
		</>
	);
};
export const steps = [
	{ click: "button" },
	{
		drag: [
			[150, 100],
			[180, 110],
		],
	},
];
export const wait = 800;
