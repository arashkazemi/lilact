import { useState } from "react";
import { useCSVReader, useCSVDownloader, usePapaParse, formatFileSize } from "react-papaparse";

export const App = () => {
	const { CSVReader } = useCSVReader(), { CSVDownloader, Type } = useCSVDownloader(), { readString } = usePapaParse();
	const [rows, set] = useState([]);
	return <>
		<button id="read" onClick={() => readString("a,b\n1,2\n3,4", { complete: x => set(x.data) })}>read</button>
		<CSVDownloader type={Type.Button} filename="a" data={rows}>get</CSVDownloader>
		<CSVReader onUploadAccepted={x => set(x.data)}>{({ getRootProps, acceptedFile, ProgressBar, getRemoveFileProps }) => <><button id="up" type="button" {...getRootProps()}>browse</button><div>{acceptedFile?.name}</div><ProgressBar/></>}</CSVReader>
		<table><tbody>{rows.map((x, i) => <tr key={i}>{x.map((y, j) => <td key={j}>{y}</td>)}</tr>)}</tbody></table>
	</>;
};
export const steps = [{ click: "#read" }, { upload: "input[type=file]" }];
export const wait = 900;
