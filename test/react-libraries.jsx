/* Popular libraries that are made for React. They work in the same way with Lilact. See react-cases.jsx. */
import React, { Suspense, useState } from "react";
import { create } from "zustand";
import { useShallow } from "zustand/react/shallow";
import { Provider as AtomProvider, atom, useAtom, useAtomValue } from "jotai";
import { QueryClient, QueryClientProvider, useMutation, useQuery } from "@tanstack/react-query";
import { Controller, useForm } from "react-hook-form";
import { Provider, connect, useDispatch, useSelector } from "react-redux";
import { configureStore, createSlice } from "@reduxjs/toolkit";
import { makeAutoObservable } from "mobx";
import { observer } from "mobx-react-lite";
import useSWR from "swr";
import { ErrorBoundary } from "react-error-boundary";

const later = (value, ms = 100) => new Promise(resolve => setTimeout(resolve, ms, value));

export const libraries = {

	async "library: zustand"({ draw, click }) {
		const useBears = create(set => ({ bears: 0, fish: 1, add: () => set(s => ({ bears: s.bears + 1 })), eat: () => set({ fish: 0 }) }));
		const Bears = () => { const n = useBears(s => s.bears); return <b>{n}</b>; };
		const Both = () => { const [bears, fish] = useBears(useShallow(s => [s.bears, s.fish])); return <i>{bears}{fish}</i>; };
		const Buttons = () => { const { add, eat } = useBears.getState(); return <><button id="a" onClick={add}/><button id="b" onClick={eat}/></>; };
		await draw(<><Bears/><Both/><Buttons/></>);
		await click("#a"); await click("#a"); await click("#b");
	},

	async "library: jotai"({ draw, click, wait }) {
		const count = atom(1);
		const double = atom(get => get(count) * 2);
		const slow = atom(async get => { const n = get(count); await later(); return `slow ${n}`; });
		const Slow = () => <u>{useAtomValue(slow)}</u>;
		const App = () => { const [n, setN] = useAtom(count); return <button onClick={() => setN(x => x + 1)}>{n} {useAtomValue(double)}</button>; };
		await draw(<AtomProvider><App/></AtomProvider>);
		await click("button");
		await draw(<Suspense fallback="wait" minDelay={0} minShowTime={0}><Slow/></Suspense>);
		await wait(500);
	},

	async "library: react-query"({ draw, click, wait, pages }) {
		let served = 0;
		const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
		const Item = ({ id }) => {
			const { data, error, isPending } = useQuery({ queryKey: ["item", id], queryFn: async () => { await later(); if (id === 3) throw new Error("no 3"); return `item ${id} ${++served}`; } });
			const change = useMutation({ mutationFn: () => later("done"), onSuccess: () => client.invalidateQueries({ queryKey: ["item", id] }) });
			return <><p>{isPending ? "wait" : error ? error.message : data}</p><button onClick={() => change.mutate()}>{change.status}</button></>;
		};
		const App = props => <QueryClientProvider client={client}><Item {...props}/></QueryClientProvider>;
		await draw(<App id={1}/>); await wait(300);
		await draw(<App id={2}/>); await wait(300);
		await click("button"); await wait(600);
		await draw(<App id={3}/>); await wait(300);
		pages.keep(0, 1, 2, 3, 5, 6, 7);
		client.clear();
	},

	async "library: react-hook-form"({ draw, click, type, wait, log }) {
		const App = () => {
			const { register, handleSubmit, control, watch, reset, formState: { errors, isDirty } } = useForm({ defaultValues: { name: "", age: "3" } });
			return <form onSubmit={handleSubmit(data => log(JSON.stringify(data)))}>
				<input id="name" {...register("name", { required: "a name is needed", minLength: { value: 2, message: "too short" } })}/>
				<Controller name="age" control={control} rules={{ validate: x => x > 5 || "too young" }} render={({ field }) => <input id="age" {...field}/>}/>
				<p>{errors.name?.message}|{errors.age?.message}|{watch("name")}|{String(isDirty)}</p>
				<button id="send" type="submit">send</button><button id="reset" type="button" onClick={() => reset()}>reset</button>
			</form>;
		};
		await draw(<App/>);
		await click("#send"); await wait(50);
		await type("#name", "a"); await wait(50);
		await type("#name", "abc"); await wait(50);
		await type("#age", "7"); await wait(50);
		await click("#send"); await wait(50);
		await click("#reset"); await wait(50);
	},

	async "library: react-redux and redux toolkit"({ draw, click, log }) {
		const { actions, reducer } = createSlice({ name: "n", initialState: { n: 1, other: 0 }, reducers: { add(state, { payload }) { state.n += payload; }, touch(state) { state.other++; } } });
		const store = configureStore({ reducer });
		const Shown = () => { const n = useSelector(s => s.n); log(`shown ${n}`); return <b>{n}</b>; };
		const Buttons = () => { const send = useDispatch(); return <><button id="a" onClick={() => send(actions.add(2))}/><button id="b" onClick={() => send(actions.touch())}/></>; };
		const Connected = connect((s, { times }) => ({ value: s.n * times }), actions)(({ value, add }) => <button id="c" onClick={() => add(10)}>{value}</button>);
		await draw(<Provider store={store}><Shown/><Buttons/><Connected times={3}/></Provider>);
		await click("#a"); await click("#b"); await click("#c");
	},

	async "library: mobx"({ draw, click, wait, log }) {
		const list = makeAutoObservable({ items: ["a"], other: 0, get size() { return this.items.length; }, add(x) { this.items.push(x); } });
		const List = observer(({ list }) => { log("render"); return <ul title={list.size}>{list.items.map(x => <li key={x}>{x}</li>)}</ul>; });
		await draw(<><List list={list}/><button onClick={() => list.add("b")}/></>);
		await click("button");
		list.other = 1; await wait();
	},

	async "library: swr"({ draw, click, wait, pages }) {
		let served = 0;
		const App = ({ id }) => { const { data, mutate, isLoading } = useSWR(`/swr/${id}`, async key => { await later(); return `${key} ${++served}`; }, { dedupingInterval: 0 }); return <button onClick={() => mutate("local", false)}>{isLoading ? "wait" : data}</button>; };
		await draw(<App id={1}/>); await wait(300);
		await draw(<App id={2}/>); await wait(300);
		await click("button"); await wait();
		pages.keep(0, 1, 2, 3, 5);
	},

	async "library: react-error-boundary"({ draw, click }) {
		let fail = true;
		const Bad = () => { if (fail) throw new Error("bad"); return <b>fine</b>; };
		await draw(<ErrorBoundary fallbackRender={({ error, resetErrorBoundary }) => <button onClick={() => { fail = false; resetErrorBoundary(); }}>{error.message}</button>}><Bad/></ErrorBoundary>);
		await click("button");
	},
};
