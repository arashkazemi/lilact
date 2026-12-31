/*
	The router of Lilact is compared with the one of React, and the one of React is also run by Lilact.
*/
import { useEffect, useState } from "react";
import { HashRouter, Link, Navigate, NavLink, Outlet, Route, Routes, useLocation, useMatch, useNavigate, useParams, useSearchParams } from "react-router";

const Show = ({ name, children }) => <section title={name}>
	{JSON.stringify(Object.entries(useParams()).sort())}
	<Link to="edit">inside</Link><Link to="..">up</Link><Link to="../x">beside</Link><Link to="/abs">complete</Link><Link to="a/b?q=1#h">deep</Link>
	{children}
</section>;

const Layout = ({ name }) => <Show name={name}><Outlet/></Show>;

export const routers = {
	async "router: nested routes, their parameters and links"({ visit }) {
		await visit(<HashRouter><Routes>
			<Route path="/" element={<Layout name="root"/>}>
				<Route index element={<Show name="home"/>}/>
				<Route path="users" element={<Layout name="users"/>}>
					<Route index element={<Show name="list"/>}/>
					<Route path=":id" element={<Layout name="user"/>}><Route path="posts/:post" element={<Show name="post"/>}/></Route>
				</Route>
				<Route path="files/*" element={<Show name="files"/>}/>
				<Route path="bare"><Route path="in" element={<Show name="in"/>}/><Route index element={<b>bare index</b>}/></Route>
				<Route element={<Layout name="without a path"/>}><Route path="one" element={<Show name="one"/>}/><Route path="/two" element={<Show name="two"/>}/></Route>
				<><Route path="fragment" element={<Show name="fragment"/>}/></>
				<Route path="empty" element={null}><Route path="k" element={<b>k</b>}/></Route>
				<Route path="*" element={<Show name="none"/>}/>
			</Route>
		</Routes></HashRouter>, ["/", "/users", "/users/7", "/users/7/posts/a%20b", "/users/7/nothing", "/files", "/files/a/b", "/bare", "/bare/in", "/one", "/two", "/fragment", "/empty", "/empty/k", "/z/y"]);
	},

	async "router: the most exact route is chosen"({ visit }) {
		const paths = ["*", "/u/:id", "/u/new", "/u/*", "/:a/:b", "/u/:id/:x", "/", "/a/*", "/a/:b"];
		await visit(<HashRouter><Routes>
			{paths.map(path => <Route key={path} path={path} element={<b>{path}</b>}/>)}
			<Route path="/u" element={<Outlet/>}><Route path=":id/edit" element={<b>edit</b>}/><Route path="new/edit" element={<b>new edit</b>}/><Route index element={<b>index</b>}/></Route>
		</Routes></HashRouter>, ["/", "/u", "/u/1", "/u/new", "/u/new/edit", "/u/1/edit", "/u/1/2", "/u/1/2/3", "/q", "/q/w", "/a", "/a/b", "/a/b/c"]);
	},

	async "router: Routes inside a route"({ visit }) {
		const Inner = () => <Routes>
			<Route path="/" element={<Show name="inner home"/>}/>
			<Route path="a/:x" element={<Show name="inner a"/>}/>
			<Route path="/b/*" element={<><Show name="inner b"/><Routes><Route path="c" element={<Show name="inner c"/>}/></Routes></>}/>
			<Route path="*" element={<Show name="inner none"/>}/>
		</Routes>;
		await visit(<HashRouter><Routes>
			<Route path="/u/:id/*" element={<><Show name="u"/><Inner/></>}/>
			<Route path="*" element={<Inner/>}/>
		</Routes></HashRouter>, ["/u/5", "/u/5/a/6", "/u/5/b", "/u/5/b/c", "/u/5/z/y", "/a/7", "/b/c", "/"]);
	},

	async "router: navigate, NavLink, and the state of a layout"({ draw, wait, log, click }) {
		let navigate;
		const Counter = () => { const [n, set] = useState(0); return <main><button onClick={() => set(n + 1)}>{n}</button><Outlet/></main>; };
		const User = () => {
			const { id } = useParams();
			navigate = useNavigate();
			useEffect(() => { log("mount", id); return () => log("unmount", id); }, []);
			return <b>{id ?? "all"}<NavLink to="/u/1">1</NavLink><NavLink to="/u/2">2</NavLink><NavLink to="/u" end>u</NavLink><NavLink to="/u">v</NavLink></b>;
		};
		location.hash = "#/u/1";
		await wait(50);
		await draw(<HashRouter><Routes><Route path="/u" element={<Counter/>}>
			<Route index element={<User/>}/><Route path=":id" element={<User/>}/><Route path=":id/edit" element={<User/>}/>
		</Route></Routes></HashRouter>);
		await click("button");
		for (const to of ["../2", "edit", "..", { pathname: "9", search: "?a=1" }]) { navigate(to); await wait(80); log(location.hash); }
	},

	async "router: the search, and going to another place"({ draw, wait, log, click }) {
		let set, navigate;
		const Page = () => {
			const [params, setParams] = useSearchParams({ page: "1", tag: ["x", "y"] });
			set = setParams; navigate = useNavigate();
			return <p>{String(params)} {useLocation().pathname}<Link to="?a=1">search</Link><Link to="#h">hash</Link><Link to={{ search: "b=2" }}>object</Link><Link to="/">home</Link></p>;
		};
		location.hash = "#/list/7?q=a%20b&tag=z";
		await wait(50);
		const show = async () => { await wait(60); log(location.hash); };
		await draw(<HashRouter><Routes>
			<Route path="/list/:id" element={<Page/>}/><Route path="/old/*" element={<Navigate to="/list/1?from=old" replace state={{ a: 1 }}/>}/><Route path="/up/x" element={<Navigate to="../list/2"/>}/><Route path="*" element={<b>none</b>}/>
		</Routes></HashRouter>);
		set({ q: "c d", n: [1, 2] }); await show();
		set(params => { params.append("n", "3"); return params; }); await show();
		set("z=9", { replace: true }); await show();
		set(new URLSearchParams([["m", "1"]])); await show();
		set([["k", "v"], ["k", "w"]]); await show();
		await click("a"); await show();
		const { length } = history;
		navigate("/old/a/b", { replace: true }); await show(); log(history.length - length);
		navigate("/up/x"); await show();
		navigate("?only=search"); await show();
	},

	async "router: useMatch"({ visit }) {
		const patterns = ["/", { path: "/", end: false }, "/u/:id", { path: "/u/:id", end: false }, "/u/*", "/u/:id/*", "*", "u/1", { path: "/u", end: false }];
		const Show = () => { const all = patterns.map(x => useMatch(x)); return <pre>{JSON.stringify(all.map(x => x && [x.params, x.pathname, x.pathnameBase]))}</pre>; };
		await visit(<HashRouter><Show/></HashRouter>, ["/", "/u", "/u/1", "/u/1/", "/u/1/a/b", "/u/a%20b", "/users"]);
	},
};
