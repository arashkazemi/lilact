import { Light as S } from "react-syntax-highlighter";
import js from "react-syntax-highlighter/dist/esm/languages/hljs/javascript";

S.registerLanguage("javascript", js);
export const App = () => (
	<S language="javascript" showLineNumbers>
		{"const a = 1;\nlet b;"}
	</S>
);

export const steps = [];
