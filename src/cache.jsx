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

import Lilact, {isClass} from './lilact.jsx';

import { MEMOIZED } from "./symbols.jsx"
import { renderCores, throwAll } from "./core.jsx"


function getComponentEntity(entity) {
	return entity?.[MEMOIZED] ? entity.component : entity;
}

const hotEntityAliases = new Map();
const hotEntityCacheTokens = new WeakMap();

export function getHotEntityCacheToken(entity) {
	entity = getComponentEntity(entity);

	if (typeof entity !== "function") {
		return entity;
	}

	let token = hotEntityCacheTokens.get(entity);

	if (!token) {
		const resolved = resolveHotEntity(entity);
		token = hotEntityCacheTokens.get(resolved) || {};
		hotEntityCacheTokens.set(entity, token);
		hotEntityCacheTokens.set(resolved, token);
	}

	return token;
}

export function resolveHotEntity(entity) {
	entity = getComponentEntity(entity);
	if (typeof entity !== "function" || !hotEntityAliases.has(entity)) return entity;

	const visited = new Set();

	while (
		typeof entity === "function" &&
		hotEntityAliases.has(entity) &&
		!visited.has(entity)
	) {
		visited.add(entity);
		entity = hotEntityAliases.get(entity);
	}

	return entity;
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
function shareCacheToken(oldEntity, newEntity) {
	const token = hotEntityCacheTokens.get(oldEntity) || hotEntityCacheTokens.get(newEntity) || {};

	hotEntityCacheTokens.set(oldEntity, token);
	hotEntityCacheTokens.set(newEntity, token);
}

function replaceComponentEntity(componentCore, nextEntity) {
	if (!componentCore || typeof nextEntity !== "function") {
		return false;
	}

	const oldEntity = getComponentEntity(componentCore.entity);
	const newEntity = resolveHotEntity(nextEntity);

	shareCacheToken(oldEntity, newEntity);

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

		shareCacheToken(oldEntity, newEntity);
		hotEntityAliases.set(oldEntity, newEntity);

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

/** Keeps the cores of what is in a component, and finds them again in the next render. */
export class ComponentCache 
{
	owner;
	cores = NOTHING; // the ones of the previous round, in their order
	next_cores = NOTHING;
	round = 0;
	position = 0;    // the one that is expected next, when the order isn't changed
	places;          // where the ones with the same key are. it is only made when the order is changed.
	has_twins;       // whether some of them have the same key, by mistake

	constructor(owner)
	{
		this.owner = owner;
	}

	/** Begins a new round of picks. The previous one may not be committed, if a component has crashed. */
	begin()
	{
		this.round = ++round_num;
		this.next_cores = NOTHING;
		this.position = 0;
		this.places = undefined;
		this.has_twins = false;
	}

	/**
	 * Gives the core that was in the same place in the previous round, or makes a new one.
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

		if (core && isCompatible(getComponentEntity(core.entity), entity, is_reloading)) {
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

		if (this.next_cores===NOTHING) this.next_cores = [core];
		else this.next_cores.push(core);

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

	/** Ends the round, and returns the cores that are not picked. */
	commit() 
	{
		const { round, next_cores } = this;
		const removed = this.cores.filter(x => x.round!==round);

		this.cores = next_cores.length>1? next_cores.slice() : next_cores; // an array that grows keeps some empty space
		this.next_cores = NOTHING;
		this.places = undefined;

		return removed;
	}

}

// The lists that are beside each other can have the same keys
function placeKey(key, is_keyed, list)
{
	return is_keyed && list && typeof(key)!=='object'? `${list}/${String(key)}` : key;
}
