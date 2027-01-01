import Lilact, { forwardRef, useImperativeHandle, useRef, useState } from "lilact";
import Editor from "./Editor.jsx";
import Rings from "./Rings.jsx";

const MAX_LOGS = 200;

function Failure({ error, onShow, onClose }) {
	const { fileName, lineNumber, name, message, lilact_source, componentStackLog } = error;
	const lines = lilact_source?.code?.split("\n") ?? [];
	const has_line = lineNumber !== null;

	return <div className="failure" role="alert">
		<header>
			<button className="place" onClick={onShow}>{fileName?.replace("demos/", "") ?? "error"}{has_line && `, line ${lineNumber + 1}`}</button>
			<button className="action" onClick={onClose}>close</button>
		</header>
		<p>{name}: {message}</p>
		{has_line && <pre>
			{lines[lineNumber - 1] ?? ""}{"\n"}
			<b>{lines[lineNumber]}</b>{"\n"}
			{lines[lineNumber + 1] ?? ""}
		</pre>}
		{componentStackLog && <pre>{componentStackLog.replace(/in {2}/g, "in ")}</pre>}
	</div>;
}

// The page works with these errors, so they are only listed.
function TypeErrors({ errors, onShow }) {
	return <div className="console types">
		<header>{errors.length === 1 ? "1 type error" : `${errors.length} type errors`}</header>
		<ol>{errors.map(({ fileName, lineNumber, message }, i) => <li key={i} className="error">
			<button className="place" onClick={() => onShow(fileName)}>{fileName.replace("demos/", "")}, line {lineNumber + 1}</button> {message}
		</li>)}</ol>
	</div>;
}

function Console({ logs, onClear }) {
	const scroll = element => { if (element) element.scrollTop = element.scrollHeight; };

	return <div className="console" ref={scroll}>
		<header>console <button className="action" onClick={onClear}>clear</button></header>
		<ol>{logs.map(({ level, text }, i) => <li key={i} className={level}>{text}</li>)}</ol>
	</div>;
}

const Time = ({ label, value }) => <span>{label} <b>{value === undefined ? "–" : value.toFixed(2) + " ms"}</b></span>;

/** Runs the files in a frame. Its ref has a run(file) method, for the file that is changed. */
export default forwardRef(function Preview({ files, pathOf, codeOf, current, error, onError, typeErrors, onTypeErrors, onShowFile, onRestart, onShowError }, ref) {
	const [tab, setTab] = useState("preview");
	const [times, setTimes] = useState({});
	const [logs, setLogs] = useState([]);
	const rings = useRef(null);
	const frame = useRef(null);

	function run(file) {
		const { preview } = frame.current.contentWindow;

		// the imported files may be fixed before the main one has ever worked
		const queue = file === files[0] ? [file] : [file, files[0]];

		try {
			onError(null);
			for (const x of queue) setTimes(preview.run(pathOf(x), codeOf(x), x === files[0]));
		}
		catch (error) {
			onError(frame.current.contentWindow.Lilact.traceError(error));
		}
	}

	useImperativeHandle(ref, () => ({ run }));

	function start() {
		frame.current.contentWindow.preview.connect({
			source: path => {
				const file = files.find(x => pathOf(x) === path);
				return file && codeOf(file);
			},
			onLog: log => setLogs(list => [...list, log].slice(-MAX_LOGS)),
			onError,
			onTypeErrors,
			onRender: () => rings.current?.pulse(),
		});
		run(files[0]);
	}

	function inspect() {
		setTab("preview");
		frame.current.contentWindow.Lilact.toggleInspector().catch(error => onError(Lilact.traceError(error)));
	}

	function transpile() {
		if (current.endsWith(".css")) return "// a style sheet is not transpiled";
		try {
			return frame.current.contentWindow.preview.transpile(codeOf(current), current).trim();
		}
		catch (error) {
			return `// ${error.message}`;
		}
	}

	return <section aria-label="Result">
		<div className="bar">
			<div className="tabs" role="tablist">
				{["preview", "transpiled"].map(x =>
					<button key={x} role="tab" aria-selected={x === tab} onClick={() => setTab(x)}>{x === "preview" ? "Preview" : "Transpiled"}</button>)}
			</div>
			<button className="action" onClick={inspect} title="The components of the preview, what they have, and why they were drawn (Ctrl+Shift+L)">inspect</button>
			<button className="action" onClick={onRestart}>restart</button>
		</div>

		<div className="stage">
			<Rings ref={rings}/>
			<iframe ref={frame} src="preview.html" title="Preview" hidden={tab !== "preview"} onLoad={start}/>
			{tab === "transpiled" && <Editor name="transpiled.jsx" code={transpile()}/>}
			{tab === "preview" && typeErrors.length > 0 && !error && <TypeErrors errors={typeErrors} onShow={onShowFile}/>}
			{tab === "preview" && logs.length > 0 && <Console logs={logs} onClear={() => setLogs([])}/>}
			{error && tab === "preview" && <Failure error={error} onShow={onShowError} onClose={() => onError(null)}/>}
		</div>

		<div className="stats">
			<Time label="transpiled" value={times.transpiled}/>
			<Time label="mounted" value={times.mounted}/>
			<span>{codeOf(current).split("\n").length} lines</span>
		</div>
	</section>;
});
