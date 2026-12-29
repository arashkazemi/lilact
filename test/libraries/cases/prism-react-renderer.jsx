import { useState } from "react";
import { Highlight, themes } from "prism-react-renderer";
export const App = () => {
	const [n, set] = useState(1);
	return (
		<>
			<button onClick={() => set(n + 1)}>next</button>
			<Highlight theme={themes.github} code={`const a = ${n}; // comment\nreturn <b>{a}</b>;`} language="jsx">
				{({ className, style, tokens, getLineProps, getTokenProps }) => (
					<pre className={className} style={style}>
						{tokens.map((line, i) => (
							<div key={i} {...getLineProps({ line })}>
								{line.map((token, k) => (
									<span key={k} {...getTokenProps({ token })} />
								))}
							</div>
						))}
					</pre>
				)}
			</Highlight>
		</>
	);
};
export const steps = [{ click: "button" }];
