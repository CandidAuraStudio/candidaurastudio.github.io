const APP_CACHE='heartclear-v394-vaultplay';
const MEDIA_CACHE='heartclear-media-v1';

const PRECACHE_ASSETS=[
  './hc-tokens.css?v=394',
  './hc-sync.js?v=394',
  './hc-waveform.js?v=394',
  './hc-reels-polish.js?v=394',
  './hc-sanctuary.js?v=394',
  './hc-open-archive-catalog.json?v=394',
  './hc-app.css?v=394',
  './hc-app.js?v=394',
  './routine.css?v=394',
  './routine.js?v=394',
  './hc-content-catalog.json?v=394',
  './hc-r2-music-manifest.json?v=394',
  './data/kitchen-radio-manifest.json',
  './hc-reels-direct-sources-v1.json?v=394',
  './reels-catalog.json?v=394',
  './reels-sources.json?v=394',
  './data/podcasts.json',
  './hc-scriptures-data.json?v=394',
  './hc-thirukkural-data.json?v=394',
  './hc-buddha-data.json?v=394',
  './cinema-catalog.json?v=394',
  './news-latest.json?v=394',
  './news-sources.json?v=394',
  './watch-catalog.json?v=394',
  './manifest.webmanifest?v=394',
  './manifest.json?v=394',
  './icon.svg?v=394',
  './icon-192.png?v=394',
  './icon-512.png?v=394',
  './icon-maskable-512.png?v=394',
  './apple-touch-icon.png?v=394',
  './hc-shadows-audiobook-en.json',
  './hc-shadows-audiobook-ta.json',
  './books/human-when-you-are-alone.html',
  './books/human-when-you-are-alone-tamil.html',
  './books/shadows-of-truth-reader.html',
  './books/shadows-of-truth-english-pages.js',
  './books/shadows-of-truth-tamil-pages.js',
  './books/shadows-of-truth-sinhala.html',
  './books/shadows-of-truth-sinhala-data.js',
  './books/shadows-of-truth-cover.jpg',
  './books/human-cover.svg',
  './human-knowledge/ali-letter-31.html',
  './human-knowledge/ali-letter-31-arabic.js',
  './human-knowledge/ali-letter-31-english.js',
  './human-knowledge/ali-letter-31-tamil.js'
];

function isCoreAppShellRequest(requestUrl){
  try{
    const scope=new URL(self.registration.scope);
    const target=new URL(requestUrl);
    if(target.origin!==scope.origin || !target.pathname.startsWith(scope.pathname))return false;
    const rel=target.pathname.slice(scope.pathname.length);
    if(rel.startsWith('media/') || rel==='sw.js')return false;
    return rel==='' || /\.(html|js|css|json|webmanifest|svg|png|jpe?g)$/i.test(rel);
  }catch(_){return false}
}

const MUTABLE_CATALOGS=/\/(reels-catalog|reels-sources|news-latest|news-sources|cinema-catalog|watch-catalog|podcasts|kitchen-radio-manifest|hc-content-catalog|hc-r2-music-manifest|hc-reels-direct-sources-v1|hc-open-archive-catalog)\.json$/i;
function isMutableCatalogRequest(requestUrl){
  try{
    const target=new URL(requestUrl);
    return target.origin===new URL(self.registration.scope).origin && MUTABLE_CATALOGS.test(target.pathname);
  }catch(_){return false}
}

self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    try{
      const cache=await caches.open(APP_CACHE);
      await cache.add(new Request('./index.html',{cache:'reload'}));
      await Promise.allSettled(
        PRECACHE_ASSETS.map(asset=>cache.add(new Request(asset,{cache:'reload'})))
      );
    }catch(_){}
    await self.skipWaiting();
  })());
});

self.addEventListener('message',event=>{
  if(event.data && event.data.type==='SKIP_WAITING'){
    self.skipWaiting();
  }
});

self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    const keys=await caches.keys();
    for(const key of keys){
      if(key.startsWith('heartclear-') && key!==APP_CACHE && key!==MEDIA_CACHE && key!=='heartclear-private-audio-v1'){
        await caches.delete(key);
      }
    }
    await self.clients.claim();
  })());
});

async function cachedMediaResponse(request,cached){
  if(!cached)return null;
  const range=request.headers.get('range');
  if(!range || cached.type==='opaque')return cached;
  try{
    const match=/bytes=(\d+)-(\d*)/.exec(range);
    if(!match)return cached;
    const buffer=await cached.clone().arrayBuffer();
    const start=Number(match[1]);
    const end=match[2] ? Math.min(Number(match[2]),buffer.byteLength-1) : buffer.byteLength-1;
    if(start>=buffer.byteLength || end<start){
      return new Response(null,{
        status:416,
        statusText:'Range Not Satisfiable',
        headers:{'Content-Range':`bytes */${buffer.byteLength}`,'Accept-Ranges':'bytes'}
      });
    }
    const headers=new Headers(cached.headers);
    headers.delete('Content-Encoding');
    headers.delete('Transfer-Encoding');
    headers.set('Content-Range',`bytes ${start}-${end}/${buffer.byteLength}`);
    headers.set('Accept-Ranges','bytes');
    headers.set('Content-Length',String(end-start+1));
    return new Response(buffer.slice(start,end+1),{
      status:206,
      statusText:'Partial Content',
      headers
    });
  }catch(_){
    return cached;
  }
}

