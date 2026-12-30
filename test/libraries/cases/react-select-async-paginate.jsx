import { AsyncPaginate, withAsyncPaginate } from "react-select-async-paginate";
import TimezoneSelect from "react-timezone-select";
import { useState } from "react";

const load = async (search, loaded) => ({ options: Array.from({ length: 10 }, (_, i) => ({ value: loaded.length + i, label: `${search}${loaded.length + i}` })), hasMore: loaded.length < 20 });
export const App = () => {
	const [v, set] = useState(null);
	const [zone, setZone] = useState("Europe/Zurich");
	return <><AsyncPaginate instanceId="a" value={v} loadOptions={load} onChange={set} debounceTimeout={10} classNamePrefix="s"/><i>{v?.label}</i><TimezoneSelect instanceId="z" value={zone} onChange={setZone} currentDatetime={new Date(2026, 0, 1)}/></>;
};
export const steps = [{ click: ".s__control" }, { type: "x" }, { scroll: ".s__menu-list", to: 9999 }, { key: "ArrowDown" }, { key: "Enter" }];
