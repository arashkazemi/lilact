import { useState } from "react";
import { CSSTransition, SwitchTransition, Transition, TransitionGroup } from "react-transition-group";
import { useRef } from "react";
const Item = ({ x, ...others }) => {
	const ref = useRef(null);
	return (
		<CSSTransition {...others} nodeRef={ref} timeout={100} classNames="item">
			<li ref={ref}>{x}</li>
		</CSSTransition>
	);
};
export const App = () => {
	const [list, set] = useState([1, 2]);
	const ref = useRef(null);
	const last = useRef(null);
	return (
		<>
			<button id="add" onClick={() => set([...list, list.length + 1])}>
				add
			</button>
			<button id="remove" onClick={() => set(list.slice(1))}>
				remove
			</button>
			<TransitionGroup component="ul">
				{list.map(x => (
					<Item key={x} x={x} />
				))}
			</TransitionGroup>
			<Transition nodeRef={ref} in={list.length > 2} timeout={100}>
				{state => <b ref={ref}>{state}</b>}
			</Transition>
			<SwitchTransition>
				<CSSTransition key={list.length} nodeRef={last} timeout={50} classNames="last">
					<i ref={last}>{list.length}</i>
				</CSSTransition>
			</SwitchTransition>
		</>
	);
};
export const steps = [{ click: "#add" }, { click: "#remove" }, { click: "#remove" }];
