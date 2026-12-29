import { useState } from "react";
import { Document, Page, pdfjs } from "react-pdf";
pdfjs.GlobalWorkerOptions.workerPort = null;
pdfjs.GlobalWorkerOptions.workerSrc = "data:text/javascript,";
export const App = () => {
	const [file, set] = useState(null);
	return (
		<>
			<button onClick={() => set({ data: new TextEncoder().encode("not a pdf") })}>load</button>
			<Document file={file} loading="loading" noData="nothing" error="wrong" onLoadError={() => {}} onSourceError={() => {}}>
				<Page pageNumber={1} />
			</Document>
		</>
	);
};
export const steps = [{ click: "button" }];
export const wait = 900;
