import { useState } from "react";
import { Add, Alarm, Edit } from "@carbon/icons-react";
import { MarkGithubIcon, AlertIcon } from "@primer/octicons-react";
import { Iconoir, Airplane, IconoirProvider } from "iconoir-react";
import { FileIcon, defaultStyles } from "react-file-icon";
import { CircleFlag } from "react-circle-flags";

export const App = () => {
	const [n, set] = useState(16);
	return <>
		<button onClick={() => set(x => x + 8)}>larger</button>
		<Add size={n} aria-label="add"/><Alarm size={32} className="a"/><Edit/>
		<MarkGithubIcon size={n}/><AlertIcon size="medium" aria-label="alert"/>
		<IconoirProvider iconProps={{ color: "#c4b0f0", strokeWidth: 1, width: n }}><Iconoir/><Airplane/></IconoirProvider>
		<FileIcon extension={n > 20 ? "pdf" : "docx"} {...defaultStyles[n > 20 ? "pdf" : "docx"]}/>
		<CircleFlag countryCode="ch" height={n}/>
	</>;
};
export const steps = [{ click: "button" }, { click: "button" }];
