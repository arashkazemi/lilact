import { useState, useEffect, useRef } from "lilact";
import { docsOf } from "./demos.jsx";
import Editor from "./Editor.jsx";
import Preview from "./Preview.jsx";

const pathOf = file => `demos/${file}`;

// The code of the files, as it is on the server and as it is edited. The edits remain until the page is closed.
const originals = {};
const edits = {};

async function load(files) {
	await Promise.all(files.map(async file => {
		if (file in originals) return;
		const response = await fetch(pathOf(file));
		if (!response.ok) throw new Error(`${file} is not found.`);
		originals[file] = await response.text();
	}));
}

const codeOf = file => edits[file] ?? originals[file];

export default function Workbench({ demo }) {
	const files = [demo.file ?? demo.name + ".jsx", ...demo.files ?? []];

	const [isLoaded, setLoaded] = useState(false);
	const [file, setFile] = useState(files[0]);
	const [, setEdited] = useState(0);
	const [version, setVersion] = useState(0); // the preview starts again when it is changed
	const [error, setError] = useState(null);
	const [typeErrors, setTypeErrors] = useState([]);
	const preview = useRef(null);
	const timer = useRef(null);

	useEffect(() => {
		load(files).then(() => setLoaded(true));
		return () => clearTimeout(timer.current);
	}, []);

	function edit(code) {
		if (code === originals[file]) delete edits[file];
		else edits[file] = code;
		setEdited(n => n + 1);

		// it waits a little, so the half-typed words are not run
		clearTimeout(timer.current);
		timer.current = setTimeout(() => preview.current?.run(file), 180);
	}

	function restart() {
		clearTimeout(timer.current);
		setError(null);
		setTypeErrors([]);
		setVersion(n => n + 1);
	}

	function reset() {
		for (const x of files) delete edits[x];
		restart();
	}

	const failed_file = files.find(x => pathOf(x) === error?.fileName);

	return <div>
		<div className="about">
			<h2>{demo.title}</h2>
			<p>{demo.text}</p>
			<div className="uses">
				{docsOf(demo).map(({ label, url }) => <a key={label} href={url} target="_blank" rel="noopener">{label}</a>)}
			</div>
		</div>

		<div className="bench">
			<section aria-label="Code">
				<div className="bar">
					<div className="tabs" role="tablist">
						{files.map(x => <button key={x} role="tab" aria-selected={x === file} className={x === failed_file ? "failed" : ""}
							onClick={() => setFile(x)}>{x}</button>)}
					</div>
					{files.some(x => x in edits)
						? <button className="action" onClick={reset}>undo changes</button>
						: <span className="note">editable</span>}
				</div>
				{isLoaded
					? <Editor key={file} name={file} code={codeOf(file)} onChange={edit} wrongLine={failed_file === file ? error.lineNumber : null}
						notes={typeErrors.filter(x => x.fileName === pathOf(file)).map(x => ({ line: x.lineNumber, text: x.message }))}/>
					: <div/>}
			</section>

			{isLoaded
				? <Preview key={version} ref={preview} files={files} pathOf={pathOf} codeOf={codeOf} current={file}
					error={error} onError={setError} typeErrors={typeErrors} onTypeErrors={setTypeErrors} onShowFile={path => setFile(files.find(x => pathOf(x) === path))} onRestart={restart} onShowError={() => failed_file && setFile(failed_file)}/>
				: <section/>}
		</div>
	</div>;
}
