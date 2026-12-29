import { proxy, useSnapshot } from "valtio";

const st = proxy({ n: 0, o: { a: 1 } });
const A = () => <b>{useSnapshot(st).n}</b>,
	B = () => <i>{useSnapshot(st).o.a}</i>;
export const App = () => (
	<>
		<A />
		<B />
		<button
			onClick={() => {
				st.n++;
				st.o.a *= 2;
			}}
		>
			x
		</button>
	</>
);

export const steps = [{ click: "button" }, { click: "button" }];
