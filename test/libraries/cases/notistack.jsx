import { SnackbarProvider, useSnackbar } from "notistack";

const B = () => {
	const { enqueueSnackbar } = useSnackbar();
	return (
		<button id="b" onClick={() => enqueueSnackbar("hey", { persist: true })}>
			t
		</button>
	);
};
export const App = () => (
	<SnackbarProvider>
		<B />
	</SnackbarProvider>
);

export const steps = [{ click: "#b" }, { click: "#b" }];
