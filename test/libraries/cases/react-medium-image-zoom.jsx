import Zoom from "react-medium-image-zoom";
const image =
	"data:image/svg+xml," +
	encodeURIComponent(
		'<svg xmlns="http://www.w3.org/2000/svg" width="300" height="200"><rect width="300" height="200" fill="red"/></svg>',
	);
export const App = () => (
	<Zoom>
		<img alt="square" src={image} width="100" />
	</Zoom>
);
export const steps = [{ send: "[data-rmiz-btn-zoom]" }, { key: "Escape" }];
export const wait = 900;
