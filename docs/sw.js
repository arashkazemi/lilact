// Keeps the site for reading it without a connection. It is made by lilact-doc.
const NAME = "lilact-doc:Lilact:", VERSION = NAME + "4028137f361d", EDITS = "lilact-doc-edits:" + registration.scope;
const FILES = ["index.html","changes.html","api/components.html","api/hydrate.html","api/hooks.html","api/misc.html","api/accessories.html","api/transition.html","api/router.html","api/redux.html","api/timers.html","api/run.html","api/errors.html","api/types.html","api/server.html","api/index.html","assets/search-items.js","assets/style.css","assets/site.js","assets/icon.svg","assets/fonts/LICENSE.txt","assets/fonts/atkinson-ext.woff2","assets/fonts/atkinson-italic.woff2","assets/fonts/atkinson.woff2","assets/fonts/jetbrains-mono.woff2","assets/fonts/lilact-title.woff2","assets/libraries/lilact.js","assets/lilact/lilact.react.min.js","assets/live.js","assets/live.html"];

addEventListener("install", event => event.waitUntil(caches.open(VERSION).then(cache => Promise.all(FILES.map(x => cache.add(new Request(x, { cache: "reload" })).catch(() => {})))).then(() => skipWaiting())));
addEventListener("activate", event => event.waitUntil(caches.keys().then(names => Promise.all(names.filter(x => x.startsWith(NAME) && x !== VERSION).map(x => caches.delete(x)))).then(() => clients.claim())));

// The newest version, or the one that is kept if it doesn't come
addEventListener("fetch", event => {
	const { request } = event;
	if (request.method !== "GET" || !request.url.startsWith(registration.scope)) return;
	event.respondWith((async () => {
		const cache = await caches.open(VERSION);
		const url = new URL(request.url);
		url.search = url.hash = "";
		if (url.href.endsWith("/")) url.href += "index.html";
		const kept = await cache.match(url.href);
		if (kept && url.pathname.includes("/assets/")) return kept;
		try {
			const response = await fetch(request);
			if (response.ok) cache.put(url.href, response.clone());
			return response;
		}
		catch (error) {
			if (kept) return kept;
			throw error;
		}
	})());
});
