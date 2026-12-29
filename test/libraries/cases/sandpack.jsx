import { SandpackCodeEditor, SandpackLayout, SandpackProvider } from "@codesandbox/sandpack-react";
export const App = () => (
	<SandpackProvider template="vanilla" files={{ "/index.js": "let a = 1;" }} options={{ autorun: false, autoReload: false }}>
		<SandpackLayout>
			<SandpackCodeEditor showTabs />
		</SandpackLayout>
	</SandpackProvider>
);
export const steps = [{ click: ".cm-content" }, { type: "x" }];
export const wait = 1500;
