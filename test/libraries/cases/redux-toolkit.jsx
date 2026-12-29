import { createSlice, configureStore, createAsyncThunk } from "@reduxjs/toolkit";
import { createApi, fakeBaseQuery } from "@reduxjs/toolkit/query/react";
import { Provider, useSelector, useDispatch } from "react-redux";

const api = createApi({ baseQuery: fakeBaseQuery(), endpoints: b => ({ q: b.query({ queryFn: async x => ({ data: "got" + x }) }) }) });
const sl = createSlice({
	name: "s",
	initialState: { n: 0 },
	reducers: {
		add: s => {
			s.n++;
		},
	},
});
const store = configureStore({ reducer: { s: sl.reducer, [api.reducerPath]: api.reducer }, middleware: g => g().concat(api.middleware) });
const In = () => {
	const n = useSelector(x => x.s.n),
		d = useDispatch(),
		{ data, isLoading } = api.useQQuery(n);
	return (
		<button onClick={() => d(sl.actions.add())}>
			{n}
			{isLoading ? "…" : data}
		</button>
	);
};
export const App = () => (
	<Provider store={store}>
		<In />
	</Provider>
);

export const steps = [{ click: "button" }, { click: "button" }];
