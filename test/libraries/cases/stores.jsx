import { atom, useAtom } from "jotai";
import { atom as na } from "nanostores";
import { useStore } from "@nanostores/react";
import { createStore, createEvent } from "effector";
import { useUnit } from "effector-react";
import { create } from "zustand";

const a = atom(0),
	d = atom(g => g(a) * 2),
	n = na(0),
	e = createEvent(),
	es = createStore(0).on(e, x => x + 1),
	z = create(s => ({ n: 0, inc: () => s(x => ({ n: x.n + 1 })) }));
export const App = () => {
	const [x, sx] = useAtom(a);
	const [y] = useAtom(d);
	const nn = useStore(n);
	const u = useUnit(es);
	const { n: zn, inc } = z();
	return (
		<button
			id="b"
			onClick={() => {
				sx(x + 1);
				n.set(nn + 1);
				e();
				inc();
			}}
		>
			{x},{y},{nn},{u},{zn}
		</button>
	);
};

export const steps = [{ click: "#b" }, { click: "#b" }];
