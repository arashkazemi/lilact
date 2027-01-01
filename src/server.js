/*

	Lilact
	Copyright (C) 2024-2026 Arash Kazemi <contact.arash.kazemi@gmail.com>
	All rights reserved.
	BSD-2-Clause

	Redistribution and use in source and binary forms, with or without
	modification, are permitted provided that the following conditions are met:

	* Redistributions of source code must retain the above copyright
		notice, this list of conditions and the following disclaimer.
	* Redistributions in binary form must reproduce the above copyright
		notice, this list of conditions and the following disclaimer in the
		documentation and/or other materials provided with the distribution.

	THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS"
	AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE
	IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE
	ARE DISCLAIMED. IN NO EVENT SHALL <COPYRIGHT HOLDER> BE LIABLE FOR ANY
	DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES
	(INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES;
	LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND
	ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT
	(INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF
	THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.

*/

/**
 * `lilact/server` draws the components as HTML, where there is no page, like in Node. {@link hydrate.hydrateRoot} takes it over in the browser.
 * See *Rendering on a Server* in the README for a whole example.
 *
 * ```js
 * import { renderPage } from "lilact/server";
 *
 * const { html, head } = await renderPage(<App/>);
 * ```
 */

/*
	The core renders them as in a browser, but what it changes in the document is left out. The elements only collect their
	attributes, and the text is written from the cores. So no effect, event or ref is used, and nothing has to be cleaned up.
	See hydrate.jsx for how the page is taken over in the browser, and for the comments that are put in it.
*/

import * as Lilact from "lilact";

const { CORE, TEXT } = Lilact;
const { drawFrom, renderDetached, markPath, rules } = Lilact.foreign;

const EMPTY = new Set("area base br col embed hr img input link meta param source track wbr".split(" "));
const FIRST_BREAK = new Set(["pre", "textarea", "listing"]);
const FLAGS = "autofocus checked controls default disabled hidden loop multiple muted open playsInline readOnly required selected".split(" ");

const escapeText = text=>/[&<>]/.test(text)? text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;") : text;
const escapeValue = text=>/[&"<>]/.test(text)? escapeText(text).replace(/"/g, "&quot;") : text;

