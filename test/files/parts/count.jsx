globalThis.loaded = [...globalThis.loaded ?? [], "count"];

export let count = 1;
export const add = () => { count++; };
