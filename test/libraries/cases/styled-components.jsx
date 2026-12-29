import { useState, useEffect, useRef } from "react";
import styled, { ThemeProvider, createGlobalStyle, keyframes } from "styled-components";

const G = createGlobalStyle`body{color:${p => p.c}}`;
const B = styled.button`
	color: ${p => p.theme.c};
	width: ${p => p.$w}px;
`;
const C = styled(B)`
	height: 9px;
`;
export const App = () => {
	const [n, s] = useState(1);
	const r = useRef();
	useEffect(() => {
		r.current && (document.body.dataset.w = getComputedStyle(r.current).width + getComputedStyle(document.body).color);
	});
	return (
		<ThemeProvider theme={{ c: "red" }}>
			<G c={n % 2 ? "red" : "blue"} />
			<B id="b" ref={r} $w={n * 50} onClick={() => s(n + 1)}>
				{n}
			</B>
			<C $w={5} />
		</ThemeProvider>
	);
};

export const steps = [{ click: "#b" }, { click: "#b" }];
