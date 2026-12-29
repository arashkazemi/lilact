import { Link, Route, Switch, useLocation } from "wouter";
import { useHashLocation } from "wouter/use-hash-location";
import { Router } from "wouter";

export const App = () => (
	<Router hook={useHashLocation}>
		<Link href="/a/5">a</Link>
		<Switch>
			<Route path="/a/:id">{p => <b>{p.id}</b>}</Route>
			<Route>none</Route>
		</Switch>
	</Router>
);

export const steps = [{ click: "a" }];
