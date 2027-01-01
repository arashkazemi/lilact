/*
	The search. It works in the page, without a server: on the names, the headings and the texts. It is also copied into the site, see site.js.
*/


const partsOf = name => name.match(/[A-Z]+(?![a-z])|[A-Z]?[a-z]+|\d+|[^\sA-Za-z\d._-]+/g) ?? [name];

// The number of the mistakes between two words, or a larger number than `most`
function distance(a, b, most) {
	if (Math.abs(a.length - b.length) > most) return most + 1;
	let before = [], row = Array.from({ length: b.length + 1 }, (_, i) => i);
	for (let i = 1; i <= a.length; i++) {
		const next = [i];
		for (let j = 1; j <= b.length; j++) {
			next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
			if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) next[j] = Math.min(next[j], before[j - 2] + 1);
		}
		if (Math.min(...next) > most) return most + 1;
		[before, row] = [row, next];
	}
	return row[b.length];
}

// How well a word is found in a name, from 0 to 100
function scoreOf(word, name, parts) {
	const text = name.toLowerCase();
	const own = text.slice(text.lastIndexOf(".") + 1);
	if (text === word || own === word) return 100;
	if (own.startsWith(word) || text.startsWith(word)) return 88 - Math.min(12, own.length - word.length);
	if (parts.some(x => x === word)) return 74;
	if (parts.some(x => x.startsWith(word))) return 68;
	const at = text.indexOf(word);
	if (at > 0) return 56 - Math.min(10, at);
	if (word.length > 1 && word.length <= parts.length + 2) { // the first letters: uef is useEffect
		const letters = parts.map(x => x[0]).join("");
		if (letters.startsWith(word)) return 52;
		let i = 0;
		for (const x of parts) { let j = 0; while (i < word.length && x[j] === word[i]) { i++; j++; } if (!j) break; }
		if (i === word.length) return 50;
	}
	const most = word.length < 4 ? 0 : word.length < 8 ? 1 : 2;
	if (most) {
		if (distance(word, own, most) <= most) return 46;
		if (own.length > word.length && distance(word, own.slice(0, word.length), most) <= most) return 42;
		if (parts.some(x => x.length > 2 && distance(word, x, 1) <= 1)) return 36;
		if (parts.some(x => x.length > 3 && word.startsWith(x))) return 28;
	}
	return 0;
}

const WEIGHTS = { component: 6, hook: 6, function: 5, class: 6, type: 4, constant: 3, module: 5, page: 6, section: 2, method: 1, property: 0 };

/**
 * Finds the items for what is typed, the best ones first.
 *
 * @param {Array} items - From {@link searchItems}.
 * @param {string} query
 * @param {string} [kind] - Only of this kind. "guide" is for the pages and their sections.
 */
function search(items, query, kind = "", limit = 40) {
	const words = query.toLowerCase().trim().split(/[\s/]+/).filter(Boolean);
	const isWanted = x => !kind || (kind === "guide" ? x.k === "page" || x.k === "section" : kind === "type" ? x.k === "type" || x.k === "class" : kind === "function" ? x.k === "function" || x.k === "hook" || x.k === "method" : x.k === kind);
	if (!words.length) return [];

	const found = [];
	for (const item of items) {
		if (!isWanted(item)) continue;
		item.parts ??= partsOf(item.n).map(x => x.toLowerCase());
		item.text ??= `${item.s ?? ""} ${item.t ?? ""}`.toLowerCase();

		let total = 0, in_text = 0;
		for (const word of words) {
			let score = scoreOf(word, item.n, item.parts);
			if (score < 40) {
				const at = item.text.search(new RegExp(`(?<![\\p{L}\\p{N}])${word.replace(/[\\^$.*+?()[\]{}|]/g, "\\$&")}`, "u"));
				if (at >= 0) { score = Math.max(score, item.s && at < item.s.length ? 34 : 24); in_text++; }
				else if (item.p?.toLowerCase().startsWith(word)) score = Math.max(score, 30);
			}
			if (!score) { total = 0; break; }
			total += score;
		}
		if (total) found.push({ item, score: total / words.length + (WEIGHTS[item.k] ?? 0) - (in_text ? 4 : 0) - (item.o ? 12 : 0) });
	}
	return found.sort((a, b) => b.score - a.score || a.item.n.length - b.item.n.length).slice(0, limit).map(x => x.item);
}