// A name can come from data too, and a browser refuses these
const isTag = name=>/^[a-z][\w:.-]*$/i.test(name);
const isAttribute = name=>/^[^\s"'<>/=]+$/.test(name);

// As React writes them, there is only the value that the style is given, without the check of the browser
class Style
{
	setProperty(name, value) { this[name] = value; }

	toString()
	{
		let text = "";
		for(const name in this) {
			const value = this[name];
			if(value==="" || typeof(value)==="boolean" || !Object.hasOwn(this, name)) continue;
			text += `${text && ";"}${styleName(name)}:${String(value).trim()}`;
		}
		return text;
	}
}

const style_names = new Map([["cssFloat", "float"]]);

function styleName(name)
{
	if(name.startsWith("--")) return name;
	let result = style_names.get(name);
	if(!result) style_names.set(name, result = name.replace(/[A-Z]/g, x=>`-${x.toLowerCase()}`).replace(/^ms-/, "-ms-"));
	return result;
}

// What the core needs from an element, to write its attributes
class Tag
{
	localName;
	attributes; // the names and the values, one after another
	flags;      // the attributes without a value
	style_value;
	text;
	html;

	constructor(name) { this.localName = name; }

	setAttribute(name, value)
	{
		if(!isAttribute(name)) throw new Error(`An attribute can't have the name ${JSON.stringify(name)}.`);
		const list = this.attributes ??= [], i = list.indexOf(name);
		if(i%2===0) list[i+1] = String(value);
		else list.push(name, String(value));
	}
	setAttributeNS(_, name, value) { this.setAttribute(name, value); }
	removeAttribute() {} // everything is only written once
	addEventListener() {}
	removeEventListener() {}

	get type() { return this.given_type ?? ""; }
	set type(value) { this.setAttribute("type", this.given_type = value); }

	get style() { return this.style_value ??= new Style; }
	set style(text) { this.style_value = text; }

	set innerHTML(html) { this.html = String(html); }

	get defaultChecked() { return this.checked; }
	set defaultChecked(value) { this.checked = value; }
	get defaultValue() { return this.text; }
	set defaultValue(value)
	{
		if(this.localName==="textarea") this.text = value;
		else this.setAttribute("value", value);
	}

	toString()
	{
		const { localName, attributes, flags, style_value } = this;
		let text = `<${localName}`;
		if(attributes) for(let i = 0; i<attributes.length; i += 2) text += ` ${attributes[i]}="${escapeValue(attributes[i+1])}"`;
		if(flags) for(const name of flags) text += ` ${name.toLowerCase()}=""`;
		if(style_value) {
			const style = String(style_value);
			if(style) text += ` style="${escapeValue(style)}"`;
		}
		return `${text}>`;
	}
}
Tag.prototype.value = "";
for(const name of FLAGS) Object.defineProperty(Tag.prototype, name, {
	get() { return Boolean(this.flags?.has(name)); },
	set(value) { if(value) (this.flags ??= new Set).add(name); else this.flags?.delete(name); },
});

const TEXT_NODE = {};
const MAX_ROUNDS = 50;

const suspenseOf = core=>{
	do core = core.parent; while(core && !(core.entity?.catchesPromises && !core.component.is_given_up));
	return core;
};

const nameOf = core=>{
	while(core && !core.component.displayName) core = core.parent;
	const name = core?.component.displayName;
	return typeof(name)==="function"? name() : name ?? "A component";
};

const LISTS = ["update_set", "update_cbs", "insertion_effects", "layout_effects", "passive_effects"];
const TIMERS = ["update_timeout", "effect_timeout"];

/** A page that is being drawn. It is also the source of its nodes, see drawFrom in core.jsx. */
class Page
{
	is_repeated = true;
	waiting = [];   // pairs of a core, and the promise that it waits for
	errors = [];    // what a Suspense has caught

	constructor(children, { identifierPrefix, onError = error=>console.error(error) } = {}, has_marks = true)
	{
		this.root = new Lilact.RootComponent({}, { children })[CORE];
		this.root.root_options = { identifierPrefix };
		this.onError = onError;
		this.has_marks = has_marks;
	}

	// What the core asks for
	takeElement({ entity })
	{
		if(!isTag(entity)) throw new Error(`An element can't have the name ${JSON.stringify(entity)}.`);
		return new Tag(entity);
	}
	takeText() { return TEXT_NODE; }
	hasText() { return true; }
	endElement() {}
	partOf() {}
	wait(core, promise) { this.waiting.push([core, promise]); return true; }

	// As in React, if something in a Suspense throws an error that nothing else has caught, its fallback is sent, and the browser tries it again
	giveUp(core, error)
	{
		if(!core.entity.catchesPromises || Lilact.isThenable(error) || core.component.is_given_up) return false;
		this.showFallback(core);
		this.errors.push(error);
		return true;
	}

	showFallback(core)
	{
		core.component.is_given_up = true;
		this.drawAgain(core);
	}

	drawAgain(core)
	{
		core.must_render = true;
		markPath(core.parent);
		this.is_changed = true;
	}

	/** Draws until nothing is changed anymore. The states that are set in the meantime belong to this page, and there are no effects. */
	draw()
	{
		const held = this.root.resume();
		const kept = [...LISTS, ...TIMERS].map(x=>Lilact.default[x]);
		for(const x of TIMERS) Lilact.default[x] = 0;
		for(const [core] of this.waiting.splice(0)) this.drawAgain(core);
		for(const [core] of held) markPath(core);

		const { is_text } = Lilact.foreign;
		Lilact.foreign.is_text = true;
		try {
			for(let i=0; ; i++) {
				if(i>MAX_ROUNDS) throw new Error("Too many renders. A component changes its state every time that it is rendered.");
				for(const x of LISTS) Lilact.default[x] = new Set;
				this.is_changed = false;

				drawFrom(this, ()=>renderDetached(this.root));
				for(const error of this.errors.splice(0)) this.onError(error);

				const { update_set } = Lilact.default;
				if(!update_set.size && !this.is_changed) break;
				for(const core of update_set) markPath(core);
			}
		}
		finally {
			Lilact.foreign.is_text = is_text;
			[...LISTS, ...TIMERS].forEach((x, i)=>{ Lilact.default[x] = kept[i]; });
		}
	}

	/** Shows the fallbacks of what is still waiting. */
	stopWaiting(reason)
	{
		while(this.waiting.length) {
			for(const [core] of this.waiting.splice(0)) {
				const suspense = suspenseOf(core);
				if(!suspense) throw new Error(`${nameOf(core)} waits for something, and ${reason}`);
				this.showFallback(suspense);
			}
			this.draw();
		}
	}

	/** Draws everything, also what has to be loaded. */
	async finish(signal)
	{
		const stopped = signal && new Promise(resolve=>{ if(signal.aborted) resolve(); else signal.addEventListener("abort", resolve, { once: true }); });

		try {
			this.draw();
			while(this.waiting.length && !signal?.aborted) {
				this.root.pause(); // what sets a state now is drawn in the next round
				await Promise.race([Promise.allSettled(this.waiting.map(x=>x[1])), ...stopped? [stopped] : []]);
				this.draw();
			}
			this.stopWaiting("there is no Suspense above it that could show something else when the signal is aborted.");
			return this.write();
		}
		finally {
			this.close();
		}
	}

	close()
	{
		this.root.resume();
		if(!this.root.is_unmounted) end(this.root);
	}

	// The text

	/** Returns what belongs to the head of the page, and the rest. */
	write()
	{
		this.out = this.head = "";
		this.writeCores(this.root.outlet);
		this.root.is_unmounted = true;

		const { out, head_end } = this, head = this.head+stylesOf(out+this.head);
		if(!out.startsWith("<html")) return { html: out, head };

		const i = head_end ?? out.indexOf(">")+1; // there may be no head in it
		return { html: `<!DOCTYPE html>${out.slice(0, i)}${head_end===undefined? `<head>${head}</head>` : head}${out.slice(i)}`, head: "" };
	}

	// What is around the current element. They are changed and set back while it is written.
	is_after_text = false;
	is_hidden = false;
	is_in_head = false;
	raw;        // the name of the script or the style that it is in
	select;     // the Choice of the select that it is in

	writeCores(cores)
	{
		if(cores) for(const core of cores) {
			if(core[TEXT]!==undefined) this.writeText(String(core[TEXT]));
			else if(core.portal) end(core); // its place is only in the browser
			else if(core.element) this.writeElement(core);
			else {
				core.is_unmounted = true; // it can't be drawn anymore
				if(core.entity.catchesPromises && this.has_marks) {
					this.writeMark(core.component.is_given_up? "$!" : "$");
					this.writeCores(core.outlet);
					this.writeMark("/$");
				}
				else {
					const { is_hidden } = this;
					if(core.is_hidden_outlet) this.is_hidden = true;
					this.writeCores(core.outlet);
					this.is_hidden = is_hidden;
				}
			}
		}
	}

	writeMark(mark)
	{
		this.out += `<!--${mark}-->`;
		this.is_after_text = false;
	}

	writeText(text)
	{
		if(text==="" || this.is_hidden) return;
		if(this.raw) return void(this.out += escapeRaw(text, this.raw));
		if(this.is_after_text && this.has_marks) this.writeMark(" ");
		this.out += escapeText(text);
		this.is_after_text = true;
	}

	writeElement(core)
	{
		const { entity } = core;
		core.is_unmounted = true;

		if(core.is_hoisted && !this.is_in_head) {
			const { out, is_after_text } = this;
			this.out = "";
			this.writeTag(core);
			this.head += this.out;
			this.out = out;
			this.is_after_text = is_after_text;
		}
		else if(entity==="head") {
			this.is_in_head = true;
			this.writeTag(core);
			this.is_in_head = false;
			this.head_end = this.out.length-"</head>".length;
		}
		else this.writeTag(core);
	}

	writeTag(core)
	{
		const { entity, element, props } = core, { is_hidden, select } = this;
		core.updateElementProps(props);
		if(props.autoFocus) element.autofocus = true;
		if(is_hidden) element.style = `${element.style_value? `${element.style_value};` : ""}display:none!important`;
		if(entity==="option") select?.write(core);

		this.out += element;
		this.is_after_text = false;
		if(EMPTY.has(entity)) return;

		this.is_hidden = false;
		if(entity==="select") this.select = new Choice(props);
		else if(entity==="script" || entity==="style") this.raw = entity;

		const begin = this.out.length, text = element.text ?? core.text;
		if(element.html!==undefined) this.out += element.html;
		else if(text!==undefined) this.writeText(text);
		else this.writeCores(core.outlet);

		// the browser leaves out the first line break in these
		if(FIRST_BREAK.has(entity) && this.out[begin]==="\n") this.out = `${this.out.slice(0, begin)}\n${this.out.slice(begin)}`;

		this.out += `</${entity}>`;
		this.is_after_text = false;
		this.is_hidden = is_hidden;
		this.select = select;
		this.raw = undefined;
	}
}

function end(core)
{
	core.is_unmounted = true;
	core.outlet?.forEach(end);
}

// The options of a select that are chosen by its value
class Choice
{
	constructor({ value, defaultValue, multiple })
	{
		const given = value ?? defaultValue;
		this.values = given===undefined || given===null? undefined : new Set([given].flat().map(String));
		this.is_multiple = Boolean(multiple);
	}

	write({ element, props, text })
	{
		if(!this.values) return;
		element.selected = (this.is_multiple || !this.is_found) && this.values.has(String(props.value ?? text ?? ""));
		this.is_found ||= element.selected;
	}
}

// A text in a script or a style ends at the first thing that looks like its end
const escapeRaw = (text, name)=>text.replace(/(<\/?)(s)(cript|tyle)/gi, (_, begin, s, rest)=>name==="script"? `${begin}\\u00${s==="s"? "73" : "53"}${rest}` : `${begin}\\${s==="s"? "73" : "53"} ${rest}`);

// The styles that css`...` has made for the classes that are in the text. The browser doesn't make them again.
const known_rules = [];

function stylesOf(html)
{
	if(!rules.length) return "";
	for(let i = known_rules.length; i<rules.length; i++) {
		const [, animation] = /^@(?:-webkit-)?keyframes ([\w-]+)/.exec(rules[i]) ?? [];
		known_rules.push({ rule: rules[i], animation, names: animation? [] : [...new Set(Array.from(rules[i].matchAll(/\.css-([\w-]+)/g), x=>x[1]))] });
	}

	const used = new Set(Array.from(html.matchAll(/\bcss-([\w-]+)/g), x=>x[1]));
	const global = known_rules.filter(x=>!x.animation && !x.names.length);
	const own = known_rules.filter(x=>x.names.some(name=>used.has(name)));
	const text = [...global, ...own].map(x=>x.rule).join("");
	const animations = known_rules.filter(x=>x.animation && text.includes(x.animation));
	const names = [...new Set(own.flatMap(x=>x.names).filter(x=>used.has(x)))];

	const write = (name, list)=>list.length? `<style data-emotion="${name}">${escapeRaw(list.map(x=>x.rule).join(""), "style")}</style>` : "";
	return write("css-global", global)+write(`css ${names.join(" ")}`, [...animations, ...own]);
}

function drawNow(children, options, has_marks)
{
	const page = new Page(children, options, has_marks);
	try {
		page.draw();
		page.stopWaiting("renderToString can't wait. Put a Suspense above it, or use renderPage.");
		const { html, head } = page.write();
		return head+html;
	}
	finally {
		page.close();
	}
}

/**
 * Draws an element as HTML, for {@link hydrate.hydrateRoot} in the browser. What isn't ready yet is replaced by the fallback of the
 * `Suspense` above it, and is drawn in the browser. The styles of `css` and the elements of the head, like `<title>`, are at the beginning.
 *
 * @param {Object} element - What is drawn.
 * @param {object} [options]
 * @param {string} [options.identifierPrefix] - What the ids of `useId` begin with. It should be the same in `hydrateRoot`. It is only needed if there
 * are several roots in a page.
 * @param {Function} [options.onError] - Is given the errors that a `Suspense` has caught. Without it, they are written in the console.
 * @returns {string} The HTML.
 */
export function renderToString(element, options)
{
	return drawNow(element, options, true);
}

/**
 * The same as {@link renderToString}, without the comments that `hydrateRoot` needs. It is for the pages that don't need Lilact in the
 * browser, and for emails.
 *
 * @param {Object} element - What is drawn.
 * @param {object} [options] - The ones of {@link renderToString}.
 * @returns {string} The HTML.
 */
export function renderToStaticMarkup(element, options)
{
	return drawNow(element, options, false);
}

/**
 * Draws an element as HTML when everything in it is ready: the promises that are given to `use`, and the components of `lazy`.
 *
 * @param {Object} element - What is drawn.
 * @param {object} [options] - The ones of {@link renderToString}, and:
 * @param {AbortSignal} [options.signal] - When it is aborted, the fallbacks are sent for what isn't ready, and the browser draws it.
 * @returns {Promise<Object>} `{ html, head }`. `head` has the styles of `css`, and the title and the other elements for the head of the page. If
 * the element draws the whole document, all of it is in `html`.
 *
 * @example
 * const { html, head } = await renderPage(<App/>, { signal: AbortSignal.timeout(3000) });
 */
export async function renderPage(element, { signal, ...options } = {})
{
	return new Page(element, options).finish(signal);
}

export default { renderToString, renderToStaticMarkup, renderPage };
