import { useMemo, useState } from "react";
import { Model } from "survey-core";
import { Survey } from "survey-react-ui";

export const App = () => {
	const [result, set] = useState();
	const model = useMemo(() => { const x = new Model({ title: "S", elements: [{ type: "text", name: "name", title: "Name", isRequired: true }, { type: "radiogroup", name: "kind", choices: ["a", "b"] }, { type: "boolean", name: "ok" }, { type: "rating", name: "r" }, { type: "comment", name: "why", visibleIf: "{kind} = 'b'" }] }); x.animationEnabled = false; x.onComplete.add(y => set(y.data)); return x; }, []);
	return <><Survey model={model}/><pre>{JSON.stringify(result)}</pre></>;
};
export const steps = [{ click: ".sd-navigation__complete-btn" }, { fill: "input[type=text]", text: "Ada" }, { click: ".sd-radio >> nth=1" }, { click: ".sd-navigation__complete-btn" }];
export const wait = 900;
