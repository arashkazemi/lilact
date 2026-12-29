import { Toaster, toast } from "sonner";

export const App = () => (
	<>
		<Toaster />
		<button id="b" onClick={() => toast("hi", { duration: 1e6 })}>
			t
		</button>
	</>
);

export const steps = [{ click: "#b" }, { click: "#b" }];
export const wait = 600; // it has longer animations
