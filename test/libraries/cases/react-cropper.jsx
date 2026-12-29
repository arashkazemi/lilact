import Cropper from "react-cropper";
const image =
	"data:image/svg+xml," +
	encodeURIComponent(
		'<svg xmlns="http://www.w3.org/2000/svg" width="300" height="200"><rect width="300" height="200" fill="red"/></svg>',
	);
export const App = () => <Cropper src={image} style={{ height: 200, width: 300 }} aspectRatio={1} guides={false} />;
export const steps = [];
export const wait = 900;
