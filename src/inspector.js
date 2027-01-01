/*

	Lilact
	Copyright (C) 2024-2027 Arash Kazemi <contact.arash.kazemi@gmail.com>
	BSD-2-Clause

	lilact/inspector: a panel that shows the components of a running page, what they have, and why they were drawn.

	It is a separate file that is only loaded when it is opened. It isn't drawn by Lilact, so looking at a page doesn't change what is
	drawn in it, or when. It knows the components from Lilact.inspection, see core.jsx.

	A development environment can put it into its own page, and add its own actions. See openInspector.
*/

const LOCATION = Symbol.for("LILACT:LOCATION");
const KEY = `lilact-inspector:${globalThis.location?.pathname}`; // it stays open when the page is loaded again. A frame has its own one
const ROW = 22;
const SIDES = ["bottom", "right", "left"];

const STYLE = `
	:host { all: initial; color-scheme: light dark; --back: light-dark(#fff, #1d1b22); --text: light-dark(#27242e, #e5e2ec); --soft: light-dark(#6d6879, #9d97ab); --line: light-dark(#e3e0ea, #35313e); --accent: light-dark(#7347b8, #b794f0); --mark: light-dark(#f0e8fc, #362c49); --value: light-dark(#0b6b52, #7fd0b4); }
	* { box-sizing: border-box; }
	.panel { position: fixed; z-index: 2147483646; display: flex; flex-direction: column; background: var(--back); color: var(--text); font: 12.5px/1.45 system-ui, sans-serif; box-shadow: 0 0 24px #0003; }
	.right { inset: 0 0 0 auto; width: min(var(--size), 95vw); border-left: 1px solid var(--line); } .left { inset: 0 auto 0 0; width: min(var(--size), 95vw); border-right: 1px solid var(--line); }
	.bottom { inset: auto 0 0 0; height: min(var(--size), 90vh); border-top: 1px solid var(--line); flex-direction: row; flex-wrap: wrap; }
	.grip { position: absolute; z-index: 1; touch-action: none; } .right .grip { inset: 0 auto 0 -4px; width: 8px; cursor: ew-resize; } .left .grip { inset: 0 -4px 0 auto; width: 8px; cursor: ew-resize; } .bottom .grip { inset: -4px 0 auto 0; height: 8px; cursor: ns-resize; }
	.panel.inside { position: relative; z-index: 0; inset: auto; width: 100%; height: 100%; border: 0; box-shadow: none; }
	.bar { display: flex; gap: 4px; padding: 6px; border-bottom: 1px solid var(--line); align-items: center; width: 100%; }
	button, input { font: inherit; color: inherit; } input[type=search], .value input:not([type=checkbox]) { background: none; border: 1px solid var(--line); border-radius: 4px; padding: 2px 6px; min-width: 0; } input[type=search] { flex: 1; }
	button { background: none; border: 1px solid transparent; border-radius: 4px; padding: 2px 7px; cursor: pointer; } button:hover { background: var(--mark); } button[aria-pressed=true] { background: var(--mark); color: var(--accent); border-color: var(--accent); }
	:focus-visible { outline: 2px solid var(--accent); outline-offset: -1px; }
	.tree { flex: 1 1 50%; overflow: auto; position: relative; min-height: 0; } .bottom .tree, .bottom .about { height: calc(100% - 40px); flex: 1 1 40%; }
	.about { flex: 1 1 50%; overflow: auto; border-top: 1px solid var(--line); padding: 8px 10px 20px; min-height: 0; overflow-wrap: anywhere; } .bottom .about { border-top: 0; border-left: 1px solid var(--line); }
	.row { position: absolute; left: 0; min-width: 100%; height: ${ROW}px; line-height: ${ROW}px; white-space: pre; padding-right: 8px; display: flex; gap: 6px; cursor: default; }
	.row:hover { background: var(--mark); } .row[aria-selected=true] { background: var(--mark); box-shadow: inset 3px 0 var(--accent); }
	.row .name { color: var(--accent); } .row.element .name { color: var(--soft); } .row .key, .row .tag, .soft { color: var(--soft); } .row .count { margin-left: auto; color: var(--soft); font-variant-numeric: tabular-nums; }
	.row .toggle { width: 12px; text-align: center; color: var(--soft); } @media (prefers-reduced-motion: no-preference) { .row.drawn .count { animation: drawn 1s; } } @keyframes drawn { from { background: var(--accent); color: var(--back); } }
	h2 { font-size: 14px; margin: 0; color: var(--accent); } h3 { font-size: 12.5px; margin: 14px 0 3px; } p { margin: 3px 0; } ul { margin: 2px 0; padding-left: 16px; }
	.path button { padding: 0 2px; color: var(--soft); } .actions { margin: 6px 0; display: flex; flex-wrap: wrap; gap: 4px; } .actions button { border-color: var(--line); }
	.entry { padding-left: 12px; } .entry > .toggle { margin-left: -12px; padding: 0; width: 12px; border: 0; color: var(--soft); } .label { color: var(--soft); } .value { color: var(--value); } .value input:not([type=checkbox]) { width: 60%; }
	.empty { padding: 12px; color: var(--soft); }
	.box { position: fixed; z-index: 2147483645; pointer-events: none; background: #9a6ee022; border: 1px solid #9a6ee0; } .box span { position: absolute; left: -1px; top: 100%; background: #6a3fb0; color: #fff; font: 11px/1.5 system-ui, sans-serif; padding: 0 5px; white-space: nowrap; } .box.low span { top: auto; bottom: 100%; }
	.cover { position: fixed; inset: 0; z-index: 2147483644; cursor: crosshair; }
`;

