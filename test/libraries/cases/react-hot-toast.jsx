import { useState } from "react";
import toast, { CheckmarkIcon, ErrorIcon, LoaderIcon, resolveValue, ToastBar, Toaster, useToaster, useToasterStore } from "react-hot-toast";

const forever = { duration: 1e6 };
let finish;

function Own() {
	const { toasts, handlers: { startPause, endPause, calculateOffset, updateHeight } } = useToaster({}, "own");
	return (
		<div id="own" onMouseEnter={startPause} onMouseLeave={endPause}>
			{toasts.map(x => (
				<p key={x.id} ref={element => { if (element && !x.height) updateHeight(x.id, element.getBoundingClientRect().height); }} {...x.ariaProps} style={{ opacity: x.visible ? 1 : 0, translate: `0 ${calculateOffset(x, { gutter: 4 })}px` }}>
					{x.icon}{resolveValue(x.message, x)}
				</p>
			))}
		</div>
	);
}
const Count = () => <i>{useToasterStore().toasts.length} {useToasterStore({}, "own").toasts.length}</i>;

export const App = () => {
	const [position, setPosition] = useState("top-center");
	const show = {
		plain: () => toast("plain", { ...forever, id: "one" }),
		again: () => toast.success("the same one", { ...forever, id: "one", icon: "!", className: "x", style: { color: "red" } }),
		loading: () => toast.loading("wait"),
		error: () => toast.error(<b>wrong</b>, { ...forever, ariaProps: { role: "alert", "aria-live": "assertive" } }),
		custom: () => toast.custom(x => <button onClick={() => toast.dismiss(x.id)}>{x.type} {String(x.visible)}</button>, { ...forever, position: "bottom-right" }),
		promise: () => { toast.promise(new Promise((resolve, reject) => { finish = [resolve, reject]; }), { loading: "saving", success: x => `saved ${x}`, error: x => `no ${x}` }, forever).catch(() => {}); },
		resolve: () => finish[0]("it"),
		reject: () => finish[1]("way"),
		own: () => toast(x => x.createdAt > 0 && "in the own one", { ...forever, toasterId: "own" }),
		short: () => toast("short", { duration: 200, removeDelay: 100 }),
		place: () => setPosition("bottom-left"),
		dismiss: () => toast.dismiss(),
		remove: () => toast.remove(),
		removeOwn: () => toast.remove(undefined, "own"),
	};
	return (
		<>
			{Object.keys(show).map(x => <button key={x} id={x} onClick={show[x]}>{x}</button>)}
			<Toaster position={position} reverseOrder={position !== "top-center"} gutter={12} containerClassName="all" containerStyle={{ top: 50 }} toastOptions={{ className: "each", style: { padding: 9 }, success: { iconTheme: { primary: "green", secondary: "black" } } }}>
				{x => <ToastBar toast={x} style={{ margin: 1 }}>{({ icon, message }) => <>{icon}{message}{x.type !== "loading" && <button className="close" onClick={() => toast.dismiss(x.id)}>x</button>}</>}</ToastBar>}
			</Toaster>
			<Own/><Count/><CheckmarkIcon/><ErrorIcon/><LoaderIcon/>
		</>
	);
};

const click = x => ({ click: `#${x}` });
export const steps = [...["plain", "again", "loading", "error", "custom", "own", "place", "promise", "resolve", "promise", "reject"].map(click), { hover: "#own p" }, ...["own", "short"].map(click), { click: ".close" }, ...["dismiss", "plain", "remove", "removeOwn"].map(click)];
export const wait = 1300; // the dismissed ones are removed after a second
