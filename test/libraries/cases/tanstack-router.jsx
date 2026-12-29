import { createRootRoute, createRoute, createRouter, RouterProvider, Outlet, Link, createMemoryHistory } from "@tanstack/react-router";

const root = createRootRoute({
	component: () => (
		<>
			<Link to="/">h</Link>
			<Link id="a" to="/p/$id" params={{ id: "5" }}>
				p
			</Link>
			<Outlet />
		</>
	),
});
const i = createRoute({ getParentRoute: () => root, path: "/", component: () => <p>home</p> });
const p = createRoute({
	getParentRoute: () => root,
	path: "/p/$id",
	loader: async ({ params }) => {
		await new Promise(r => setTimeout(r, 30));
		return "L" + params.id;
	},
	component: () => (
		<p>
			{p.useParams().id}
			{p.useLoaderData()}
		</p>
	),
});
const router = createRouter({ routeTree: root.addChildren([i, p]), history: createMemoryHistory() });
export const App = () => <RouterProvider router={router} />;

export const steps = [{ click: "#a" }];