// Makes an element: h("button", { onclick }, "text", ...)
function h(name, props, ...children)
{
	const element = document.createElement(name);
	for(const [x, value] of Object.entries(props ?? {})) {
		if(value===undefined || value===false) continue;
		if(x.startsWith("on") || x==="value" || x==="checked") element[x] = value;
		else element.setAttribute(x, value===true? "" : value);
	}
	element.append(...children.flat().filter(x=>x!==undefined && x!==null && x!==false));
	return element;
}

const isObject = x=>x!==null && typeof(x)==="object";

const nameOfType = value=>{ try { return Object.getPrototypeOf(value)?.constructor?.name || "Object"; } catch { return "Object"; } };

// A value as a short text
function preview(value, depth = 0)
{
	try {
		if(typeof(value)==="string") return JSON.stringify(value.length>80? `${value.slice(0, 80)}…` : value);
		if(typeof(value)==="function") return `ƒ ${value.displayName || value.name || ""}()`;
		if(!isObject(value)) return typeof(value)==="bigint"? `${value}n` : String(value);
		if(value instanceof Node) return `<${value.localName ?? value.nodeName}>`;
		if(value.entity && "props" in value) return `<${nameOf(value.entity)}/>`;
		if(value instanceof Date || value instanceof RegExp || value instanceof Error) return String(value);
		if(value instanceof Map || value instanceof Set) return `${nameOfType(value)}(${value.size})`;
		if(Array.isArray(value)) return depth || value.length>5? `[${value.length}]` : `[${value.map(x=>preview(x, 1)).join(", ")}]`;
		const names = Object.keys(value), type = nameOfType(value);
		return `${type==="Object"? "" : `${type} `}{${depth? names.length && "…" || "" : names.slice(0, 4).map(x=>`${x}: ${preview(value[x], 1)}`).join(", ") + (names.length>4? ", …" : "")}}`;
	}
	catch { return "…"; } // its getter throws
}

const entriesOf = value=>{
	if(value instanceof Map) return [...value];
	if(value instanceof Set) return [...value].map((x, i)=>[i, x]);
	return Object.keys(value).map(x=>{ try { return [x, value[x]]; } catch(e) { return [x, e]; } });
};

const isSame = (a, b)=>{
	if(!isObject(a) || !isObject(b) || nameOfType(a)!==nameOfType(b)) return false;
	const names = Object.keys(a);
	return names.length===Object.keys(b).length && names.every(x=>Object.is(a[x], b[x]));
};

const own = entity=>entity?.component ?? entity; // what is in memo()

function nameOf(entity)
{
	entity = own(entity);
	if(typeof(entity)==="string") return entity===":root:"? "Root" : entity;
	return entity?.displayName || entity?.name || "Anonymous";
}

// The elements that are given to a component, by where they are written
function placesIn(value, places = new Set, depth = 0)
{
	if(Array.isArray(value)) for(const x of value) placesIn(x, places, depth);
	else if(isObject(value) && "entity" in value && isObject(value.props)) {
		const location = value.props[LOCATION];
		if(location) places.add(String(location));
		if(depth<20) for(const x of Object.values(value.props)) placesIn(x, places, depth+1);
	}
	return places;
}

