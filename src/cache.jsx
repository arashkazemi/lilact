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

import { IDX, MEMOIZED } from "./symbols.jsx"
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

	delete core.registered_entity;
}

function moveComponentCore(core, oldEntity, newEntity) {
	const oldInstances = componentInstances.get(oldEntity);

	if (oldInstances) {
		oldInstances.delete(core);

		if (oldInstances.size === 0) {
			componentInstances.delete(oldEntity);
		}
	}

	let newInstances = componentInstances.get(newEntity);

	if (!newInstances) {
		newInstances = new Set();
		componentInstances.set(newEntity, newInstances);
	}

	newInstances.add(core);
	core.registered_entity = newEntity;
}

function replaceComponentEntity(componentCore, nextEntity) {
	if (!componentCore || typeof nextEntity !== "function") {
		return false;
	}

	const oldEntity = getComponentEntity(componentCore.entity);
	const newEntity = resolveHotEntity(nextEntity);

	const cacheToken = hotEntityCacheTokens.get(oldEntity) || hotEntityCacheTokens.get(newEntity) || {};

	hotEntityCacheTokens.set(oldEntity, cacheToken);
	hotEntityCacheTokens.set(newEntity, cacheToken);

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

	componentCore.entity = newEntity;
	componentCore.must_render = true;
	componentCore.is_refreshing = true;
	moveComponentCore(componentCore, oldEntity, newEntity);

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

		const cacheToken = hotEntityCacheTokens.get(oldEntity) || hotEntityCacheTokens.get(newEntity) || {};

		hotEntityCacheTokens.set(oldEntity, cacheToken);
		hotEntityCacheTokens.set(newEntity, cacheToken);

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


export class ComponentCache 
{
	owner;
	current_map = new Map;
	new_map = new Map;
	picked = new Set;

	constructor(owner)
	{
		this.owner = owner;
	}

	/** Begins a new round of picks. The previous one may not be committed, if a component has crashed. */
	begin()
	{
		this.new_map = new Map;
		this.picked = new Set;
		for (const bucket of this.current_map.values()) bucket[IDX] = 0;
	}

	/**
	 * Gives the core that was in the same place in the previous round, or makes a new one.
	 *
	 * @param {any} key - The key of the element, or its type if it has no key.
	 * @param {number|string} [slot] - The place of an element that has no key. If it is not given, the elements of
	 * the same type are matched by their order.
	 * @param {Function} construct_func - Makes the new one.
	 * @param {any} nextEntity - The type of the element.
	 * @param {boolean} [is_reloading] - Whether the code is reloaded.
	 */
	pick(key, slot, construct_func, nextEntity, is_reloading) {
		const newEntity = resolveHotEntity(nextEntity);
		let bucket = this.current_map.get(key);
		let componentCore;

		if (bucket) {
			while (this.picked.has(bucket[bucket[IDX]])) bucket[IDX]++;

			let candidate = bucket[bucket[IDX]];

			if (slot !== undefined && candidate?.slot !== slot) {
				candidate = bucket.find(x => x.slot === slot && !this.picked.has(x));
			}

			if (candidate && isCompatible(getComponentEntity(candidate.entity), newEntity, is_reloading)) {
				componentCore = candidate;
				this.picked.add(candidate);
				if (newEntity) replaceComponentEntity(componentCore, newEntity);
			}
		}

		componentCore ??= construct_func();

		bucket = this.new_map.get(key);

		if (bucket) {
			bucket.push(componentCore);
		} else {
			bucket = [componentCore];
			this.new_map.set(key, bucket);
			bucket[IDX] = 0;
		}

		componentCore.parent ??= this.owner;

		return componentCore;
	}

	/** Ends the round, and returns the cores that are not picked. */
	commit() 
	{
		const removed = [...this.current_map.values()].flatMap(bucket => bucket.filter(x => !this.picked.has(x)));

		this.current_map = this.new_map; 
		this.new_map = new Map;

		return removed;
	}

}
