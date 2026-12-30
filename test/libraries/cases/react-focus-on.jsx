import { useRef, useState } from "react";
import { FocusOn } from "react-focus-on";
import { Menu, MenuItem, MenuButton, SubMenu, MenuRadioGroup } from "@szhsin/react-menu";
import { Sheet } from "react-modal-sheet";

export const App = () => {
	const [on, set] = useState(false);
	const [size, setSize] = useState("s");
	const [sheet, setSheet] = useState(false);
	return <><button id="a" onClick={() => set(true)}>focus</button><FocusOn enabled={on} onEscapeKey={() => set(false)} onClickOutside={() => set(false)}><input id="i1"/><input id="i2"/></FocusOn>
		<Menu menuButton={<MenuButton id="menu">menu</MenuButton>}><MenuItem>one</MenuItem><SubMenu label="more"><MenuItem>two</MenuItem></SubMenu><MenuRadioGroup value={size} onRadioChange={x => setSize(x.value)}><MenuItem type="radio" value="s">small</MenuItem><MenuItem type="radio" value="l">large</MenuItem></MenuRadioGroup></Menu><i>{size}</i>
		<button id="sheet" onClick={() => setSheet(true)}>sheet</button><Sheet isOpen={sheet} onClose={() => setSheet(false)} prefersReducedMotion><Sheet.Container><Sheet.Header/><Sheet.Content>inside</Sheet.Content></Sheet.Container><Sheet.Backdrop onTap={() => setSheet(false)}/></Sheet></>;
};
export const steps = [{ click: "#a" }, { key: "Tab" }, { key: "Tab" }, { key: "Escape" }, { click: "#menu" }, { key: "ArrowDown" }, { key: "ArrowDown" }, { key: "ArrowRight" }, { key: "Escape" }, { click: "#sheet" }];
export const wait = 700;
