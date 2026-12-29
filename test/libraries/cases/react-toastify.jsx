import { ToastContainer, toast } from "react-toastify";

export const App = () => (
	<>
		<button id="b" onClick={() => toast("m", { autoClose: false })}>
			t
		</button>
		<ToastContainer />
	</>
);

export const steps = [{ click: "#b" }, { click: ".Toastify__close-button" }];
