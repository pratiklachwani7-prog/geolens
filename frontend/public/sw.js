/* GeoLens shell only. Bump VERSION for a changed shell/cache policy. */
const VERSION = 'v2';
const BASE = new URL(self.registration.scope);
const PREFIX = `geolens-shell:${encodeURIComponent(BASE.pathname)}:`;
const CACHE = PREFIX + VERSION;
const SHELL = new URL('./', BASE).href;
const MAX_ENTRIES = 80;
const MAX_BYTES = 512 * 1024;

async function remember(key, response, shell = false) {
  if (!response.ok || response.redirected || response.type === 'opaque') return;
  if (/no-store|private/i.test(response.headers.get('cache-control') || ''))
    return;
  if (shell && !response.headers.get('content-type')?.includes('text/html'))
    return;
  if ((await response.clone().arrayBuffer()).byteLength > MAX_BYTES) return;
  const cache = await caches.open(CACHE);
  await cache.put(key, response.clone());
  const keys = await cache.keys();
  const removable = keys.filter((request) => request.url !== SHELL);
  while (keys.length > MAX_ENTRIES && removable.length) {
    await cache.delete(removable.shift());
    keys.pop();
  }
}

async function networkFirst(request, key, shell) {
  try {
    const response = await fetch(request);
    // Cache failures must never turn a successful network response into an error.
    await remember(key, response, shell).catch(() => {});
    return response;
  } catch (error) {
    const cached = await (await caches.open(CACHE)).match(key);
    if (cached) return cached;
    throw error;
  }
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const response = await fetch(SHELL, { cache: 'reload' });
      if (!response.ok) throw new Error('GeoLens shell unavailable');
      await remember(SHELL, response, true);
    })(),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      await Promise.all(
        names
          .filter((name) => name.startsWith(PREFIX) && name !== CACHE)
          .map((name) => caches.delete(name)),
      );
    })(),
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (
    request.method !== 'GET' ||
    url.origin !== BASE.origin ||
    !url.pathname.startsWith(BASE.pathname) ||
    url.search ||
    request.headers.has('authorization') ||
    /no-store/i.test(request.headers.get('cache-control') || '')
  )
    return;
  const path = url.pathname.slice(BASE.pathname.length);
  const shell =
    request.mode === 'navigate' && (path === '' || path === 'index.html');
  const staticAsset =
    (request.destination === 'script' && path === 'theme-init.js') ||
    (['script', 'style'].includes(request.destination) &&
      /^assets\/[\w.-]+\.(js|css)$/.test(path)) ||
    (request.destination === 'font' && /^fonts\/[\w.-]+\.woff2?$/.test(path)) ||
    (request.destination === 'image' &&
      /^icons\/icon-(192|512)\.png$/.test(path));
  if (!shell && !staticAsset) return;
  event.respondWith(networkFirst(request, shell ? SHELL : url.href, shell));
});
