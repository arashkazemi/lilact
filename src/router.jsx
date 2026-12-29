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

import {createContext, useContext, useState, useCallback, useEffect, useRef} from "./hooks.jsx"
import {Children, Fragment} from "./misc.jsx"

const RouterContext = createContext(null);
// outlet: what is drawn in the place of <Outlet/>, bases: the paths of the matched routes, from the outermost one
const RouteContext = createContext({ params: {}, outlet: null, bases: [] });

const createURL = (to) =>
	typeof to === "string" ? to : (to.pathname || "") + (to.search || "") + (to.hash || "");

// A path that doesn't start with / is relative to the route that it is used in, and each .. goes to the parent of a route.
function resolveTo(to, bases) {
	const url = createURL(to);
	const [, path, rest] = /^([^?#]*)([^]*)$/.exec(url);
	if (!path || path.startsWith("/")) return url;

	const parts = path.split("/");
	let level = bases.length - 1;
	while (parts[0] === "..") {
		parts.shift();
		level--;
	}

	const result = (bases[level] ?? "").split("/").filter(Boolean);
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
		const raw = window.location.hash || "#/";
		const full = raw.slice(1);

		const baseRe = new RegExp("^" + escapeRegExp(basename) + "(?=[/?#]|$)");
		const withoutBase = full.replace(baseRe, "") || "/";

		const [pathAndSearch, hashPart] = withoutBase.split("#");
		const [path, search = ""] = pathAndSearch.split("?");

		return {
			pathname: path || "/",
			search: search ? "?" + search : "",
			hash: hashPart ? "#" + hashPart : "",
			state: history.state?.__state,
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
	const bases = useRef();
	bases.current = useContext(RouteContext).bases;

	return useCallback((to, options) => navigate(typeof to === "number" ? to : resolveTo(to, bases.current), options), [navigate]);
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
	return "#" + (useContext(RouterContext)?.basename ?? "") + resolveTo(to, useContext(RouteContext).bases);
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
	const targetPath = resolveTo(to, useContext(RouteContext).bases).split(/[?#]/)[0];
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
function compilePath(pattern) {
	const paramNames = [];

	const regexSource = pattern.split("/").filter(Boolean).map((part, i, parts) => {
		if (part === "*" && i === parts.length - 1) return "(?:/(.*))?";
		if (part.startsWith(":")) {
			paramNames.push(part.slice(1));
			return "/([^/]+)";
		}
		return "/" + escapeRegExp(part);
	}).join("");

	return { regex: new RegExp(`^${regexSource}/?$`), paramNames };
}

// Every way to a route, with the routes that it goes through and their complete paths. The routes that are in another one come
// before it.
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

function matchPath(pattern, pathname) {
	const { regex, paramNames } = compilePath(pattern);
	const m = regex.exec(pathname);
	if (!m) return null;

	const params = {};
	paramNames.forEach((n, i) => (params[n] = decode(m[i + 1])));
	if (m.length > paramNames.length + 1) params["*"] = decode(m[paramNames.length + 1]); // what is matched by the wildcard
	return params;
}

// The part of the location that each route with a path has matched. The last one has the whole of it.
function basesOf(routes, pathname) {
	const parts = pathname.split("/").filter(Boolean);
	let size = 0;

	const bases = routes.map(({ props: { path } }) => {
		if (!path) return null;
		const own = path.split("/").filter((x) => x && x !== "*").length;
		size = path.startsWith("/") ? own : size + own;
		return "/" + parts.slice(0, size).join("/");
	}).filter((x) => x !== null);

	return [...bases.slice(0, -1), pathname];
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
 * @param props.children - One or more route elements. The first one that matches the current location is drawn, and the routes that are
 * in another one are tried before it. A path can have parameters like `/users/:id`, and end with `*`. The paths of a `Routes` that is
 * in the element of a route are complete ones.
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
	const { pathname } = useLocation();
	const parent = useContext(RouteContext);

	for (const { routes, paths } of listBranches(children)) {
		const matches = paths.map((path) => matchPath(path, pathname));
		if (!matches.at(-1)) continue;

		const params = Object.assign({}, parent.params, ...matches); // the parents that end with * have matched the whole path too
		const bases = [...parent.bases, ...basesOf(routes, pathname)];
		const count = (n) => routes.slice(0, n).filter(({ props }) => props.path).length;

		return routes.reduceRight((outlet, { props: { element } }, i) => (
			<RouteContext.Provider value={{ params, outlet, bases: i === routes.length - 1 ? bases : bases.slice(0, parent.bases.length + count(i + 1)) }}>
				{element ?? outlet}
			</RouteContext.Provider>
		), null);
	}

	// no match -> null
	return null;
}
