import { useState, useEffect } from "react";
import { Helmet, HelmetProvider } from "react-helmet-async";

export const App = () => {
	const [n, s] = useState(1);
	useEffect(() => {
		const t = setTimeout(() => {
			document.body.dataset.t = document.title;
		}, 60);
		return () => clearTimeout(t);
	});
	return (
		<HelmetProvider>
			<Helmet>
				<title>{"T" + n}</title>
			</Helmet>
			<button id="b" onClick={() => s(n + 1)}>
				{n}
			</button>
		</HelmetProvider>
	);
};

export const steps = [{ click: "#b" }];
