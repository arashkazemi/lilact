import { useState } from "react";
import Uppy from "@uppy/core";
import Dashboard from "@uppy/react/dashboard";
export const App = () => {
	const [uppy] = useState(() => new Uppy({ id: "uppy" }));
	return <Dashboard uppy={uppy} width={400} height={300} proudlyDisplayPoweredByUppy={false} />;
};
export const steps = [];
export const wait = 1500;