const placeOf = location=>location && { fileName: location[0], lineNumber: location[1], columnNumber: location[2] };

// The names that the hooks are given to in the code. They are only known up to the first hook that the component has from elsewhere.
const KINDS = { useEffect: "Effect", useLayoutEffect: "Layout effect", useInsertionEffect: "Insertion effect", useImperativeHandle: "Imperative handle" };
const names_of = new WeakMap;

function hookNames(entity, kinds)
{
	if(typeof(entity)!=="function") return [];
	if(names_of.has(entity)) return names_of.get(entity);

	const names = [], code = String(entity.render ?? entity).replace(/\/\*[^]*?\*\//g, "");
	for(const [, target, hook] of code.matchAll(/(?:(\[[^\]=]*\]|[\w$]+)\s*=\s*)?\b(?:[\w$]+\.)*(use[A-Z]\w*)\s*\(/g)) {
		if(hook==="useContext" || hook==="use" || hook==="useDebugValue") continue; // these keep nothing
		if((KINDS[hook] ?? hook)!==kinds[names.length]) break;
		names.push(target?.match(/[\w$]+/)?.[0]);
	}
	names_of.set(entity, names);
	return names;
}


class Inspector
{
	about = new WeakMap;     // what is known about each core: how many times it was drawn, and why
	closed = new WeakSet;    // the cores that are closed in the tree
	opened = new Set;        // the paths of the values that are open
	rows = [];
	settings = { side: "bottom", size: 320, elements: false };

	constructor(lilact, options, older, next)
	{
		this.lilact = lilact;
		this.options = options;
		const settingsOf = x=>Object.fromEntries(Object.keys(this.settings).filter(y=>x?.[y]!==undefined).map(y=>[y, x[y]]));
		Object.assign(this.settings, settingsOf(options), older?.settings, older && settingsOf(next));
		this.timers = globalThis.NATIVE_TIMERS ?? globalThis; // the page can pause the others, see pauseTimers
		try { Object.assign(this.settings, JSON.parse(sessionStorage[KEY])); } catch { /* it is the first time, or it isn't allowed */ }

		const button = (text, title, onclick, more)=>h("button", { title, "aria-label": title, onclick, ...more }, text);

		this.search = h("input", { type: "search", placeholder: "Find a component", "aria-label": "Find a component", oninput: ()=>this.draw(), onkeydown: event=>{ if(event.key==="Enter" && this.rows[0]) this.select(this.rows[0].core); } });
		this.picker = button("⌖", "Choose a component in the page", ()=>this.cover? this.stopPicking() : this.pick(), { "aria-pressed": "false" });
		this.elements = button("< >", "Show the elements too", ()=>{ this.settings.elements = !this.settings.elements; this.keep(); this.draw(); });
		this.content = h("div");
		this.tree = h("div", { class: "tree", role: "tree", tabindex: 0, "aria-label": "The components", onscroll: ()=>this.drawRows(), onkeydown: event=>this.move(event), onmouseleave: ()=>this.highlight() }, this.content);
		this.summary = h("div");
		this.values = h("div");
		this.details = h("div", { class: "about" }, this.summary, this.values);
		this.panel = h("div", { class: "panel", role: "complementary", "aria-label": "Lilact inspector" },
			!options.container && h("div", { class: "grip", onpointerdown: event=>this.resize(event) }),
			h("div", { class: "bar" }, this.picker, this.search, this.elements,
				!options.container && button("◧", "Move to another side", ()=>{ this.settings.side = SIDES[(SIDES.indexOf(this.settings.side)+1) % 3]; this.keep(); this.draw(); }),
				button("✕", "Close", closeInspector)),
			this.tree, this.details);
		this.box = h("div", { class: "box", hidden: true }, h("span"));

		// the keys that are pressed here aren't for the page
		this.host = h("lilact-inspector", { onkeydown: event=>{ if(!isShortcut(event)) event.stopPropagation(); }, onkeyup: event=>event.stopPropagation(), onkeypress: event=>event.stopPropagation() });
		this.host.attachShadow({ mode: "open" }).append(h("style", {}, STYLE), this.panel);
		this.marks = this.host; // what is shown over the page. The panel can be in another place, also in another window
		if(options.container) {
			this.host.style.cssText = "display:block;height:100%";
			this.marks = h("lilact-inspector", { "aria-hidden": "true" });
			this.marks.attachShadow({ mode: "open" }).append(h("style", {}, STYLE));
			document.documentElement.append(this.marks);
		}
		this.marks.shadowRoot.append(this.box);
		(options.container ?? document.documentElement).append(this.host);

		if(older) { this.about = older.about; this.selected = older.selected; }
		else this.look(lilact.inspection.roots);
		lilact.inspection.watcher = (core, render)=>{ if(core) this.keepRender(core, render); this.drawSoon(); };
		this.keep();
		this.draw();

		const self = this; // what the one who has opened it can do
		this.handle = {
			get selected() { return self.selected && self.describe(self.selected); },
			select: target=>this.select(target? target[lilact.CORE] ?? this.coreOf(target) : undefined),
			pick: ()=>{ if(!this.cover) this.pick(); },
			close: closeInspector
		};
	}

	close()
	{
		this.stopPicking();
		this.lilact.inspection.watcher = undefined;
		this.timers.clearTimeout(this.timeout);
		this.host.remove();
		this.marks.remove();
		try { delete sessionStorage[KEY]; } catch { /* as above */ }
	}

	keep()
	{
		if(this.options.container) return; // whoever has made the place opens it again
		try { sessionStorage[KEY] = JSON.stringify(this.settings); } catch { /* as above */ }
	}

	resize(event)
	{
		event.preventDefault();
		const { target } = event, { side } = this.settings;
		target.setPointerCapture(event.pointerId);
		target.onpointermove = ({ clientX, clientY })=>{
			this.settings.size = Math.max(200, Math.round(side==="right"? innerWidth-clientX : side==="left"? clientX : innerHeight-clientY));
			this.draw();
		};
		target.onpointerup = ()=>{ target.onpointermove = target.onpointerup = null; this.keep(); };
	}


	// What is known about the renders

	// Keeps what the components have now, to tell what their first render has changed.
	look(cores)
	{
		for(const core of cores) {
			if(typeof(core.entity)!=="string" && core.entity) this.about.set(core, { count: 0, total: 0, values: this.valuesOf(core) });
			if(core.outlet) this.look(core.outlet);
		}
	}

	keepRender(core, { previous, updated, forced, reloaded, time })
	{
		const about = this.about.get(core) ?? { count: 0, total: 0 };
		const values = this.valuesOf(core);

		about.count++;
		about.time = time;
		about.total += time;
		about.is_new = true;
		about.why = this.why(core, about.values, values, { previous, updated, forced, reloaded });
		about.values = values;
		this.about.set(core, about);
	}

	// The states and the contexts of a component, to compare them with the next ones
	valuesOf(core)
	{
		const kinds = this.lilact.inspection.kindsOf(core), names = hookNames(core.entity, kinds);
		const states = core.hooks? core.hooks.flatMap((x, i)=>["useState", "useReducer"].includes(kinds[i])? [[names[i] ?? `${kinds[i]} ${i+1}`, x.value]] : []) : Object.entries(core.state ?? {});
		return { states: new Map(states), contexts: new Map((core.providers ?? []).map(x=>[x, x.props.value])) };
	}

	why(core, older, { states, contexts }, { previous, updated, forced, reloaded })
	{
		if(!previous) return ["It is new in the page."];

		const reasons = [];
		const change = (kind, name, from, to)=>{
			const note = typeof(from)==="function" && typeof(to)==="function"? "is a new function" : isSame(from, to)? "is a new object with the same content" : `was changed from ${preview(from)} to ${preview(to)}`;
			reasons.push(`The ${kind} ${name? `“${name}” ` : ""}${note}.`);
		};

		if(reloaded) reasons.push("Its code was replaced.");
		for(const [name, value] of older?.states ?? []) if(!Object.is(value, states.get(name))) change("state", name, value, states.get(name));
		for(const [provider, value] of contexts) if(older?.contexts.has(provider) && !Object.is(value, older.contexts.get(provider))) change("context", "", older.contexts.get(provider), value);

		if(previous!==core.props) for(const name of new Set([...Object.keys(previous), ...Object.keys(core.props)])) {
			if(name!=="key" && !Object.is(previous[name], core.props[name])) change("prop", name, previous[name], core.props[name]);
		}

		if(reasons.length) return reasons;
		if(updated || forced) return ["It was asked to be drawn again, by forceUpdate() or by one of its hooks."];
		return ["The component above it was drawn again. What it receives is the same, so memo() would prevent this."];
	}


	// The tree

	drawSoon()
	{
		this.timeout ??= this.timers.setTimeout(()=>{ this.timeout = undefined; this.draw(); }, 100);
	}

	draw()
	{
		const { side, size, elements } = this.settings, { container } = this.options, { colorScheme } = getComputedStyle(container ?? document.documentElement);
		this.host.style.colorScheme = colorScheme==="normal"? "light dark" : colorScheme; // the one of the page, if it has chosen
		this.panel.className = `panel ${side}${container? " inside" : ""}`;
		this.panel.style.setProperty("--size", `${size}px`);
		this.elements.setAttribute("aria-pressed", elements);

		const query = this.search.value.trim().toLowerCase(), rows = this.rows = [];
		const visit = (cores, level)=>{
			for(const core of cores ?? []) {
				if(!core.entity) continue; // a text
				const is_element = typeof(core.entity)==="string" && core.entity!==":root:";

				if(own(core.entity)===this.lilact.Fragment || is_element && !elements) visit(core.outlet, level);
				else if(query) {
					if(nameOf(core.entity).toLowerCase().includes(query)) rows.push({ core, level: 0, is_element });
					visit(core.outlet, 0);
				}
				else {
					const row = { core, level, is_element, is_closed: this.closed.has(core) }, count = rows.push(row);
					visit(core.outlet, level+1);
					row.has_more = rows.length>count;
					if(row.is_closed) rows.length = count;
				}
			}
		};
		visit(this.lilact.inspection.roots, 0);

		this.content.style.height = `${rows.length*ROW}px`;
		this.drawRows();
		this.drawDetails();
	}

	// Only the rows that can be seen are made, as a page can have thousands of components.
	drawRows()
	{
		const first = Math.max(0, Math.floor(this.tree.scrollTop/ROW)-5), last = first+Math.ceil(this.tree.clientHeight/ROW)+10;

		this.content.replaceChildren(...this.rows.slice(first, last).map(({ core, level, is_element, is_closed, has_more }, i)=>{
			const about = this.about.get(core), is_selected = core===this.selected, { key } = core.props ?? {};
			const row = h("div", {
				class: `row${is_element? " element" : ""}${about?.is_new? " drawn" : ""}`, style: `top:${(first+i)*ROW}px;padding-left:${4+level*12}px`, id: is_selected && "selected",
				role: "treeitem", "aria-level": level+1, "aria-selected": String(is_selected), "aria-expanded": has_more? String(!is_closed) : undefined,
				onmousedown: event=>{ event.preventDefault(); this.tree.focus(); this.select(core); }, onmouseenter: ()=>this.highlight(core)
			},
				h("span", { class: "toggle", onmousedown: event=>{ event.stopPropagation(); event.preventDefault(); this.toggle(core); } }, has_more? is_closed? "▸" : "▾" : ""),
				h("span", { class: "name" }, nameOf(core.entity)),
				typeof(key)!=="string" && key!==undefined || typeof(key)==="string" && !key.startsWith("::")? h("span", { class: "key" }, `key=${preview(key)}`) : undefined,
				core[this.lilact.MEMOIZED] && h("span", { class: "tag" }, "memo"),
				about?.count>0 && h("span", { class: "count", title: "How many times it was drawn" }, `×${about.count}`));
			if(about) about.is_new = false;
			return row;
		}));
		if(!this.rows.length) this.content.replaceChildren(h("p", { class: "empty" }, this.search.value? "There is no component with this name." : "Nothing is drawn by Lilact yet."));
		if(this.content.querySelector("#selected")) this.tree.setAttribute("aria-activedescendant", "selected"); else this.tree.removeAttribute("aria-activedescendant");
	}

	toggle(core)
	{
		if(!this.closed.delete(core)) this.closed.add(core);
		this.draw();
	}

	move(event)
	{
		const at = this.rows.findIndex(x=>x.core===this.selected), row = this.rows[at];
		const go = i=>this.rows[i] && this.select(this.rows[i].core);

		if(event.key==="ArrowDown") go(at+1);
		else if(event.key==="ArrowUp") go(Math.max(0, at-1));
		else if(event.key==="Home") go(0);
		else if(event.key==="End") go(this.rows.length-1);
		else if(event.key==="ArrowRight" && row) row.is_closed? this.toggle(row.core) : row.has_more && go(at+1);
		else if(event.key==="ArrowLeft" && row) {
			if(row.has_more && !row.is_closed) this.toggle(row.core);
			else go(this.rows.findLastIndex((x, i)=>i<at && x.level<row.level));
		}
		else return;
		event.preventDefault();
	}

	select(core)
	{
		const is_another = core!==this.selected;
		if(is_another) this.opened.clear();
		this.selected = core;
		if(is_another) this.options.onSelect?.(core && this.describe(core));

		for(let x = core?.parent; x; x = x.parent) this.closed.delete(x);
		this.draw();

		const top = this.rows.findIndex(x=>x.core===core)*ROW;
		if(top>=0 && (top<this.tree.scrollTop || top+ROW>this.tree.scrollTop+this.tree.clientHeight)) this.tree.scrollTop = top-this.tree.clientHeight/2;
		this.drawRows();
	}


	// What a development environment receives about a component
	describe(core)
	{
		const { entity, props, location } = core, given = placesIn(Object.values(props ?? {}));
		// The first element that the component makes itself, and that wasn't given to it, is in its own code
		const find = cores=>{
			for(const x of cores ?? []) {
				const found = x.location? !given.has(String(x.location)) && x.location : typeof(x.entity)==="string" && find(x.outlet);
				if(found) return found;
			}
		};
		const is_component = typeof(entity)!=="string" && own(entity)!==this.lilact.Fragment;
		return { name: nameOf(entity), component: own(entity), props, elements: this.elementsOf(core), source: placeOf(is_component? find(core.outlet) : undefined), usedAt: placeOf(location) };
	}


	// In the page

	elementsOf(core, list = [])
	{
		if(core.element && core.entity!==":root:") list.push(core.element);
		else for(const x of core.outlet ?? []) this.elementsOf(x, list);
		return list;
	}

	highlight(core)
	{
		const places = core? this.elementsOf(core).map(x=>{
			if(x.getBoundingClientRect) return x.getBoundingClientRect();
			const range = document.createRange(); // a text
			range.selectNode(x);
			return range.getBoundingClientRect();
		}).filter(x=>x.width || x.height) : [];

		this.box.hidden = !places.length;
		if(!places.length) return;

		const [left, top] = ["left", "top"].map(x=>Math.min(...places.map(y=>y[x]))), [right, bottom] = ["right", "bottom"].map(x=>Math.max(...places.map(y=>y[x])));
		Object.assign(this.box.style, { left: `${left}px`, top: `${top}px`, width: `${right-left}px`, height: `${bottom-top}px` });
		this.box.classList.toggle("low", bottom>innerHeight-24);
		this.box.firstChild.textContent = `${nameOf(core.entity)}  ${Math.round(right-left)} × ${Math.round(bottom-top)}`;
	}

	// The innermost component at a place of the page
	componentAt({ clientX, clientY })
	{
		let node = document.elementsFromPoint(clientX, clientY).find(x=>x!==this.marks && x!==this.host);
		for(let inner; node?.shadowRoot && (inner = node.shadowRoot.elementFromPoint(clientX, clientY)) && inner!==node; ) node = inner;
		return this.coreOf(node);
	}

	// The component that a node of the page belongs to
	coreOf(node)
	{
		const { COMPONENT, CORE } = this.lilact;
		while(node && !node[COMPONENT]) node = node.parentNode ?? node.host;

		let core = node?.[COMPONENT][CORE];
		if(!this.settings.elements) while(core && (typeof(core.entity)==="string" || own(core.entity)===this.lilact.Fragment)) core = core.parent;
		return core;
	}

	pick()
	{
		this.picker.setAttribute("aria-pressed", "true");
		this.cover = h("div", { class: "cover", onpointermove: event=>this.highlight(this.componentAt(event)), onclick: event=>{
			const core = this.componentAt(event);
			this.stopPicking();
			this.search.value = "";
			if(core) this.select(core);
		} });
		this.stop_picking = event=>{ if(event.key==="Escape") { event.stopPropagation(); this.stopPicking(); } };
		for(const x of this.windows()) x.addEventListener("keydown", this.stop_picking, true);
		this.marks.shadowRoot.append(this.cover);
	}

	// The one of the page, and the one that the panel is in
	windows() { return new Set([globalThis, this.host.ownerDocument.defaultView ?? globalThis]); }

	stopPicking()
	{
		if(!this.cover) return;
		this.cover.remove();
		this.cover = undefined;
		for(const x of this.windows()) x.removeEventListener("keydown", this.stop_picking, true);
		this.picker.setAttribute("aria-pressed", "false");
		this.highlight();
	}


	// What the selected one has

	drawDetails()
	{
		const core = this.selected, { summary, values } = this, { activeElement } = this.host.shadowRoot;
		const focused = activeElement?.dataset.path, is_written = core===this.shown && activeElement?.localName==="input" && values.contains(activeElement);

		this.shown = core;
		if(!core) return summary.replaceChildren(h("p", { class: "soft" }, "Choose a component in the list, or in the page with ⌖."));

		const about = this.about.get(core), { component, location } = core, is_gone = core.is_unmounted;
		const { onOpenSource, actions = [] } = this.options, { source, usedAt } = onOpenSource? this.describe(core) : {};
		const action = (title, run)=>h("button", { onclick: ()=>run(this.describe(core)) }, title);
		const path = [];
		for(let x = core.parent; x; x = x.parent) if(typeof(x.entity)!=="string" && own(x.entity)!==this.lilact.Fragment) path.unshift(x);

		const kinds = this.lilact.inspection.kindsOf(core), names = hookNames(core.entity, kinds);
		const hooks = (core.hooks ?? []).map((x, i)=>{
			const kind = kinds[i], label = names[i] ?? kind;
			if(kind==="useState") return [label, x.value, x.set_func, i];
			if("current" in x) return [label, x.current, undefined, i, " ref"];
			if("value" in x) return [label, x.value, undefined, i];
			if("callback" in x) return [label, x.callback, undefined, i];
			return [kind, x.deps, undefined, i, x.deps? " depends on" : " after every render"];
		});
		const states = core.hooks? [] : Object.keys(core.state ?? {}).map(x=>[x, core.state[x], value=>component.setState({ [x]: value })]);
		const contexts = (core.providers ?? []).map((x, i)=>["value", x.props.value, undefined, i]);
		const props = Object.entries(core.props ?? {}).filter(([x, value])=>x!=="key" || !String(value).startsWith("::"));

		const section = (title, list, id)=>list.length? [h("h3", {}, title), ...list.map(([name, value, set, i, note])=>this.entry(name, value, `${id}/${i ?? name}`, set, note))] : [];

		summary.replaceChildren(...[
			h("div", { class: "path" }, path.slice(-4).flatMap(x=>[h("button", { onclick: ()=>this.select(x), onmouseenter: ()=>this.highlight(x), onmouseleave: ()=>this.highlight() }, nameOf(x.entity)), h("span", { class: "soft" }, "›")])),
			h("h2", {}, nameOf(core.entity)),
			location && h("p", { class: "soft" }, `${location[0]}:${location[1]+1}`),
			is_gone? h("p", {}, "It isn't in the page anymore.") : h("div", { class: "actions" },
				h("button", { onclick: ()=>{ this.elementsOf(core).find(x=>x.scrollIntoView)?.scrollIntoView({ block: "center", behavior: "smooth" }); this.highlight(core); this.timers.setTimeout(()=>this.highlight(), 1500); } }, "Show in the page"),
				h("button", { onclick: ()=>console.log(`<${nameOf(core.entity)}>`, { props: core.props, state: core.hooks? core.hooks.map(x=>x.value ?? x.current) : core.state, component: core.element ?? component, elements: this.elementsOf(core), code: own(core.entity) }) }, "Log it"),
				source && action("Open its code", x=>onOpenSource(source, x)),
				usedAt && action("Open where it is used", x=>onOpenSource(usedAt, x)),
				...actions.map(x=>action(x.title, x.onClick))),
			onOpenSource && !source && !usedAt && h("p", { class: "soft" }, "Where its code is isn't known. It can be of a package, or in a bundle for the production. In lilact-bundler, --hot and --mode development tell it."),
			...about?.count? [h("h3", {}, `Drawn ${about.count===1? "once" : `${about.count} times`}`), h("p", { class: "soft" }, `${about.time.toFixed(1)} ms the last time, ${about.total.toFixed(1)} ms together, with what is in it`), h("ul", {}, about.why.map(x=>h("li", {}, x)))] : typeof(core.entity)==="string"? [] : [h("p", { class: "soft" }, "It wasn't drawn since the inspector was opened.")],
		].filter(Boolean));

		if(is_written) return; // it would lose the caret
		values.replaceChildren(
			...section("Props", props, "props"),
			...section("State", states, "state"),
			...section("Hooks", hooks, "hooks"),
			...section("Contexts", contexts, "contexts"),
		);
		if(focused) [...values.querySelectorAll("[data-path]")].find(x=>x.dataset.path===focused)?.focus();
	}

	// A value with its name. The ones with something in them can be opened, and the simple states can be changed.
	entry(name, value, path, set, note = "")
	{
		const is_open = this.opened.has(path), has_more = isObject(value) && !(value instanceof Node) && (value.size ?? Object.keys(value).length)>0;
		const toggle = ()=>{ if(!this.opened.delete(path)) this.opened.add(path); this.drawDetails(); };
		const list = is_open && has_more? entriesOf(value) : [];

		return h("div", { class: "entry" },
			has_more && h("button", { class: "toggle", "aria-expanded": String(is_open), "aria-label": name, "data-path": path, onclick: toggle }, is_open? "▾" : "▸"),
			h("span", { class: "label" }, `${name}${note}${note===" after every render"? "" : ": "}`),
			note!==" after every render" && h("span", { class: "value" }, set && this.field(name, value, set) || preview(value)),
			...list.slice(0, 200).map(([x, inner])=>this.entry(isObject(x)? preview(x) : String(x), inner, `${path}/${String(x)}`)),
			list.length>200 && h("p", { class: "soft" }, `and ${list.length-200} more`));
	}

	field(name, value, set)
	{
		const change = value=>{ set(typeof(value)==="function"? ()=>value : value); };
		if(typeof(value)==="boolean") return h("input", { type: "checkbox", "aria-label": name, checked: value, onchange: event=>{ event.target.blur(); change(event.target.checked); } });
		if(typeof(value)!=="string" && typeof(value)!=="number") return;
		return h("input", { type: typeof(value)==="number"? "number" : "text", step: "any", "aria-label": name, value, oninput: ({ target })=>{
			if(typeof(value)==="string") change(target.value);
			else if(target.value!=="" && Number.isFinite(target.valueAsNumber)) change(target.valueAsNumber);
		}, onblur: ()=>this.drawSoon() });
	}
}


let inspector;

const isShortcut = ({ code, ctrlKey, shiftKey, altKey, metaKey })=>code==="KeyL" && ctrlKey && shiftKey && !altKey && !metaKey;

let given = {}; // the options of the one who has opened it, also if it is opened by the keys later

/**
 * Opens the panel. If it is already open, it only takes the options, if there are some.
 *
 * A development environment can also put its options in `globalThis.LILACT_INSPECTOR_OPTIONS` before the page is loaded. Then they are
 * used whenever the panel is opened, also by the keys, or by itself after the page is loaded again.
 *
 * @param {object} [options]
 * @param {(place: { fileName: string, lineNumber: number, columnNumber: number }, component: object) => void} [options.onOpenSource] - Adds
 * the buttons that open the code of a component, and where it is used. The lines and columns are counted from zero.
 * @param {Array<{ title: string, onClick: (component: object) => void }>} [options.actions] - More buttons for the chosen component.
 * @param {(component: object | undefined) => void} [options.onSelect] - Called when another component is chosen.
 * @param {() => void} [options.onClose] - Called when it is closed.
 * @param {HTMLElement} [options.container] - The panel fills this element, instead of standing at a side of the page.
 * @param {"bottom" | "right" | "left"} [options.side] - Where it stands at first.
 * @param {number} [options.size] - Its height or width at first.
 * @param {boolean} [options.elements] - Whether the HTML elements are shown too at first.
 * @returns {{ selected: object | undefined, select: (target: any) => void, pick: () => void, close: () => void }}
 */
export function openInspector(options)
{
	if(inspector && !options) return inspector.handle;
	const lilact = globalThis.Lilact, older = inspector;
	if(!lilact?.inspection) throw new Error("There is no Lilact in this page, or it is older than 1.6.");

	older?.close();
	given = { ...given, ...options };
	inspector = new Inspector(lilact, { ...globalThis.LILACT_INSPECTOR_OPTIONS, ...given }, older, options);
	return inspector.handle;
}

/** Closes the panel. The page goes on as if it had never been there. */
export function closeInspector()
{
	const older = inspector;
	inspector = undefined;
	older?.close();
	older?.options.onClose?.();
}

// Lilact finds it here, if it is already loaded
globalThis.LILACT_INSPECTOR = { toggle() { if(inspector) closeInspector(); else openInspector(); }, open: openInspector };
