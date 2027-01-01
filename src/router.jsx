/*

	Lilact
	Copyright (C) 2024-2026 Arash Kazemi <contact.arash.kazemi@gmail.com>
	All rights reserved.
	BSD-2-Clause

	Redistribution and use in source and binary forms, with or without
	modification, are permitted provided that the following conditions are met:

	* Redistributions of source code must retain the above copyright
		notice, this list of conditions and the following disclaimer.
	* Redistributions in binary form must reproduce the above copyright
		notice, this list of conditions and the following disclaimer in the
		documentation and/or other materials provided with the distribution.

	THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS"
	AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE
	IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE
	ARE DISCLAIMED. IN NO EVENT SHALL <COPYRIGHT HOLDER> BE LIABLE FOR ANY
	DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES
	(INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES;
	LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND
	ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT
	(INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF
	THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.

*/

/**
 * A small router, with the main parts of React Router. The addresses are after the `#`, so the server needs nothing for them.
 *
 * ```jsx live
 * import { HashRouter, NavLink, Route, Routes, useParams } from "lilact";
 *
 * const Page = () => <h2>This is {useParams().name}</h2>;
 *
 * export default () => (
 *   <HashRouter>
 *     <NavLink to="/one">One</NavLink> <NavLink to="/two">Two</NavLink>
 *     <Routes>
 *       <Route path="/" element={<h2>Choose one of them</h2>}/>
 *       <Route path="/:name" element={<Page/>}/>
 *     </Routes>
 *   </HashRouter>
 * );
 * ```
 */

import {createContext, useContext, useState, useCallback, useEffect, useMemo, useRef} from "./hooks.jsx"
import {Children, Fragment} from "./misc.jsx"

const RouterContext = createContext(null);
// outlet: what is drawn in the place of <Outlet/>
// bases: the paths of the matched routes from the outermost one, without what is matched by *. Another Routes in it starts from the last one.
// pathname: the whole path of the last one, for the relative links
const RouteContext = createContext({ params: {}, outlet: null, bases: [], pathname: "" });

const withSign = (sign, text) => (text && text !== sign ? (text.startsWith(sign) ? text : sign + text) : "");
const createURL = (to) =>
	typeof to === "string" ? to : (to.pathname || "") + withSign("?", to.search) + withSign("#", to.hash);

