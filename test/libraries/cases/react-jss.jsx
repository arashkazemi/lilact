import { useState } from "react";
import { createUseStyles, ThemeProvider, useTheme } from "react-jss";

const useStyles = createUseStyles(theme => ({ box: { color: theme.color, padding: x => x.size, "&:hover": { color: "red" } }, "@media (min-width: 10px)": { box: { margin: 1 } } }), { name: "Box" });
const Box = ({ size }) => { const c = useStyles({ size, theme: useTheme() }); return <p className={c.box}>box {size}</p>; };
export const App = () => {
	const [n, set] = useState(1);
	return <ThemeProvider theme={{ color: n % 2 ? "blue" : "green" }}><button onClick={() => set(x => x + 1)}>more</button>{Array.from({ length: n }, (_, i) => <Box key={i} size={i * n}/>)}<output>{[...document.querySelectorAll("style")].length}</output></ThemeProvider>;
};
export const steps = [{ click: "button" }, { click: "button" }];
