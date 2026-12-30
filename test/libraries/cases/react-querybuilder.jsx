import { useState } from "react";
import { QueryBuilder, formatQuery } from "react-querybuilder";

export const App = () => {
	const [query, set] = useState({ combinator: "and", rules: [{ field: "name", operator: "=", value: "Ada", id: "r1" }], id: "g1" });
	return <>
		<QueryBuilder query={query} onQueryChange={set} fields={[{ name: "name", label: "Name" }, { name: "age", label: "Age", inputType: "number" }]} showCloneButtons showNotToggle/>
		<pre>{formatQuery(query, "sql")}</pre>
	</>;
};
export const steps = [{ click: ".ruleGroup-addRule" }, { select: ".rule:last-child .rule-fields", value: "age" }, { fill: ".rule:last-child .rule-value", text: "36" }, { select: ".ruleGroup-combinators", value: "or" }, { click: ".ruleGroup-addGroup" }, { click: ".rule-cloneRule" }, { click: ".rule-remove" }];
