import { useState } from "react";
import { css, Global, ThemeProvider, useTheme, CacheProvider } from "@emotion/react";
import styled from "@emotion/styled";

/** */ const B = styled.button`
	width: ${p => p.w}px;
`;
const T = () => useTheme().c;
export const App = () => {
	const [n, s] = useState(1);
	return (
		<ThemeProvider theme={{ c: "t" }}>
			<Global
				styles={css`
					body {
						color: ${n % 2 ? "red" : "blue"};
					}
				`}
			/>
			<B id="b" w={n * 50} onClick={() => s(n + 1)}>
				{n}
				<T />
			</B>
		</ThemeProvider>
	);
};

export const steps = [{ click: "#b" }, { click: "#b" }];
