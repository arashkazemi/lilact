import { useState } from "react";
import AvatarEditor from "react-avatar-editor";
const image =
	"data:image/svg+xml," +
	encodeURIComponent(
		'<svg xmlns="http://www.w3.org/2000/svg" width="300" height="200"><rect width="300" height="200" fill="red"/></svg>',
	);
export const App = () => {
	const [scale, set] = useState(1);
	return (
		<>
			<AvatarEditor image={image} width={100} height={100} border={10} scale={scale} />
			<button onClick={() => set(2)}>{scale}</button>
		</>
	);
};
export const steps = [{ click: "button" }];
export const wait = 900;
