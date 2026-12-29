import { useState } from "react";
import { useDropzone } from "react-dropzone";

export const App = () => {
	const [f, s] = useState([]);
	const d = useDropzone({ onDrop: s });
	return (
		<div id="d" {...d.getRootProps()}>
			<input id="f" {...d.getInputProps()} />
			{d.isDragActive && "over"}
			{f.map(x => x.name)}
		</div>
	);
};

export const steps = [{ upload: "#f" }];
