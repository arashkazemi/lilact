import { useMemo, useRef, useLayoutEffect } from "lilact";

const LINE_HEIGHT = 21; // see .editor in style.css

function highlight(code, name) {
	const language = /\.(css|tsx?)$/.exec(name)?.[1] ?? "jsx";
	return Prism.highlight(code, Prism.languages[language], language);
}

/** Coloured code with line numbers. It is only for reading if there is no onChange. The notes are given by their lines. */
export default function Editor({ name, code, onChange, wrongLine = null, notes = [] }) {
	const html = useMemo(() => highlight(code, name) + "\n", [code, name]);
	const numbers = useMemo(() => code.split("\n").map((_, i) => i + 1).join("\n"), [code]);
	const view = useRef(null);
	const is_tab_free = useRef(false);

	// shows the line of a new error
	useLayoutEffect(() => {
		if (wrongLine === null) return;
		const { scrollTop, clientHeight } = view.current;
		const top = wrongLine * LINE_HEIGHT;
		if (top < scrollTop || top > scrollTop + clientHeight - 3 * LINE_HEIGHT) view.current.scrollTop = top - clientHeight / 3;
	}, [wrongLine]);

	function handleKey(event) {
		const field = event.target;
		const insert = text => {
			event.preventDefault();
			document.execCommand("insertText", false, text); // so it can be undone
		};

		if (event.key === "Tab" && !event.shiftKey && !is_tab_free.current) {
			insert("  ");
		}
		else if (event.key === "Enter" && !event.isComposing) {
			const line = field.value.slice(0, field.selectionStart).split("\n").pop();
			const indent = line.match(/^\s*/)[0];
			insert("\n" + indent + (/[({[>]\s*$/.test(line) && !/(\/|=)>\s*$/.test(line) ? "  " : ""));
		}

		// after Escape, Tab goes to the next control, as usual
		is_tab_free.current = event.key === "Escape";
	}

	return <div className="editor" ref={view}>
		<div>
			{wrongLine !== null && <i className="wrong" style={{ top: 18 + wrongLine * LINE_HEIGHT }}/>}
			{notes.map(({ line, text }) => <i key={line} className="mark" title={text} style={{ top: 18 + line * LINE_HEIGHT }}/>)}
			<pre className="numbers" aria-hidden="true">{numbers}</pre>
			<div className="code">
				<pre aria-hidden={Boolean(onChange)} dangerouslySetInnerHTML={{ __html: html }}/>
				{onChange && <textarea value={code} aria-label={`Code of ${name}. Press Escape, then Tab to leave.`} spellCheck="false"
					autoCapitalize="off" autoCorrect="off" autoComplete="off" wrap="off"
					onChange={e => onChange(e.target.value)} onKeyDown={handleKey}/>}
			</div>
		</div>
	</div>;
}