/* What moves in the pages: the search, the colors, the index at the side. It works without a server, also from a disk. */
{
	const root = new URL(document.documentElement.dataset.root || "./", location.href).href; // the editor can go to another page without loading it
	const $ = (selector, from = document) => from.querySelector(selector);
	const $$ = (selector, from = document) => [...from.querySelectorAll(selector)];
	const isNarrow = () => matchMedia("(max-width: 960px)").matches;

	// The colors: as in the system, until another choice is made
	$("[data-theme-switch]")?.addEventListener("click", () => {
		const { dataset } = document.documentElement;
		const is_dark = dataset.theme ? dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
		dataset.theme = is_dark ? "light" : "dark";
		try { localStorage.setItem("lilact-doc-theme", dataset.theme); } catch {}
	});

	// The index at the side
	const sidebar = $("#sidebar"), menu = $("[data-menu]");
	const setMenu = is_open => {
		if (is_open) document.body.classList.add("menu-used");
		document.body.classList.toggle("menu-open", is_open);
		menu?.setAttribute("aria-expanded", is_open);
	};
	menu?.addEventListener("click", () => setMenu(!document.body.classList.contains("menu-open")));
	addEventListener("click", event => {
		if (document.body.classList.contains("menu-open") && !event.target.closest("#sidebar, [data-menu]")) setMenu(false);
		if (event.target.closest("#sidebar a")) setMenu(false);
	});
	const current = sidebar && $("[aria-current]", sidebar);
	if (current && current.offsetTop > sidebar.clientHeight * 0.7) sidebar.scrollTop = current.offsetTop - sidebar.clientHeight / 3;

	// What is being read, in both of the indexes
	let contents, links, targets, marked;
	const follow = () => {
		contents = $(".contents");
		links = new Map;
		marked = undefined;
		for (const x of $$(".contents a, #sidebar .entry-link")) {
			const url = new URL(x.href);
			if (url.pathname !== location.pathname) continue;
			const id = decodeURIComponent(url.hash.slice(1));
			links.set(id, [...links.get(id) ?? [], x]);
		}
		targets = [...links.keys()].map(x => document.getElementById(x)).filter(Boolean).sort((a, b) => a.compareDocumentPosition(b) & 4 ? -1 : 1);
		mark();
	};
	const mark = () => {
		const line = innerHeight * 0.3;
		let now = targets[0];
		for (const x of targets) if (x.getBoundingClientRect().top < line) now = x;
		if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4 && targets.length) now = targets.findLast(x => x.getBoundingClientRect().top < innerHeight) ?? now;
		if (now === marked) return;
		for (const x of links.get(marked?.id) ?? []) x.classList.remove("reading");
		marked = now;
		for (const x of links.get(now?.id) ?? []) {
			x.classList.add("reading");
			if (contents?.contains(x) && contents.scrollHeight > contents.clientHeight) contents.scrollTop = x.offsetTop - contents.clientHeight / 2;
		}
	};
	let is_waiting = false;
	addEventListener("scroll", () => { if (!is_waiting) { is_waiting = true; requestAnimationFrame(() => { is_waiting = false; mark(); }); } }, { passive: true });
	follow();
	globalThis.lilactDoc = { follow }; // for the editor, that changes the page

	// Copying a code
	addEventListener("click", async event => {
		const button = event.target.closest("[data-copy]");
		if (!button) return;
		const code = $("code", button.closest(".code"));
		try { await navigator.clipboard.writeText(code.textContent); } catch { return getSelection().selectAllChildren(code); } // it isn't allowed, like in a frame. Then it can be copied by the keys.
		button.classList.add("done");
		button.setAttribute("aria-label", "Copied");
		setTimeout(() => { button.classList.remove("done"); button.setAttribute("aria-label", "Copy the code"); }, 1400);
	});

	// The buttons of the index
	for (const button of $$(".filters [data-kind]")) button.addEventListener("click", () => {
		const is_on = button.getAttribute("aria-pressed") !== "true";
		for (const x of $$(".filters [data-kind]")) x.setAttribute("aria-pressed", x === button && is_on);
		for (const x of $$(".index li")) x.hidden = is_on && x.dataset.kind !== button.dataset.kind;
		for (const x of $$(".index section")) x.hidden = !$("li:not([hidden])", x);
	});

	// The search
	const search_button = $("[data-search]");
	if (search_button) {
		if (/Mac|iPhone|iPad/.test(navigator.platform)) for (const x of $$("kbd", search_button)) x.textContent = "⌘ K";

		let dialog, input, list, status, kind = "", chosen = 0, results = [], loading;
		const load = () => loading ??= new Promise(resolve => {
			const script = document.createElement("script");
			script.src = `${root}assets/search-items.js`;
			script.onload = script.onerror = resolve;
			document.head.append(script);
		});
		for (const x of ["pointerenter", "focus"]) search_button.addEventListener(x, load, { once: true });

		const FILTERS = [["", "All"], ["guide", "Guide"], ["component", "Components"], ["function", "Functions"], ["type", "Types"]];
		const make = () => {
			dialog = document.createElement("dialog");
			dialog.className = "search";
			dialog.setAttribute("aria-label", "Search");
			dialog.innerHTML = `<form method="dialog"><svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5.500 5.500"/></svg>
				<input type="search" placeholder="Search" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="go" role="combobox" aria-expanded="true" aria-controls="search-results" aria-label="Search"><button class="close" value="close">Close</button></form>
				<div class="results" id="search-results" role="listbox" aria-label="Results"></div><p class="status" role="status"></p>
				<div class="filters" role="group" aria-label="Show only">${FILTERS.map(([x, name]) => `<button type="button" data-filter="${x}" aria-pressed="${x === ""}">${name}</button>`).join("")}</div>`;
			document.body.append(dialog);
			[input, list, status] = ["input", ".results", ".status"].map(x => $(x, dialog));

			input.addEventListener("input", () => { chosen = 0; show(); });
			dialog.addEventListener("keydown", event => {
				if (event.key === "ArrowDown" || event.key === "ArrowUp") {
					event.preventDefault();
					choose((chosen + (event.key === "ArrowDown" ? 1 : -1) + results.length) % (results.length || 1));
				}
				if (event.key === "Enter" && results.length && !event.target.closest("[data-filter], .close")) {
					event.preventDefault();
					$$("a", list)[chosen]?.click();
				}
			});
			dialog.addEventListener("click", event => {
				const filter = event.target.closest("[data-filter]");
				if (filter) {
					kind = filter.dataset.filter;
					for (const x of $$("[data-filter]", dialog)) x.setAttribute("aria-pressed", x === filter);
					chosen = 0;
					show();
					if (!isNarrow()) input.focus();
				}
				if (event.target === dialog) dialog.close();
				if (event.target.closest(".results a")) { is_leaving = true; dialog.close(); }
			});
			dialog.addEventListener("close", () => {
				document.documentElement.classList.remove("searching");
				if (history.state?.is_searching && !is_leaving) history.back(); // the entry that is made for the back button
				is_leaving = false;
			});
			// on a phone, the keyboard takes a part of the page
			const fit = () => dialog.style.setProperty("--height", `${visualViewport.height}px`);
			globalThis.visualViewport?.addEventListener("resize", fit);
			if (globalThis.visualViewport) fit();
		};

		let is_leaving = false;
		const open = async () => {
			if (!dialog) make();
			if (dialog.open) return;
			dialog.showModal();
			document.documentElement.classList.add("searching");
			input.select();
			if (isNarrow()) history.pushState({ is_searching: true }, "");
			await load();
			show();
		};
		addEventListener("popstate", () => { if (dialog?.open) { is_leaving = true; dialog.close(); } });
		search_button.addEventListener("click", open);
		addEventListener("keydown", event => {
			const is_typing = event.target.closest?.("input, textarea, select, [contenteditable]");
			if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey) || event.key === "/" && !is_typing) { event.preventDefault(); open(); }
		});

		const choose = index => {
			chosen = index;
			$$("a", list).forEach((x, i) => { x.setAttribute("aria-selected", i === index); if (i === index) { x.scrollIntoView({ block: "nearest" }); input.setAttribute("aria-activedescendant", x.id); } });
		};

		const escape = text => text.replace(/[&<>"]/g, x => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" })[x]);
		const highlight = (text, words) => {
			const pattern = words.filter(x => x.length > 1).map(x => escape(x).replace(/[\\^$.*+?()[\]{}|]/g, "\\$&")).join("|");
			return pattern ? escape(text).replace(new RegExp(`(?<![&\\w])(?:${pattern})|(?:${pattern})(?![^&]*;)`, "giu"), "<mark>$&</mark>") : escape(text);
		};
		// The part of the text that has the words
		const partOf = (item, words) => {
			if (item.s && (!item.t || words.some(x => item.s.toLowerCase().includes(x)) || !words.some(x => item.t.toLowerCase().includes(x)))) return item.s.replace(/[`*]/g, "").slice(0, 160);
			const text = item.t ?? "";
			const at = Math.max(0, ...words.map(x => text.toLowerCase().indexOf(x)));
			const begin = at > 60 ? text.lastIndexOf(" ", at - 40) + 1 : 0;
			return `${begin ? "… " : ""}${text.slice(begin, begin + 160)}`;
		};
		const flower = x => `<svg class="flower" aria-hidden="true"><use href="#${x}-flower"/></svg>`;

		const show = () => {
			const query = input.value;
			const words = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
			const items = window.lilactDocItems ?? [];
			results = search(items, query, kind);
			if (!words.length) results = items.filter(x => (kind === "" ? x.k === "page" || x.k === "module" : kind === "guide" ? x.k === "page" : x.k === kind || kind === "type" && x.k === "class" || kind === "function" && x.k === "hook")).slice(0, 60);
			list.innerHTML = results.map((x, i) => `<a role="option" id="result-${i}" tabindex="-1" href="${root}${escape(x.h)}">${flower(x.k)}<span class="name">${highlight(x.n, words)}</span><small>${escape(x.p ?? (x.k === "page" ? "" : x.k))}</small><span class="summary">${highlight(partOf(x, words), words)}</span></a>`).join("");
			status.textContent = !items.length ? "The search can't be loaded." : results.length ? "" : `Nothing is found for “${query.trim()}”${kind ? ". Try it in “All”." : "."}`;
			list.scrollTop = 0;
			choose(Math.min(chosen, Math.max(0, results.length - 1)));
		};
	}

	// Browsers don't run modules from a disk
	if (location.protocol === "file:") for (const x of document.querySelectorAll("[data-live]")) x.insertAdjacentHTML("beforeend", "<p class=\"problem hint\">This example runs when the page comes from a server, like the one of <code>npx lilact-doc --watch</code>.</p>");

	// The editor, if it is turned on. It is only loaded when it is used, or if something that was written waits here.
	const { edit, token } = document.documentElement.dataset;
	if (edit && edit !== "preview" && location.protocol !== "file:") {
		const takeToken = () => { // for saving, from the address that the command line shows
			const [, key] = location.hash.match(/^#token=(\w+)$/) ?? [];
			if (!key || edit !== "server") return;
			try { localStorage.setItem(`lilact-doc-token:${root}`, key); } catch { return; } // then the page asks for it
			history.replaceState(null, "", location.pathname + location.search);
			return true;
		};
		takeToken();
		addEventListener("hashchange", () => { if (takeToken()) location.reload(); });
		const start = is_asked => import("./editor.js").then(x => x.startEditing({ kind: edit, token, is_asked }));
		const has_drafts = (() => { try { return localStorage.getItem(`lilact-doc-edits:${root}`); } catch {} })();
		if (edit === "server" || has_drafts) start(false).catch(error => { console.error(error); }); // the page can be left while it loads
		else {
			const button = document.createElement("button");
			Object.assign(button, { type: "button", className: "round pen", innerHTML: "<svg class=\"icon\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M4 20l1-4L16.5 4.5l3 3L8 19zM14 7l3 3\"/></svg>" });
			button.setAttribute("aria-label", "Edit");
			$(".tools")?.prepend(button);
			button.addEventListener("click", async () => { button.disabled = true; try { await start(true); button.remove(); } catch (error) { console.error(error); button.disabled = false; } });
		}
	}

	// Reading without a connection
	if ("serviceWorker" in navigator && $("link[rel=manifest]") && (location.protocol === "https:" || /^(localhost|127\.0\.0\.1)$/.test(location.hostname)) ) {
		addEventListener("load", () => navigator.serviceWorker.register(`${root}sw.js`).catch(() => {}));
	}
}
