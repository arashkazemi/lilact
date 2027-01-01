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

import { isClass } from './lilact.jsx';

import { MEMOIZED } from "./symbols.jsx"
import { renderCores, throwAll } from "./core.jsx"


function getComponentEntity(entity) {
	return entity?.[MEMOIZED] ? entity.component : entity;
}

// All the versions of the code of a component share a token. If it is replaced by a hot reload, its newest version is also in it.
const hotEntityTokens = new WeakMap();

export function getHotEntityToken(entity) {
	entity = getComponentEntity(entity);
	if (typeof entity !== "function") return entity;

	let token = hotEntityTokens.get(entity);
	if (!token) hotEntityTokens.set(entity, token = { latest: undefined });
	return token;
}

/** The newest version of a component. */
export function resolveHotEntity(entity) {
	if (typeof entity === "string") return entity;

	entity = getComponentEntity(entity);
	return typeof entity === "function" ? hotEntityTokens.get(entity)?.latest ?? entity : entity;
}

/** The roots that are in use. The components that should be replaced are looked for in them. */
export const mounted_roots = new Set();

// The cores of each of the entities, that are in the page now
function findInstances(entities) {
	const instances = new Map([...entities].map(entity => [entity, []]));

	const visit = cores => {
		for (const core of cores) {
			instances.get(getComponentEntity(core.entity))?.push(core);
			if (core.outlet) visit(core.outlet);
		}
	};
	visit(mounted_roots);

	return instances;
}

// The elements of a component are matched with the ones of its newer code.
function shareToken(oldEntity, newEntity, is_replaced = false) {
	const token = hotEntityTokens.get(oldEntity) ?? getHotEntityToken(newEntity);

	hotEntityTokens.set(oldEntity, token);
	hotEntityTokens.set(newEntity, token);
	if (is_replaced || token.latest) token.latest = newEntity;
}

function replaceComponentEntity(componentCore, nextEntity) {
	if (!componentCore || typeof nextEntity !== "function") {
		return false;
	}

	const oldEntity = getComponentEntity(componentCore.entity);
	const newEntity = resolveHotEntity(nextEntity);

	shareToken(oldEntity, newEntity);

	if (oldEntity === newEntity) {
		return true;
	}

	const component = componentCore.component;

	if (!component) {
		return false;
	}

	if (
		typeof oldEntity !== "function" ||
		typeof newEntity !== "function" ||
		isClass(oldEntity) !== isClass(newEntity)
	) {
		return false;
	}

	if (isClass(newEntity)) {
		Object.setPrototypeOf(component, newEntity.prototype);
	}

	componentCore.entity = newEntity;
	componentCore.must_render = true;
	componentCore.is_refreshing = true;

	return true;
}

/** Replaces the old entities by the new ones, given as pairs, and renders their instances again. */
export function replaceAllComponentInstances(replacements)
{
	const updated = new Set();
	const instances = findInstances([...replacements].map(([oldEntity]) => getComponentEntity(oldEntity)));
	let count = 0;

	for (let [oldEntity, newEntity] of replacements) {
		oldEntity = getComponentEntity(oldEntity);
		newEntity = resolveHotEntity(newEntity);

		if (
			typeof oldEntity !== "function" ||
			typeof newEntity !== "function" ||
			oldEntity === newEntity
		) {
			continue;
		}

		shareToken(oldEntity, newEntity, true);

		for (const core of instances.get(oldEntity)) {
			// what doesn't have an element of its own is arranged by its container
			updated.add(core.container || core);

			if (replaceComponentEntity(core, newEntity)) count++;
		}
	}

	const errors = renderCores(updated, true);
	if (errors.length) throwAll(errors);

	return count;
}


function isCompatible(oldEntity, newEntity, is_reloading)
{
	if (oldEntity === newEntity) return true;

	// When the code is reloaded, a component that is not exported is replaced by a new one with the same name. Otherwise
	// the name means nothing. Different components can have the same one, like what a function makes and returns.
	return typeof oldEntity === "function" &&
				typeof newEntity === "function" &&
				isClass(oldEntity) === isClass(newEntity) &&
				(is_reloading && oldEntity.name === newEntity.name || resolveHotEntity(oldEntity) === newEntity);
}


let round_num = 0;
const NOTHING = [];

/** Finds the cores of what is in a component again, when it is rendered. */
class CorePicker
{
	owner;
	cores;           // the ones of the previous render, in their order
	count;           // how many of them are picked in the same order, from the first one
	picked = [];     // all the ones of this render, if they are not the same as before. It is used again, so it doesn't have to grow every time.
	picked_count;
	round;
	position;        // the one that is expected next, when the order isn't changed
	places;          // where the ones with the same key are. it is only made when the order is changed.
	has_twins;       // whether some of them have the same key, by mistake

