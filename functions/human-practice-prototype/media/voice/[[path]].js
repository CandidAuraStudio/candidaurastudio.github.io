const MIME_TYPES = {
  m4a: 'audio/mp4',
  mp3: 'audio/mpeg',
  wav: 'audio/wav',
  ogg: 'audio/ogg',
};

function isAllowedHost(value) {
  if (!value) return false;
  try {
    const h = new URL(value).hostname.toLowerCase();
    return h === 'candidaurastudio.github.io'
      || h === 'heartclear.pages.dev'
      || h.endsWith('.heartclear.pages.dev')
      || h === 'localhost'
      || h === '127.0.0.1';
  } catch {
    return false;
  }
}

function isRequestAllowed(request) {
  const referer = request.headers.get('Referer') || '';
  const origin = request.headers.get('Origin') || '';
  if (!referer && !origin) return true;
  return isAllowedHost(referer) || isAllowedHost(origin);
}

function decodeSegments(pathParam) {
  const arr = Array.isArray(pathParam) ? pathParam : (pathParam ? [pathParam] : []);
  return arr.map((s) => {
    try {
      return decodeURIComponent(s);
    } catch {
      return s;
    }
  });
}

function buildHeaders(object, key, extra = {}) {
  const headers = new Headers();
  object.writeHttpMetadata(headers);
  const ext = key.split('.').pop()?.toLowerCase() || '';
  const ct = headers.get('Content-Type') || '';
  if ((!ct || ct === 'application/octet-stream') && MIME_TYPES[ext]) {
    headers.set('Content-Type', MIME_TYPES[ext]);
  }
  if (object.httpEtag) headers.set('etag', object.httpEtag);
  headers.set('Accept-Ranges', 'bytes');
  headers.set('Cache-Control', 'public, max-age=86400');
  Object.entries(extra).forEach(([k, v]) => headers.set(k, v));
  return headers;
}

function parseByteRange(rangeHeader, totalSize) {
  const match = /^bytes=(\d*)-(\d*)$/.exec(rangeHeader.trim());
  if (!match) return null;
  const [, startStr, endStr] = match;
  if (startStr === '' && endStr === '') return null;
  if (startStr === '') {
    const suffix = parseInt(endStr, 10);
    if (!Number.isFinite(suffix) || suffix <= 0) return null;
    return { start: Math.max(0, totalSize - suffix), end: totalSize - 1 };
  }
  const start = parseInt(startStr, 10);
  const end = endStr === '' ? totalSize - 1 : Math.min(parseInt(endStr, 10), totalSize - 1);
  if (!Number.isFinite(start) || !Number.isFinite(end) || start < 0 || start >= totalSize || start > end) {
    return null;
  }
  return { start, end };
}

async function handle(context) {
  const { request, env, params } = context;
  if (!isRequestAllowed(request)) {
    return new Response('Forbidden', { status: 403 });
  }

  const subKey = decodeSegments(params.path).join('/');
  if (!subKey || !env.HC_AUDIO) return context.next();

  const key = `voice/${subKey}`;
  const head = await env.HC_AUDIO.head(key);
  if (!head) return context.next();

  const totalSize = head.size;
  if (request.method === 'HEAD') {
    return new Response(null, {
      status: 200,
      headers: buildHeaders(head, key, { 'Content-Length': String(totalSize) }),
    });
  }

  const rangeHeader = request.headers.get('Range');
  if (rangeHeader) {
    const parsed = parseByteRange(rangeHeader, totalSize);
    if (!parsed) {
      return new Response(null, {
        status: 416,
        headers: { 'Content-Range': `bytes */${totalSize}`, 'Accept-Ranges': 'bytes' },
      });
    }
    const { start, end } = parsed;
    const length = end - start + 1;
    const partial = await env.HC_AUDIO.get(key, { range: { offset: start, length } });
    if (!partial) return context.next();
    return new Response(partial.body, {
      status: 206,
      headers: buildHeaders(partial, key, {
        'Content-Range': `bytes ${start}-${end}/${totalSize}`,
        'Content-Length': String(length),
      }),
    });
  }

  const object = await env.HC_AUDIO.get(key);
  if (!object) return context.next();
  return new Response(object.body, {
    status: 200,
    headers: buildHeaders(object, key, { 'Content-Length': String(totalSize) }),
  });
}

export const onRequestGet = handle;
export const onRequestHead = handle;
