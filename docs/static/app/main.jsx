import { render, useState, HashRouter, Routes, Route, useParams, useNavigate, NavLink } from "lilact";
import { groups, findDemo } from "./demos.jsx";
import Workbench from "./Workbench.jsx";

const count = groups.reduce((sum, group) => sum + group.demos.length, 0);

function Install() {
	const [isCopied, setCopied] = useState(false);

	async function copy() {
		await navigator.clipboard.writeText("npm i lilact");
		setCopied(true);
		setTimeout(() => setCopied(false), 1500);
	}

	return <button className="install" onClick={copy} title="Copy">
		<span>$</span> {isCopied ? "copied      " : "npm i lilact"}
	</button>;
}

function Header() {
	return <header className="top">
		<div className="wrap">
			<a className="brand" href="https://lilact.dev"><img src="app/logo.svg" alt=""/>lilact</a>
			<span className="pill">{Lilact.VERSION}</span>
			<nav>
				<a href="https://arashkazemi.github.io/lilact/">Docs</a>
				<a href="#/" aria-current="page">Examples</a>
				<hr/>
				<a href="https://github.com/arashkazemi/lilact">GitHub</a>
				<Install/>
			</nav>
		</div>
	</header>;
}

function Demos() {
	return <nav className="demos" aria-label="Examples">
		{groups.map(group => <>
			<h2>{group.title}</h2>
			{group.demos.map(demo => <NavLink key={demo.name} to={"/" + demo.name}>{demo.title}</NavLink>)}
		</>)}
	</nav>;
}

// It replaces the list in the small screens.
function DemoPicker({ name }) {
	const navigate = useNavigate();

	return <label className="pick">
		Example
		<select value={name} onChange={e => navigate("/" + e.target.value)}>
			{groups.map(group => <optgroup key={group.title} label={group.title}>
				{group.demos.map(demo => <option key={demo.name} value={demo.name} selected={demo.name === name}>{demo.title}</option>)}
			</optgroup>)}
		</select>
	</label>;
}

function Main() {
	const demo = findDemo(useParams().name);

	return <main className="wrap main">
		<Demos/>
		<DemoPicker name={demo.name}/>
		<Workbench key={demo.name} demo={demo}/>
	</main>;
}

function App() {
	return <HashRouter>
		<Header/>
		<div className="wrap intro">
			<h1>{count} examples.<br/>All of them editable.</h1>
			<p>
				Change the code and see the result as you type. The components keep their state, and a mistake is
				marked on its line while the last good version keeps running.
				Or start from <a href="cdn.html">a single HTML file</a>, that loads Lilact from a CDN and has nothing to build.{" "}
				<a href="cdn-library.html">Another one</a> also loads a library of React from there, and <a href="cdn-three.html">the last one</a> draws in 3D.
			</p>
		</div>
		<Routes>
			<Route path="/:name" element={<Main/>}/>
			<Route path="*" element={<Main/>}/>
		</Routes>
		<footer className="foot">
			<div className="wrap">
				<span>This page is written in JSX, and Lilact transpiles it in your browser.</span>
				<span>© 2024–2026 Arash Kazemi. BSD-2-Clause.</span>
			</div>
		</footer>
	</HashRouter>;
}

render(<App/>, "#app");