	begin(owner, cores)
	{
		this.owner = owner;
		this.cores = cores;
		this.round = ++round_num;
		this.count = this.position = this.picked_count = 0;
		this.places = this.has_twins = undefined;
		return this;
	}

	/**
	 * Gives the core that was in the same place in the previous render, or makes a new one.
	 *
	 * @param {any} key - The key of the element, or its type if it has no key.
	 * @param {boolean} is_keyed - Whether the key is given by the user. Otherwise, the element is matched by its place.
	 * @param {string} list - The place of the list that it is in.
	 * @param {number} index - Its place in the list.
	 * @param {any} entity - The type of the element.
	 * @param {boolean} is_reloading - Whether the code is reloaded. The elements without a key are matched by their order then.
	 * @param {Function} make - Makes the new one. It receives the element, and the owner of the cache.
	 * @param {Object} element
	 */
	pick(key, is_keyed, list, index, entity, is_reloading, make, element)
	{
		const { cores, round, position } = this;
		const is_ordered = is_keyed || is_reloading;

		entity = resolveHotEntity(entity);

		let core = cores[position];

		const is_expected = core && core.round!==round && core.item_key===key && core.item_list===list && (is_ordered || core.item_index===index);

		// usually nothing is changed
		if (is_expected && core.entity===entity && !is_reloading && !this.has_twins && core.is_keyed===is_keyed) {
			core.round = round;
			if (core.item_index!==index) core.item_index = index;
			this.position++;
			this.add(core);
			return core;
		}

		// the ones that are matched by their order may be before it
		if (cores.length && (!is_expected || is_reloading || this.has_twins)) {
			const place = this.placeOf(key, is_keyed, list, is_ordered? undefined : index);
			core = cores[place];
			if (core) this.position = place;
		}

		if (core && (core.entity===entity || isCompatible(getComponentEntity(core.entity), entity, is_reloading))) {
			this.position++;
			if (entity && core.entity!==entity) replaceComponentEntity(core, entity);
		}
		else {
			this.position = position;
			core = make(element, this.owner);
		}

		core.item_key = key;
		core.item_list = list;
		core.item_index = index;
		core.is_keyed = is_keyed;
		core.round = round;
		core.parent ??= this.owner;

		this.add(core);
		return core;
	}

	add(core)
	{
		const { cores, count, picked } = this;

		if (!this.picked_count) {
			if (core===cores[count]) return void this.count++;
			for (let i = 0; i < count; i++) picked[i] = cores[i];
			this.picked_count = count;
		}
		picked[this.picked_count++] = core;
	}

	/** The cores of this render, in their order. It is the same list if nothing is changed. */
	end()
	{
		const { cores, count, picked, picked_count } = this;
		this.owner = this.cores = this.places = undefined;
		free_pickers.push(this); // there is one for every component that is rendered, so they are used again

		if (!picked_count) return count===cores.length? cores : cores.slice(0, count);

		const list = picked.slice(0, picked_count);
		if (picked_count>100) this.picked = [];
		else for (let i = 0; i < picked_count; i++) picked[i] = undefined; // it shouldn't keep them
		return list;
	}

	// The index is only given if the place in the list matters
	placeOf(key, is_keyed, list, index)
	{
		return this.placesOf(key, is_keyed, list).find(i => {
			const core = this.cores[i];
			return core.round!==this.round && (index===undefined || core.item_index===index && core.item_list===list);
		});
	}

	placesOf(key, is_keyed, list)
	{
		if (!this.places) {
			this.places = new Map;

			this.cores.forEach((core, i)=>{
				if (core.round===this.round) return;
				const id = placeKey(core.item_key, core.is_keyed, core.item_list);
				const places = this.places.get(id);
				if (places!==undefined && core.is_keyed) this.has_twins = true;

				if (places===undefined) this.places.set(id, i); // it is usually the only one
				else if (typeof(places)==='number') this.places.set(id, [places, i]);
				else places.push(i);
			});
		}
		const places = this.places.get(placeKey(key, is_keyed, list)) ?? NOTHING;
		return typeof(places)==='number'? [places] : places;
	}
}

// The lists that are beside each other can have the same keys
function placeKey(key, is_keyed, list)
{
	return is_keyed && list && typeof(key)!=='object'? `${list}/${String(key)}` : key;
}

const free_pickers = [];

export const takePicker = (owner, cores) => (free_pickers.pop() ?? new CorePicker).begin(owner, cores);
