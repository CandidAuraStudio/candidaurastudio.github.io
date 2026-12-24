export async function onRequestGet(context) {
  const { request, env, params } = context;
  const referer = request.headers.get('Referer') || '';
  const origin = request.headers.get('Origin') || '';
  const allowed = ['candidaurastudio.github.io', 'heartclear', 'pages.dev', 'localhost', '127.0.0.1'];

  const isAllowed = !referer || allowed.some((host) => referer.includes(host) || origin.includes(host));
  if (!isAllowed) {
    return new Response('Forbidden', { status: 403 });
  }

  const segments = Array.isArray(params.path) ? params.path : (params.path ? [params.path] : []);
  const [bucketKey, ...rest] = segments;
  const key = rest.join('/');

  const buckets = {
    audio: env.HC_AUDIO,
    reels: env.HC_REELS,
  };

  const bucket = buckets[bucketKey];
  if (!bucket || !key) {
    return new Response('Not Found', { status: 404 });
  }

  const object = await bucket.get(key);
  if (!object) {
    return new Response('Not Found', { status: 404 });
  }

  const headers = new Headers();
  object.writeHttpMetadata(headers);
  headers.set('etag', object.httpEtag);
  headers.set('Cache-Control', 'public, max-age=86400');

  return new Response(object.body, { headers });
}
