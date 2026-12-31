/** يقدّم ملفات التطبيق المضمّنة، ويمرّر ‎/api/ إلى الخزنة. */
export const site = (files, headers) => ({
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname.startsWith('/api/')) {
      if (!env?.VAULT) return new Response('{}', { status: 503, headers });
      return env.VAULT.get(env.VAULT.idFromName('v')).fetch(request);
    }
    if (request.method !== 'GET' && request.method !== 'HEAD') return new Response(null, { status: 405, headers });
    const path = pathname === '/' ? '/index.html' : pathname;
    if (!Object.hasOwn(files, path)) return new Response('404', { status: 404, headers });
    const [type, hash, body] = files[path];
    const etag = `"${hash}"`;
    const h = { ...headers, 'content-type': type, etag, 'cache-control': path.startsWith('/assets/') ? 'public, max-age=31536000, immutable' : 'no-cache' };
    if ((request.headers.get('if-none-match') ?? '').includes(etag)) return new Response(null, { status: 304, headers: h });
    return new Response(request.method === 'HEAD' ? null : Uint8Array.from(atob(body), (c) => c.charCodeAt(0)), { headers: h });
  },
});
