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
 * Taking over a page that `lilact/server` has drawn. See *Rendering on a Server* in the README for a whole example.
 */

import { Lilact } from "./lilact.jsx";
import { CORE, COMPONENT } from "./symbols.jsx";
import { createRoot } from "./components.jsx";
import { describeError, drawFrom, reactStack, savePass, onRollBack, writeNode } from "./core.jsx";

/*
	Taking over a page that lilact/server has drawn. The components are rendered as usual, but they take the nodes that are in the
	page instead of making new ones. What is different is corrected.

	A part is what is taken over at once: the root, and what is in a Suspense, that the server puts between two comments. If
	something in a Suspense isn't ready, its nodes stay as they are, and it is tried again later. The comments are:

		<!--$-->...<!--/$-->     the content of a Suspense
		<!--$!-->...<!--/$-->    its fallback, as the server had no content
		<!-- -->                 between two texts, that would be one text otherwise
*/

const isComment = node=>node?.nodeType===8;
const isBorder = node=>isComment(node) && /^(?:\$!?|\/\$)$/.test(node.data);
const isSpace = node=>node.nodeType===3 && !node.data.trim();

// Others also put something in these, like the browser extensions, and the styles of emotion. So what is not known stays there.
const isShared = ({ nodeType, localName })=>nodeType===9 || ["html", "head", "body"].includes(localName);

const removeNode = (core, node)=>{ if(!node[COMPONENT]) node.remove(); };
const unify = text=>text.replace(/\r\n?/g, "\n"); // as the browser does when it reads a page

class Part
{
	constructor(element, core, begin, end, outer)
	{
		this.element = element;
		this.core = core;
		this.begin = begin; // the comments around it, if it isn't a root
		this.end = end;
		this.outer = outer;
		this.is_kept = this.is_repeated = begin?.data!=="$!"; // otherwise, everything in it is new
	}

	// Draws what is in the core with the nodes of this part, or leaves them as they are if something isn't ready
	draw(core, outlet)
	{
		const { element, begin } = this;
		const forget = savePass();
		const first = begin? begin.nextSibling : element.firstChild;
		const attempt = ()=>{
			this.next = new Map; // the next node in each element, that nothing has taken yet
			this.claimed = [];
			this.promises = new Set;
			if(this.is_kept) this.next.set(element, first);
			return drawFrom(this, ()=>core.renderOutlet(outlet));
		};

		core.server_part = undefined;
		let result, is_done = false;
		try {
			result = attempt();
			if(this.is_failed) { // what an error has left behind can't be matched with the page
				this.giveBack(forget);
				this.is_kept = false;
				result = attempt();
			}
			is_done = !this.promises.size;
		}
		finally {
			if(!is_done) {
				this.giveBack();
				core.server_part = this;
			}
		}

		if(!is_done) {
			forget();
			this.is_dropped = false;
			if(!core.outlet) onRollBack(()=>{ this.is_dropped = true; });
			Promise.allSettled(this.promises).then(()=>{ if(!this.is_dropped && core.server_part===this) core.component.forceUpdate(); });
			return core.outlet ?? [];
		}

		onRollBack(()=>{
			this.giveBack();
			core.server_part = this;
		});
		this.endNodes(core, element, this.is_kept? this.next.get(element) : first);
		return result;
	}

	giveBack(forget)
	{
		for(const x of this.claimed) x[COMPONENT] = undefined;
		forget?.();
		this.is_failed = false;
	}

	// The root waits for what has no Suspense above it
	wait(core, promise) { return Boolean(this.begin) && Boolean(this.promises.add(promise)); }

	takeElement(core, { dangerouslySetInnerHTML })
	{
		const { entity, container: { element } } = core;
		if(core.is_hoisted) return this.takeHoisted(core);
		if(!this.next.has(element)) return; // it is in something new, or in a portal

		const first = this.next.get(element);
		let node = first;
		while(node && !isBorder(node) && node.localName!==entity && node.localName?.toLowerCase()!==entity.toLowerCase()) node = node.nextSibling;
		if(!node || isBorder(node)) return void this.tell(core, `<${entity}> in <${element.localName}> isn't in the page of the server`);

		for(let x = first; x!==node; x = x.nextSibling) this.drop(core, element, x);
		this.next.set(element, node.nextSibling);
		if(!dangerouslySetInnerHTML && entity!=="textarea" && entity!=="noscript") this.next.set(node, node.firstChild);
		core.placed_in = element;
		return this.claim(core, node);
	}

	claim(core, node)
	{
		core.is_claimed = true;
		this.claimed.push(node);
		return node;
	}

	// What is in the head of the page, or at the beginning of what the server has drawn
	takeHoisted(core)
	{
		const { entity, props } = core;
		const names = { title: [], meta: ["name", "property", "httpEquiv", "charSet"], link: ["rel", "href"] }[entity];
		const node = [...document.querySelectorAll(entity)].find(x=>!x[COMPONENT] && x.namespaceURI===document.documentElement.namespaceURI &&
			names.every(a=>(x.getAttribute(a==="httpEquiv"? "http-equiv" : a) ?? undefined)===(props[a]===undefined? undefined : String(props[a]))));
		if(!node) return;
		this.next.set(node, node.firstChild);
		return this.claim(core, node);
	}

