import MediaQuery, { useMediaQuery } from "react-responsive";
export const App = () => (
	<>
		<p>
			{String(useMediaQuery({ minWidth: 800 }))} {String(useMediaQuery({ maxWidth: 800 }))}
		</p>
		<MediaQuery minWidth={500}>wide</MediaQuery>
		<MediaQuery maxWidth={500}>{matches => <b>{String(matches)}</b>}</MediaQuery>
	</>
);
export const steps = [];
