const cacheName = 'sanabil-offline-v30';
const cachePrefix = 'sanabil-offline-';
const readyUrl = new URL('course-ready', self.registration.scope).href;
const withinApp = url => url.startsWith(self.registration.scope);

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    await self.clients.claim();
  })());
});

self.addEventListener('message', (event) => {
  const reply = event.ports[0];
  if (!reply || event.data?.type !== 'save-lessons') return;
  event.waitUntil((async () => {
    const files = [...new Set(event.data.files.map(path => new URL(path, self.registration.scope).href))];
    if (!files.every(withinApp)) return;
    const cache = await caches.open(cacheName);
    let cursor = 0;
    let completed = 0;
    try {
      await Promise.all(Array.from({ length: 8 }, async () => {
        while (cursor < files.length) {
          const url = files[cursor++];
          if (!(await cache.match(url))) {
            const response = await fetch(url, { cache: 'reload' });
            if (response.status === 404 || response.status === 403) { completed += 1; continue; }
            if (!response.ok || response.redirected) throw new Error('Asset unavailable');
            const type = response.headers.get('Content-Type') || '';
            const path = new URL(url).pathname;
            if (type.includes('text/html') && !path.endsWith('/')) throw new Error('Unexpected document');
            await cache.put(url, response);
          }
          completed += 1;
          if (completed % 10 === 0) reply.postMessage({ completed, total: files.length });
        }
      }));
      await cache.put(readyUrl, new Response('saved'));
      await Promise.all((await caches.keys()).filter(name => name.startsWith(cachePrefix) && name !== cacheName).map(name => caches.delete(name)));
      reply.postMessage({ saved: true });
    } catch {
      reply.postMessage({ failed: true });
    }
  })());
});

async function rangedResponse(response, range) {
  const data = await response.arrayBuffer();
  const match = /^bytes=(\d*)-(\d*)$/i.exec(range);
  const headers = new Headers(response.headers);
  const max = data.byteLength - 1;
  let from = match?.[1] ? Number(match[1]) : Math.max(0, data.byteLength - Number(match?.[2]));
  let to = match?.[1] && match[2] ? Math.min(max, Number(match[2])) : max;
  if (!match || !Number.isFinite(from) || from > to) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${data.byteLength}` } });
  headers.delete('Content-Encoding');
  headers.set('Accept-Ranges', 'bytes');
  headers.set('Content-Length', String(to - from + 1));
  headers.set('Content-Range', `bytes ${from}-${to}/${data.byteLength}`);
  return new Response(data.slice(from, to + 1), { status: 206, headers });
}

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || !withinApp(request.url)) return;
  const url = request.mode === 'navigate' ? self.registration.scope : request.url;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    const remember = (response) => {
      try {
        if (response && response.ok && response.status === 200 && !response.redirected && !request.headers.get('Range')) cache.put(url, response.clone());
      } catch {}
      return response;
    };
    const fallback = async () => {
      const direct = await cache.match(url);
      if (direct) return direct;
      const hasCurrent = await cache.match(readyUrl);
      if (hasCurrent) return cache.match(url);
      for (const oldCache of ['sanabil-offline-v29', 'sanabil-offline-v28', 'sanabil-offline-v27', 'sanabil-offline-v26', 'sanabil-offline-v25', 'sanabil-offline-v24', 'sanabil-offline-v23', 'sanabil-offline-v22', 'sanabil-offline-v21', 'sanabil-offline-v20', 'sanabil-offline-v19', 'sanabil-offline-v18', 'sanabil-offline-v17', 'sanabil-offline-v16', 'sanabil-offline-v15', 'sanabil-offline-v14', 'sanabil-offline-v13', 'sanabil-offline-v12', 'sanabil-offline-v11', 'sanabil-offline-v10', 'sanabil-offline-v9', 'sanabil-offline-v8', 'sanabil-offline-v7', 'sanabil-offline-v6', 'sanabil-offline-v5', 'sanabil-offline-v4', 'sanabil-offline-v3']) {
        if (await caches.match(readyUrl, { cacheName })) return caches.match(url, { cacheName });
      }
      return caches.match(url, { cacheName: 'sanabil-offline-v2' });
    };
    if (request.mode === 'navigate') {
      try { return remember(await fetch(request)); } catch { return await fallback() || Response.error(); }
    }
    const range = request.headers.get('Range');
    const isAudio = new URL(url).pathname.includes('/audio/');
    if (isAudio) {
      const saved = await cache.match(url);
      if (saved) return range ? rangedResponse(saved, range) : saved;
    }
    try { return remember(await fetch(request)); } catch {
      const saved = await fallback();
      if (!saved) return Response.error();
      return range ? rangedResponse(saved, range) : saved;
    }
  })());
});
