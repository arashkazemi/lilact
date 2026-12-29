import { GraphiQL } from "graphiql";
import { buildSchema } from "graphql";
const schema = buildSchema("type Query { hello(name: String): String }");
export const App = () => (
	<div style={{ height: 500 }}>
		<GraphiQL schema={schema} fetcher={async () => ({ data: { hello: "x" } })} defaultQuery="{ hello }" forcedTheme="light" />
	</div>
);
export const steps = [{ click: "[aria-label*=Documentation]" }];
export const wait = 3000;
