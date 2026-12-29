import toast, { Toaster } from "react-hot-toast";

export const App = () => (
	<>
		<Toaster />
		<button id="b" onClick={() => toast.success("ok", { duration: 1e6 })}>
			t
		</button>
	</>
);

export const steps = [{ click: "#b" }];
export const wait = 700; // it has longer animations
