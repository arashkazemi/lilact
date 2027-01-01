// Uses lilact/react in TypeScript, to check types/react.d.ts by tsc: node test/types.mjs
import React, { Component, Suspense, createContext, createRoot, flushSync, forwardRef, useActionState, useEffectEvent, useFormStatus, useOptimistic, useState } from "lilact/react";
import { createRoot as again } from "lilact/react/client";
import { renderToString } from "lilact/react/server";
import { renderPage } from "lilact/server";

export const text: string = renderToString(<p/>);
renderPage(<p/>, { signal: AbortSignal.timeout(9), onError: error => console.log(error) }).then(({ html, head }) => html + head);
// @ts-expect-error
renderPage(<p/>, { signal: 3 });
import { jsx } from "lilact/react/jsx-runtime";

const Theme = createContext("light");
class Old extends Component<{ a: number }> { static contextType = Theme; render() { return <p>{this.context}{this.props.a}</p>; } }
const Field = forwardRef<HTMLInputElement, { label: string }>(({ label }, ref) => <input ref={ref} title={label}/>);

const App = () => {
	const [list, setList] = React.useState(["a"]);
	const [shown, add] = useOptimistic(list, (all, name: string) => [...all, name]);
	const [total, change, isPending] = useActionState(async (n: number, by: number) => n + by, 0);
	const log = useEffectEvent((text: string) => { flushSync(() => setList([...list, text])); });
	const { pending, data } = useFormStatus();
	const [n] = useState(1);
	return <Theme value="dark"><Suspense fallback="..."><Old a={n}/><Field label={String(data?.get("a") ?? pending)}/>
		<button onClick={() => { add("b"); change(2); log("c"); }}>{shown.join()}{total.toFixed()}{isPending}</button></Suspense></Theme>;
};

createRoot("#app", { onUncaughtError: (error, { componentStack }) => console.log(error, componentStack?.length) }).render(<App/>);
again(document.body).render(jsx(App, {}));
// @ts-expect-error
export const e1 = <Old a="1"/>;
