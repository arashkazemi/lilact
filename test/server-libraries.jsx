/* Libraries that are made for React, on a server. See server.mjs. */
import React, { useState } from "react";
import { Button, TextField, ThemeProvider, createTheme } from "@mui/material";
import styled from "@emotion/styled";
import { keyframes } from "@emotion/react";
import { Dialog, DialogPanel, Switch } from "@headlessui/react";
import * as Dropdown from "@radix-ui/react-dropdown-menu";
import { configureStore, createSlice } from "@reduxjs/toolkit";
import { Provider, useSelector } from "react-redux";
import { QueryClient, QueryClientProvider, useQuery } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { atom, useAtom } from "jotai";
import { create } from "zustand";
import { useForm } from "react-hook-form";
import Markdown from "react-markdown";
import { Link, Route, Routes, StaticRouter } from "react-router";
import Select from "react-select";
import { CSSTransition } from "react-transition-group";
import useSWR from "swr";
import { ErrorBoundary } from "react-error-boundary";

const slice = createSlice({ name: "a", initialState: { n: 3 }, reducers: { add: x => { x.n++; } } });
const store = configureStore({ reducer: { a: slice.reducer } });
const useBears = create(set => ({ bears: 2, add: () => set(x => ({ bears: x.bears + 1 })) }));
const count = atom(4);
const client = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity } } });
client.setQueryData(["user"], { name: "Zoe" });
const Box = styled.div`color: ${x => x.color}; animation: ${keyframes`to { top: 1px }`} 1s; &:hover { top: 2px }`;

const Redux = () => <b>{useSelector(x => x.a.n)}</b>;
const Query = () => { const { data, status } = useQuery({ queryKey: ["user"], queryFn: () => ({}) }); return <b>{status} {data?.name}</b>; };
const Waiting = () => { const { status } = useQuery({ queryKey: ["other"], queryFn: () => ({}), enabled: false }); return <b>{status}</b>; };
const Bears = () => { const bears = useBears(x => x.bears), [n, set] = useAtom(count); return <b onClick={() => set(n + 1)}>{bears} {n}</b>; };
const Form = () => { const { register, formState: { errors } } = useForm({ defaultValues: { name: "Ann" } }); return <form><input {...register("name", { required: true })} defaultValue="Ann"/>{errors.name && "no"}</form>; };
const Swr = () => { const { data } = useSWR("key", () => 1, { fallbackData: "first" }); return <b>{data}</b>; };

export const libraries = {
	"MUI": () => <ThemeProvider theme={createTheme({ palette: { primary: { main: "#804080" } } })}><Button variant="contained">Press</Button><TextField id="name" label="Name" defaultValue="x"/></ThemeProvider>,
	"emotion": () => <Box color="red">in</Box>,
	"Headless UI": () => <><Switch checked onChange={() => {}}>on</Switch><Dialog open={false} onClose={() => {}}><DialogPanel>in</DialogPanel></Dialog></>,
	"Radix UI": () => <Dropdown.Root><Dropdown.Trigger>open</Dropdown.Trigger><Dropdown.Portal><Dropdown.Content>in</Dropdown.Content></Dropdown.Portal></Dropdown.Root>,
	"Redux Toolkit": () => <Provider store={store}><Redux/></Provider>,
	"React Query": () => <QueryClientProvider client={client}><Query/><Waiting/></QueryClientProvider>,
	"Zustand and Jotai": () => <Bears/>,
	"React Hook Form": () => <Form/>,
	"Framer Motion": () => <AnimatePresence><motion.div initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1 }}>in</motion.div></AnimatePresence>,
	"react-markdown": () => <Markdown>{"# Title\n\nA *text* with [a link](https://example.com) and `code`.\n\n- one\n- two"}</Markdown>,
	"React Router": () => <StaticRouter location="/users/3?a=1"><Link to="/other">other</Link><Routes><Route path="/users/:id" element={<b>user</b>}/><Route path="*" element="none"/></Routes></StaticRouter>,
	"react-select": () => <Select options={[{ value: 1, label: "One" }]} defaultValue={{ value: 1, label: "One" }} instanceId="s"/>,
	"react-transition-group": () => <CSSTransition in timeout={100} classNames="fade"><p>in</p></CSSTransition>,
	"SWR": () => <Swr/>,
	"react-error-boundary": () => <ErrorBoundary fallback="wrong"><p>in</p></ErrorBoundary>,
};