self.addEventListener('notificationclick',event=>{
  event.notification.close();
  const targetUrl=(event.notification.data && event.notification.data.url) || './index.html#home';
  event.waitUntil((async()=>{
    const allClients=await self.clients.matchAll({type:'window',includeUncontrolled:true});
    for(const client of allClients){
      if('focus' in client)return client.focus();
    }
    if(self.clients.openWindow)return self.clients.openWindow(targetUrl);
  })());
});

self.addEventListener('fetch',event=>{
  const request=event.request;
  if(request.method!=='GET')return;
  if(request.url.includes('.supabase.co/'))return;

  // CRITICAL SAFARI & PODCAST FIX: Bypass cross-origin audio/video streams (podcasts, external CDNs)
  // and Range/media streaming requests when online so the browser streams natively without SW interference.
  // (Offline-saved tracks play via IndexedDB blob URLs or MEDIA_CACHE when offline.)
  try{
    const reqUrl=new URL(request.url);
    const scopeUrl=new URL(self.registration.scope);
    const isCrossOrigin=reqUrl.origin!==scopeUrl.origin;
    const isAudioOrVideoDest=request.destination==='audio' || request.destination==='video';
    if(isCrossOrigin && isAudioOrVideoDest){
      return;
    }
    const isMediaStream=Boolean(request.headers.get('range')) || isAudioOrVideoDest || /\.(mp3|m4a|mp4|aac|wav|ogg|opus)$/i.test(reqUrl.pathname);
    if(isMediaStream && self.navigator && self.navigator.onLine!==false){
      return;
    }
  }catch(_){}

  if(request.mode==='navigate'){
    event.respondWith((async()=>{
      try{
        const response=await fetch(request,{cache:'no-store'});
        if(response.ok){
          try{
            const cache=await caches.open(APP_CACHE);
            const scope=new URL(self.registration.scope);
            const page=new URL(request.url);
            if(page.origin===scope.origin && page.pathname.startsWith(scope.pathname)){
              const key=(page.pathname===scope.pathname||page.pathname===scope.pathname+'index.html')?'./index.html':request;
              await cache.put(key,response.clone());
            }
          }catch(_){}
        }
        return response;
      }catch(_){
        let fallback=null;
        try{
          const cache=await caches.open(APP_CACHE);
          const page=new URL(request.url);
          const scope=new URL(self.registration.scope);
          if(page.origin===scope.origin && page.pathname===scope.pathname+'human-knowledge/ali-letter-31.html'){
            fallback=await cache.match('./human-knowledge/ali-letter-31.html');
            if(!fallback){
              return new Response('Letter 31 is not saved offline yet. Open it once with an internet connection.',{
                status:503,
                headers:{'Content-Type':'text/plain; charset=utf-8'}
              });
            }
          }
          if(page.origin===scope.origin && page.pathname.startsWith(scope.pathname) && /\/books\/(?:human-when-you-are-alone(?:-tamil)?|shadows-of-truth-sinhala|shadows-of-truth-reader)\.html$/.test(page.pathname)){
            fallback=await cache.match(request);
          }
          if(!fallback)fallback=await cache.match('./index.html');
        }catch(_){}
        return fallback||new Response('HeartClear needs an internet connection the first time it is opened.',{
          status:503,
          headers:{'Content-Type':'text/plain; charset=utf-8'}
        });
      }
    })());
    return;
  }

  event.respondWith((async()=>{
    const mediaCache=await caches.open(MEDIA_CACHE);
    const saved=await mediaCache.match(request.url);
    if(saved){
      const mediaResponse=await cachedMediaResponse(request,saved);
      if(mediaResponse)return mediaResponse;
    }

    // Mutable catalogs (daily RSS reels, news, cinema, watch): always network-first, cache fallback
    // that ignores the ?v= query so offline use never depends on a stale version string.
    if(isMutableCatalogRequest(request.url)){
      try{
        const fresh=await fetch(request,{cache:'no-store'});
        if(fresh.ok){
          try{const cache=await caches.open(APP_CACHE);await cache.put(request,fresh.clone());}catch(_){}
        }
        return fresh;
      }catch(_){
        try{
          const appCache=await caches.open(APP_CACHE);
          const hit=(await appCache.match(request))||(await appCache.match(request,{ignoreSearch:true}));
          if(hit)return hit;
        }catch(_){}
        return (await caches.match(request,{ignoreSearch:true})) || new Response('',{status:504});
      }
    }

    const coreShell=isCoreAppShellRequest(request.url);
    try{
      const response=coreShell ? await fetch(request,{cache:'no-store'}) : await fetch(request);
      if(coreShell && response.ok){
        try{const cache=await caches.open(APP_CACHE);await cache.put(request,response.clone());}catch(_){}
      }
      return response;
    }catch(_){
      try{
        const appCache=await caches.open(APP_CACHE);
        const cachedShell=(await appCache.match(request))||(await appCache.match(request,{ignoreSearch:true}));
        if(cachedShell)return cachedShell;
      }catch(_){}
      return (await caches.match(request))||(await caches.match(request,{ignoreSearch:true}))||new Response('',{status:504});
    }
  })());
});
