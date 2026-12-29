import S from "react-slick";

export const App = () => (
	<div style={{ width: 200 }}>
		<S dots speed={0}>
			<div>1</div>
			<div>2</div>
			<div>3</div>
		</S>
	</div>
);

export const steps = [{ click: ".slick-next" }];