	takeText(core, element, text)
	{
		if(text==="" || !this.next.has(element)) return;
		text = String(text);

		let node = this.next.get(element);
		while(isComment(node) && !isBorder(node)) node = node.nextSibling;
		if(node?.nodeType!==3) return void this.tell(core.parent, `the text "${text}" in <${element.localName}> isn't in the page of the server`);

		this.next.set(element, node.nextSibling);
		core.placed_in = element;
		if(node.data!==text && node.data!==unify(text)) {
			this.tell(core.parent, `the text "${text}" in <${element.localName}> is "${node.data}" in the page of the server`);
			core.parent.change(()=>writeNode(core, text));
		}
		return node;
	}

	// Whether a text is the only thing in an element
	hasText(core, text)
	{
		const { element } = core;
		if(!this.next.has(element)) return false;

		const node = element.firstChild;
		const is_same = text===""? !node : node?.nodeType===3 && !node.nextSibling &&
			(node.data===text || node.data===unify(text) || /<\/?s(?:cript|tyle)/i.test(text)); // the server writes these in another way in a style or a script
		if(!is_same) this.tell(core, `the text "${text}" in <${element.localName}> is "${element.textContent}" in the page of the server`);
		this.next.set(element, null);
		return is_same;
	}

	partOf(core)
	{
		const { element } = core.container;
		let begin = this.next.get(element);
		while(begin && !isBorder(begin) && (isComment(begin) || isSpace(begin))) begin = begin.nextSibling;
		if(!isBorder(begin) || begin.data==="/$") return;

		let end = begin, depth = 0;
		do {
			if(isBorder(end)) depth += end.data==="/$"? -1 : 1;
			if(depth) end = end.nextSibling;
		} while(end && depth);
		if(!end) return;

		this.next.set(element, end.nextSibling);
		return new Part(element, core, begin, end, this);
	}

	endElement(core)
	{
		const { element } = core;
		if(element && this.next.has(element)) this.endNodes(core, element, this.next.get(element));
	}

	// Removes what nothing has taken
	endNodes(core, element, node)
	{
		for(; node && node!==this.end; node = node.nextSibling) this.drop(core, element, node);
	}

	drop(core, element, node)
	{
		if(isShared(element) || node.dataset?.emotion) return; // the styles are of no component
		if(this.is_kept && !isComment(node) && !isSpace(node) && !node[COMPONENT] && !["title", "meta", "link", "style"].includes(node.localName)) {
			this.tell(core, `${node.localName? `<${node.localName}>` : `the text "${node.data}"`} in <${element.localName}> is only in the page of the server`);
		}
		core.change(removeNode, node);
	}

	// It is removed before it is taken over
	remove()
	{
		const { begin, end } = this;
		if(!begin) return;
		while(begin.nextSibling && begin.nextSibling!==end) begin.nextSibling.remove();
		begin.remove();
		end.remove();
	}

	// Only the first difference is told, as the others usually come from it
	tell(core, text)
	{
		if(this.is_failed) return; // it is drawn anew

		let root = this;
		while(root.outer) root = root.outer;
		if(root.is_told) return;
		root.is_told = true;

		const onRecoverableError = root.core.root_options?.onRecoverableError;
		if(!onRecoverableError && !Lilact.debug) return;
		const error = describeError(core, new Error(`The server and the browser have drawn different pages: ${text}. It is corrected.`));
		if(onRecoverableError) onRecoverableError(error, { componentStack: reactStack(error) });
		else console.warn(`${error.message}\n${error.componentStackLog}`);
	}
}

/**
 * Takes over what `renderToString` or `renderPage` of `lilact/server` has drawn. The elements that are in the page stay, and get
 * their events, refs and effects. After that, it is a usual root.
 *
 * The element should draw the same here as on the server, so what is only known in the browser should be read in an effect. What is
 * different is corrected, and with `Lilact.debug` the first difference is told in the console. What the user has typed in the
 * meantime stays. What is in a `Suspense` is taken over when everything in it is ready, and is shown as it is until then.
 *
 * @param {HTMLElement|Document|string} element - The element that has the HTML of the server, or its selector. It is the `document` if `<html>` is drawn too.
 * @param {Object} children - The same element that the server has drawn.
 * @param {object} [options] - The ones of {@link createRoot}, and:
 * @param {string} [options.identifierPrefix] - What the ids of `useId` begin with. It should be the same on the server. It is only needed if there
 * are several roots in a page.
 * @param {Function} [options.onRecoverableError] - Called with `(error, { componentStack })` for the first difference, instead of the message in the console.
 * @returns {Object} The root, as in {@link createRoot}.
 *
 * @example
 * hydrateRoot("#app", <App/>);
 */
export function hydrateRoot(element, children, options)
{
	const root = createRoot(element, options);
	const core = root.render(children)[CORE];
	core.is_claimed = true;
	core.server_part = new Part(core.element, core);
	return root;
}
