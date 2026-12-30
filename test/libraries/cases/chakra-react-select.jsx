import { useState } from "react";
import { ChakraProvider, defaultSystem } from "@chakra-ui/react";
import { Select, CreatableSelect } from "chakra-react-select";

const options = ["Ada", "Alan", "Grace"].map(x => ({ value: x, label: x }));
export const App = () => {
	const [v, set] = useState([]);
	return <ChakraProvider value={defaultSystem}><Select instanceId="a" isMulti options={options} value={v} onChange={set} classNamePrefix="s"/><CreatableSelect instanceId="b" options={options}/><i>{v.length}</i></ChakraProvider>;
};
export const steps = [{ click: ".s__control" }, { key: "Enter" }, { type: "g" }, { key: "Enter" }, { key: "Backspace" }];
