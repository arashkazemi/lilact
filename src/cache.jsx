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

const componentInstances = new Map();

export function registerComponentCore(core) {
	const entity = getComponentEntity(core.entity);

	if (typeof entity !== "function") return;

	let instances = componentInstances.get(entity);

	if (!instances) {
		instances = new Set();
		componentInstances.set(entity, instances);
	}

	instances.add(core);
	core.registered_entity = entity;
}

export function unregisterComponentCore(core) {
	const entity = core.registered_entity;
	if (!entity) return;

	const instances = componentInstances.get(entity);

	if (instances) {
		instances.delete(core);

		if (instances.size === 0) {
			componentInstances.delete(entity);
		}
	}

	core.registered_entity = undefined;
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
	} else {
		component.render = newEntity.bind(component);
	}

	unregisterComponentCore(componentCore);
	componentCore.entity = newEntity;
	registerComponentCore(componentCore);
	componentCore.must_render = true;
	componentCore.is_refreshing = true;

	return true;
}

/** Replaces the old entities by the new ones, given as pairs, and renders their instances again. */
export function replaceAllComponentInstances(replacements)
{
	const updated = new Set();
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

		for (const core of [...componentInstances.get(oldEntity) ?? []]) {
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
export class CorePicker
{
	owner;
	cores;           // the ones of the previous render, in their order
	picked = NOTHING; // the ones of this render
	round = ++round_num;
	position = 0;    // the one that is expected next, when the order isn't changed
	places;          // where the ones with the same key are. it is only made when the order is changed.
	has_twins;       // whether some of them have the same key, by mistake

	constructor(owner, cores)
	{
		this.owner = owner;
		this.cores = cores;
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
		const { cores, round } = this;
		const is_ordered = is_keyed || is_reloading;

		entity = resolveHotEntity(entity);

		let place = this.position;
		let core = cores[place];

		const is_expected = core && core.round!==round && core.item_key===key && core.item_list===list && (is_ordered || core.item_index===index);

		// the ones that are matched by their order may be before it
		if (cores.length && (!is_expected || is_reloading || this.has_twins)) {
			place = this.placesOf(key, is_keyed, list).find(i => {
				const core = cores[i];
				return core.round!==round && (is_ordered || core.item_index===index && core.item_list===list);
			});
			core = cores[place];
		}

		if (core && (core.entity===entity || isCompatible(getComponentEntity(core.entity), entity, is_reloading))) {
			this.position = place+1;
			if (entity && core.entity!==entity) replaceComponentEntity(core, entity);
		}
		else core = make(element, this.owner);

		core.item_key = key;
		core.item_list = list;
		core.item_index = index;
		core.is_keyed = is_keyed;
		core.round = round;
		core.parent ??= this.owner;

		if (this.picked===NOTHING) this.picked = [core]; // there is usually only one
		else this.picked.push(core);

		return core;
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

	/** Whether the ones of this render are not the same, or are in another order. */
	isChanged()
	{
		const { cores, picked } = this;
		return picked.length!==cores.length || picked.some((x, i) => x!==cores[i]);
	}
}

// The lists that are beside each other can have the same keys
function placeKey(key, is_keyed, list)
{
	return is_keyed && list && typeof(key)!=='object'? `${list}/${String(key)}` : key;
}