// A path that doesn't start with / is relative to the route that it is used in, and each .. goes to the parent of a route.
// What only has a search or a hash stays on the current page.
function resolveTo(to, { bases, pathname }, location) {
	const url = createURL(to);
	const [, path, rest] = /^([^?#]*)([^]*)$/.exec(url);
	if (!path && rest && location) return location.pathname + rest;
	if (!path || path.startsWith("/")) return url;

	const parts = path.split("/");
	let level = bases.length - 1;
	while (parts[0] === "..") {
		parts.shift();
		level--;
	}

	const result = (level === bases.length - 1 ? pathname : bases[level] ?? "").split("/").filter(Boolean);
	for (const part of parts) {
		if (part === "..") result.pop();
		else if (part && part !== ".") result.push(part);
	}
	return "/" + result.join("/") + rest;
}

const escapeRegExp = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");


/**
 * Hash-based router component that syncs navigation state with the URL hash (#...).
 *
 * @param props - Component props.
 * @param props.children - Route definitions and/or components to render under this router.
 * @param [props.basename=""] - Optional base path prefix applied to all route paths.
 */
export function HashRouter({ children, basename = "" }) {
	const readLocation = () => {
		const raw = globalThis.window?.location.hash || "#/"; // a server never gets it, so it draws the first page
		const full = raw.slice(1);

		const baseRe = new RegExp("^" + escapeRegExp(basename) + "(?=[/?#]|$)");
		const withoutBase = full.replace(baseRe, "") || "/";

		const [pathAndSearch, hashPart] = withoutBase.split("#");
		const [path, search = ""] = pathAndSearch.split("?");

		return {
			pathname: path || "/",
			search: search ? "?" + search : "",
			hash: hashPart ? "#" + hashPart : "",
			state: globalThis.history?.state?.__state,
		};
	};

	const [location, setLocation] = useState(readLocation);

	useEffect(() => {
		const onChange = () => setLocation(readLocation());

		window.addEventListener("hashchange", onChange);
		window.addEventListener("popstate", onChange);

		// initialize once
		onChange();

		return () => {
			window.removeEventListener("hashchange", onChange);
			window.removeEventListener("popstate", onChange);
		};
	}, [basename]);

	const navigate = useCallback((to, { replace = false, state } = {}) => {
		if (typeof to === "number") {
			// Wait for the real popstate (don’t rely on synchronous timing)
			return new Promise((resolve) => {
				let done = false;

				const cleanup = (fn) => {
					if (done) return;
					done = true;
					window.removeEventListener("popstate", onPop);
					window.removeEventListener("hashchange", onHash);
					fn?.();
					resolve();
				};

				const onPop = () => cleanup(() => setLocation(readLocation()));
				const onHash = () => cleanup(() => setLocation(readLocation()));

				window.addEventListener("popstate", onPop, { once: true });
				window.addEventListener("hashchange", onHash, { once: true });

				// Fallback: in case popstate/hashchange timing is weird in a given browser
				setTimeout(() => cleanup(() => setLocation(readLocation())), 0);

				history.go(to);
			});
		}

		const url = createURL(to);
		const href = "#" + (basename + url);

		if (replace) {
			history.replaceState({ __state: state }, "", href);
		} else {
			history.pushState({ __state: state }, "", href);
		}

		// Update immediately for the initiating navigation.
		setLocation(readLocation());
	}, [basename]);

	return (
		<RouterContext.Provider value={{ location, navigate, basename }}>
			{children}
		</RouterContext.Provider>
	);
}


/**
 * Hook that returns the current location object (path, search, hash, and navigation state).
 *
 * @returns The current location data for the active router context.
 */
export function useLocation() {
	const ctx = useContext(RouterContext);
	if (!ctx) throw new Error("useLocation must be used inside a Router");
	return ctx.location;
}

/**
 * Hook that returns a function used to imperatively navigate to a new location. The function stays the same.
 *
 * @returns A navigate function for programmatic route changes (e.g., navigate(to, options)).
 */
export function useNavigate() {
	const ctx = useContext(RouterContext);
	if (!ctx) throw new Error("useNavigate must be used inside a Router");

	const { navigate } = ctx;
	const latest = useRef();
	latest.current = [useContext(RouteContext), ctx.location];

	return useCallback((to, options) => navigate(typeof to === "number" ? to : resolveTo(to, ...latest.current), options), [navigate]);
}

/**
 * Goes to another location as soon as it is drawn, for example if the user has to log in first.
 *
 * @param props - Component props.
 * @param props.to - The location, as in {@link Link}.
 * @param [props.replace=false] - If true, it replaces the current history entry. Then the back button doesn't return to the page that
 * goes away at once.
 * @param [props.state] - Optional state to associate with the navigation.
 *
 * @example
 * <Route path="/account" element={user ? <Account/> : <Navigate to="/login" replace/>}/>
 */
export function Navigate({ to, replace, state }) {
	const navigate = useNavigate();
	const url = createURL(to);
	useEffect(() => { navigate(url, { replace, state }); }, [navigate, url, replace, state]);
	return null;
}

/**
 * Hook for reading and changing the search part of the location, like `?page=2&sort=name`.
 *
 * @param {string|Object|URLSearchParams|Array} [initial] - What `params` has for the names that aren't in the location, until it is set.
 * @returns {Array} `[params, setParams]`. `params` is a `URLSearchParams`. `setParams` receives all of the new ones, as a text, an object, or a
 * function that is called with the current ones and returns them. The second argument has the options of the navigation, like `{ replace: true }`.
 *
 * @example
 * const [params, setParams] = useSearchParams({ page: "1" });
 * const page = Number(params.get("page"));
 * return <button onClick={() => setParams({ page: page + 1 })}>Page {page}</button>;
 */
export function useSearchParams(initial) {
	const { search } = useLocation();
	const navigate = useNavigate();
	const { current } = useRef({ initial, isSet: false });

	const params = useMemo(() => {
		const params = createSearchParams(search);
		if (!current.isSet) {
			const defaults = createSearchParams(current.initial);
			for (const name of new Set(defaults.keys())) if (!params.has(name)) for (const value of defaults.getAll(name)) params.append(name, value);
		}
		return params;
	}, [search]);
	current.params = params;

	const setParams = useCallback((next, options) => {
		current.isSet = true;
		navigate("?" + createSearchParams(typeof next === "function" ? next(new URLSearchParams(current.params)) : next), options);
	}, [navigate]);

	return [params, setParams];
}

// The value of a name in an object can be a list
function createSearchParams(init = "") {
	const is_object = typeof init === "object" && !(init instanceof URLSearchParams) && !Array.isArray(init);
	return new URLSearchParams(is_object ? Object.entries(init).flatMap(([name, value]) => [value].flat().map((x) => [name, x])) : init);
}

/**
 * Hook that tells whether the location matches a path, also outside of the {@link Routes}.
 *
 * @param {string|Object} pattern - The path, as in a {@link Route}, or `{ path, end }`. If `end` is false, the location can continue after it.
 * @returns {Object|null} `{ params, pathname, pathnameBase, pattern }`, or `null` if it doesn't match. `pathnameBase` is without what is matched by `*`.
 *
 * @example
 * const match = useMatch("/users/:id");
 * return match && <p>The user {match.params.id} is open.</p>;
 */
export function useMatch(pattern) {
	const { path, end = true } = typeof pattern === "string" ? { path: pattern } : pattern;
	return findMatch(path, useLocation().pathname, end);
}

/**
 * Hook that returns the parameters of the matched path. The ones of the parent routes are included.
 *
 * @returns {Object} The parameters by their names. The part that is matched by the ending `*` is in `"*"`.
 *
 * @example
 * // <Route path="/users/:id" element={<User/>}/>
 * const User = () => <h1>{useParams().id}</h1>;
 */
export function useParams() {
	const ctx = useContext(RouteContext);
	return ctx.params || {};
}

/**
 * Generic Link component that renders an anchor (<a>) and forwards common navigation/link attributes.
 *
 * @param props - Component props.
 * @param props.to - Target location (route or URL) the link points to. If it doesn't start with `/`, it is relative to the route
 * that the link is in, and `..` is the parent of that route.
 * @param [props.replace=false] - If true, uses history replacement semantics instead of pushing a new entry.
 * @param [props.state] - Optional state to associate with the navigation action.
 * @param [props.onClick] - Click handler invoked when the link is activated.
 * @param [props.target] - Specifies where to open the linked document (e.g., "_blank").
 * @param [props.download] - Sets the download behavior for the link (download attribute).
 * @param [props.className] - CSS class name(s) for styling the underlying element.
 * @param [props.style] - Inline style object applied to the underlying element.
 * @param [props.children] - Content rendered inside the link (link label, icons, etc.).
 *
 * The other props are given to the `<a>` element.
 */
export function Link({ to, replace = false, state, onClick, target, download, className, style, children, ...rest }) {
	const navigate = useNavigate();
	const href = useHref(to);
	function handleClick(e) {
		if (onClick) onClick(e);
		if (
			e.defaultPrevented ||
			e.button !== 0 ||
			(target && target !== "_self") ||
			e.metaKey || e.altKey || e.ctrlKey || e.shiftKey
		) return;
		e.preventDefault();
		navigate(to, { replace, state });
	}
	return (
		<a href={href} onClick={handleClick} target={target} download={download} className={className} style={style} {...rest}>
			{children}
		</a>
	);
}

// The address of a link, with the base name of the router.
function useHref(to) {
	const { basename = "", location } = useContext(RouterContext) ?? {};
	return "#" + basename + resolveTo(to, useContext(RouteContext), location);
}

function normalizePath(p) {
	if (!p) return "/";
	return p.replace(/\/+$/, "") || "/";
}


/**
 * A {@link Link} that knows whether it points to the current location. The active one has the `active` class and
 * `aria-current="page"`.
 *
 * @param props - Component props.
 * @param props.to - Target location (route) to navigate to.
 * @param [props.replace=false] - If true, replaces the current history entry instead of pushing a new one.
 * @param [props.state] - Optional navigation state passed along with the route transition.
 * @param [props.onClick] - Click handler invoked when the link is activated.
 * @param [props.target] - Sets the link target attribute (e.g., "_blank").
 * @param [props.download] - Enables download behavior for the link (sets the download attribute).
 * @param [props.end=false] - If true, it is active only if the whole path matches, not the beginning of it.
 * @param [props.className] - CSS class name(s), or a function that receives `{ isActive }` and returns them.
 * @param [props.activeClassName="active"] - The class that is added when it is active.
 * @param [props.style] - Inline styles, or a function that receives `{ isActive }` and returns them.
 * @param [props.activeStyle] - The styles that are added when it is active.
 * @param [props.children] - Content rendered inside the link, or a function that receives `{ isActive }`.
 *
 * The other props are given to the `<a>` element.
 */
export function NavLink({
	to,
	end = false,
	activeClassName = "active",
	className,
	activeStyle,
	style,
	target,
	download,
	replace = false,
	state,
	children,
	onClick,
	...rest
}) {
	const navigate = useNavigate();
	const location = useLocation();
	const targetPath = resolveTo(to, useContext(RouteContext), location).split(/[?#]/)[0];
	const currentPath = location.pathname || "/";
	const [current, own] = [currentPath, targetPath].map(normalizePath);
	const isActive = current === own || !end && (current + "/").startsWith(own.replace(/\/$/, "") + "/");
	const resolvedClassName = typeof className === "function" ? className({ isActive }) : className;
	const finalClassName = [resolvedClassName, isActive ? activeClassName : null].filter(Boolean).join(" ") || undefined;
	const resolvedStyle = typeof style === "function" ? style({ isActive }) : style;
	const mergedStyle = isActive ? { ...(resolvedStyle || {}), ...(activeStyle || {}) } : resolvedStyle;
	const href = useHref(to);

	function handleClick(e) {
		if (onClick) onClick(e);
		if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.altKey || e.ctrlKey || e.shiftKey) return;
		e.preventDefault();
		navigate(to, { replace, state });
	}

	return (
		<a href={href} onClick={handleClick} target={target} download={download} className={finalClassName} style={mergedStyle} aria-current={isActive ? "page" : undefined} {...rest}>
			{typeof children === "function" ? children({ isActive }) : children}
		</a>
	);
}

// --- Simple route matching utility ---
// supports params like /users/:id and wildcard * at end (e.g., /files/*)
function compilePath(pattern, end) {
	const paramNames = [];

	const regexSource = pattern.split("/").filter(Boolean).map((part, i, parts) => {
		if (part === "*" && i === parts.length - 1) return "(?:/(.*))?";
		if (part.startsWith(":")) {
			paramNames.push(part.slice(1));
			return "/([^/]+)";
		}
		return "/" + escapeRegExp(part);
	}).join("");

	return { regex: new RegExp(`^${regexSource}${end ? "/?$" : "(?=/|$)"}`), paramNames };
}

// Every way to a route, with the routes that it goes through and their paths from the beginning. The routes that are in another
// one come before it.
function listBranches(children, parents = [], paths = []) {
	const base = (paths.at(-1) ?? "").replace(/\/?\*$/, "");

	return Children.toArray(children).flatMap((route) => {
		if (!route.props) return []; // the spaces between the routes
		if (route.entity === Fragment) return listBranches(route.props.children, parents, paths);

		const { path, index, children: inner } = route.props;
		const routes = [...parents, route];
		const full = !path ? base : path.startsWith("/") ? path : `${base}/${path}`;
		const branches = inner ? listBranches(inner, routes, [...paths, full]) : [];

		if (path || index || !inner) {
			const matches_all = !path && !index && !parents.length;
			branches.push({ routes, paths: [...paths, matches_all ? "*" : full || "/"] });
		}
		return branches;
	});
}

// The address can be written by hand, so it may not be a valid one.
function decode(text = "") {
	try {
		return decodeURIComponent(text);
	} catch {
		return text;
	}
}

const decodePath = (path) => path.split("/").map((x) => decode(x).replaceAll("/", "%2F")).join("/");

function findMatch(path, pathname, end = true) {
	const { regex, paramNames } = compilePath(path, end);
	const m = regex.exec(pathname);
	if (!m) return null;

	const params = {};
	paramNames.forEach((n, i) => (params[n] = decode(m[i + 1])));
	if (m.length > paramNames.length + 1) params["*"] = decode(m[paramNames.length + 1]); // what is matched by the wildcard

	const [matched] = m, rest = path.endsWith("*") ? (m.at(-1) ?? "").length : 0;
	const base = matched.slice(0, matched.length - rest).replace(/\/+$/, "") || "/";
	return { params, pathname: decodePath(matched) || "/", pathnameBase: decodePath(base), pattern: { path, end } };
}

// As in React Router, the most exact path wins, wherever it is written. A fixed part counts more than a parameter, and that more than a *.
function scoreOf({ routes, paths }) {
	const parts = paths.at(-1).split("/").filter(Boolean);
	const score = parts.reduce((sum, part) => sum + (part === "*" ? -2 : part.startsWith(":") ? 3 : 10), parts.length + 1);
	return score + (routes.at(-1).props.index ? 2 : 0);
}

// The part of the location that each route with a path has matched. In the element of a route, its own path is the whole of it, also
// what is matched by *.
function basesOf(routes, pathname, base) {
	const parts = pathname.split("/").filter(Boolean);
	const start = base.split("/").filter(Boolean).length;
	let size = start;

	return routes.map(({ props: { path } }) => {
		if (!path) return null;
		const own = path.split("/").filter((x) => x && x !== "*").length;
		size = path.startsWith("/") ? start + own : size + own;

		const matched = "/" + parts.slice(0, size).join("/");
		return { base: matched, pathname: path.endsWith("*") || size === parts.length ? pathname : matched };
	});
}

// --- Route and Routes components ---
/**
 * Route configuration component that maps a URL path to a rendered element.
 *
 * @param props - Component props.
 * @param props.path - The path that this route should match (e.g., "/users/:id"). In another route, it continues the path of that one,
 * if it doesn't start with `/`. A route that has other ones and no path only adds its element around them.
 * @param [props.index=false] - If true, it matches the path of the route that it is in, and doesn't need a `path`.
 * @param [props.element] - The React element to render when the route matches. If there are other routes in this one, it should have an
 * {@link Outlet}. Without an element, only the inner route is drawn.
 * @param [props.children] - The routes that are in this one.
 */
export function Route({ path, index, element, children }) {
	// Route is used as a descriptor only inside <Routes>
	return null;
}

/**
 * The place of the inner route, in the element of a route that has other ones in it.
 *
 * @example
 * <Routes>
 *   <Route path="/users" element={<main><h1>Users</h1><Outlet/></main>}>
 *     <Route index element={<List/>}/>
 *     <Route path=":id" element={<User/>}/>
 *   </Route>
 * </Routes>
 */
export function Outlet() {
	return useContext(RouteContext).outlet;
}

/**
 * Route container component that groups multiple <Route> definitions.
 *
 * @param props - Component props.
 * @param props.children - One or more route elements. The one that matches the current location is drawn. If there are several, it is the
 * most exact one, like `/users/new` and not `/users/:id`. A path can have parameters like `/users/:id`, and end with `*`. If it is in
 * the element of a route that ends with `*`, its paths continue from there.
 *
 * @example
 * <HashRouter>
 *   <NavLink to="/" end>Home</NavLink>
 *   <Routes>
 *     <Route path="/" element={<Home/>}/>
 *     <Route path="*" element={<NotFound/>}/>
 *   </Routes>
 * </HashRouter>
 */
export function Routes({ children }) {
	const location = useLocation();
	const parent = useContext(RouteContext);

	// the paths continue from the route that it is in
	const base = (parent.bases.at(-1) ?? "").replace(/\/$/, "");
	const pathname = location.pathname.slice(base.length) || "/";

	const branches = listBranches(children);
	branches.sort((a, b) => scoreOf(b) - scoreOf(a));

	for (const { routes, paths } of branches) {
		const matches = paths.map((path) => findMatch(path, pathname)?.params);
		if (!matches.at(-1)) continue;

		const params = Object.assign({}, parent.params, ...matches); // the parents that end with * have matched the whole path too
		const own = basesOf(routes, location.pathname, base);

		return routes.reduceRight((outlet, { props: { element } }, i) => {
			const matched = own.slice(0, i + 1).filter(Boolean);
			const bases = [...parent.bases, ...matched.map((x) => x.base)];

			return (
				<RouteContext.Provider value={{ params, outlet, bases, pathname: (matched.at(-1) ?? parent).pathname }}>
					{element ?? outlet}
				</RouteContext.Provider>
			);
		}, null);
	}

	// no match -> null
	return null;
}
