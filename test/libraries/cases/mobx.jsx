import React from "react";
import { makeAutoObservable } from "mobx";
import { observer } from "mobx-react";

const st = makeAutoObservable({
	n: 0,
	l: [1],
	inc() {
		this.n++;
		this.l.push(this.n);
	},
});
const A = observer(() => <b>{st.n}</b>);
class B0 extends React.Component {
	render() {
		return <i>{st.l.length}</i>;
	}
}
const B = observer(B0);
export const App = () => (
	<>
		<A />
		<B />
		<button id="b" onClick={() => st.inc()}>
			x
		</button>
	</>
);

export const steps = [{ click: "#b" }, { click: "#b" }];
