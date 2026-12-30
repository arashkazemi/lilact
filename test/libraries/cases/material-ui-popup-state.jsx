import { Button, Menu, MenuItem, Popover, Tooltip } from "@mui/material";
import PopupState, { bindMenu, bindPopover, bindTrigger, bindHover } from "material-ui-popup-state";
import { usePopupState } from "material-ui-popup-state/hooks";
import { MuiTelInput } from "mui-tel-input";
import { useState } from "react";

export const App = () => {
	const state = usePopupState({ variant: "popover", popupId: "pop" });
	const [tel, set] = useState("");
	return <>
		<PopupState variant="popover" popupId="menu">{x => <><Button id="m" {...bindTrigger(x)}>menu</Button><Menu {...bindMenu(x)}><MenuItem onClick={x.close}>one</MenuItem><MenuItem onClick={x.close}>two</MenuItem></Menu></>}</PopupState>
		<Button id="p" {...bindTrigger(state)}>pop</Button>
		<Popover {...bindPopover(state)}>inside</Popover>
		<MuiTelInput value={tel} onChange={set} defaultCountry="CH"/>
	</>;
};
export const steps = [{ click: "#m" }, { click: "[role=menuitem]" }, { click: "#p" }, { key: "Escape" }, { fill: "input", text: "+41791234567" }];
