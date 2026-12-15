const APP_CACHE='heartclear-v324-layout-fix';
const MEDIA_CACHE='heartclear-media-v1';

function isCoreAppShellRequest(requestUrl){
  try{
    const scope=new URL(self.registration.scope);
    const target=new URL(requestUrl);
    if(target.origin!==scope.origin || !target.pathname.startsWith(scope.pathname))return false;
    const rel=target.pathname.slice(scope.pathname.length);
    if(rel.startsWith('media/') || rel==='sw.js')return false; // Never copy heavy audio binaries or SW script into APP_CACHE.
    return rel==='' || /\.(html|js|css|json|webmanifest|svg|png|jpe?g)$/i.test(rel);
  }catch(_){return false}
}

self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    // Preserve an app shell so installed HeartClear can reopen without a network.
    try{
      const cache=await caches.open(APP_CACHE);
      await cache.add(new Request('./index.html',{cache:'reload'}));
      // Optional install assets must never prevent the app shell from being cached.
      await Promise.allSettled(['./books/human-when-you-are-alone.html','./books/human-when-you-are-alone-tamil.html','./books/shadows-of-truth-tamil-pages.js','./books/shadows-of-truth-english-pages.js','./books/shadows-of-truth-reader.html','./books/shadows-of-truth-cover.jpg','./books/human-cover.svg','./books/shadows-of-truth-sinhala.html','./books/shadows-of-truth-sinhala-data.js','./human-knowledge/ali-letter-31.html','./human-knowledge/ali-letter-31-arabic.js','./human-knowledge/ali-letter-31-english.js','./human-knowledge/ali-letter-31-tamil.js','./hc-explore.css?v=299','./hc-explore-core.js?v=161','./hc-explore-ui.js?v=280','./hc-mind-catalog.js?v=190','./hc-mind-game.js?v=190','./hc-mind-broader-v207.js?v=212','./hc-health-talk-v156.js?v=299','./manifest.webmanifest?v=304','./icon.svg?v=297','./icon-192.png?v=295','./icon-512.png?v=295', './quran-study-data.js?v=122','./quran-study-reflections.js?v=122','./quran-study-ui.js?v=233','./quran-study.css?v=299','./hc-explorer.js?v=284','./hc-explorer.css?v=284','./hc-inline-audio.js?v=299','./hc-home-one-tap-v139.js?v=299','./hc-family-kitchen-v144.js?v=299','./hc-monthly-kitchen-v145.js?v=202','./hc-kitchen-teaching-v149.js?v=299','./hc-sounds-direct-v149.js?v=299','./hc-quran-home-v153.js?v=299','./hc-home-routine-v155.js?v=305','./hc-daily-care-v182.js?v=305','./hc-body-science-v193.js?v=299','./hc-deep-heritage-v185.js?v=305','./hc-heritage-reader-v189.js?v=305','./hc-genesis-v156.js?v=299','./hc-hindu-scriptures-v162.js?v=299','./hc-vedic-library-v215.js?v=299','./hc-gita-original-audio-v163.js?v=299','./hc-kitchen-world-v205.js?v=206','./hc-kitchen-world-v207.js?v=210','./hc-kitchen-compact-v163.js?v=299','./hc-kitchen-worldwide-v207.js?v=299','./hc-kitchen-recipes-v181.js?v=299','./hc-playback-one-tap-v174.js?v=309','./hc-accounts-preview-v176.js?v=177','./hc-mini-transport-v185.js?v=299','./hc-bubble-v207.css?v=299','./hc-bubble-v207.js?v=308','./hc-flow-v220.css?v=299','./hc-flow-v220.js?v=322','./hc-cinema-scene-v239.svg','./hc-cinema-v239.css?v=299','./hc-cinema-v239.js?v=322','./hc-content-stability-v243.css?v=299','./hc-reels-minimal-v248.css?v=304','./hc-reels-native-v309.css?v=309','./hc-reels-native-v309.js?v=309','./hc-reels-direct-sources-v1.json?v=309','./hc-global-language-v245.css?v=299','./hc-global-language-v245.js?v=263','./hc-meditation-navigation-v237.js?v=237','./hc-kitchen-language-v234.js?v=304','./hc-kitchen-akmal-guides-v300.js?v=304','./hc-human-daily-path-v192.js?v=299','./hc-mantra-one-place-v216.js?v=299','./hc-om-mini-v252.js?v=309','./hc-unified-visual-v259.css?v=299','./hc-home-visible-v268.css?v=295','./hc-design-unified-v279.css?v=299','./hc-home-visible-v268.js?v=322','./hc-fix-v324.css?v=324','./hc-fix-v324.js?v=324', './hc-listening-hub-v254.css?v=299','./hc-home-player-compact-v303.css?v=303','./hc-listening-local-audio-v290.js?v=293','./hc-private-audio-v306.js?v=306','./hc-listening-hub-v254.js?v=322','./hc-home-layout-v256.js?v=257','./hc-home-core-paths-v259.js?v=299','./hc-home-tamil-calendar-v297.css?v=304','./hc-home-tamil-calendar-v297.js?v=297', './hc-infinity-depth-v258.js?v=265','./hc-infinity-journey-v211.js?v=309','./hc-auth-v311.css?v=322','./hc-auth-v311.js?v=322','./hc-audiobook-v319.css?v=322','./hc-audiobook-v319.js?v=322','./hc-shadows-audiobook-en.json?v=322','./hc-shadows-audiobook-ta.json?v=322']
        .map(asset=>cache.add(new Request(asset,{cache:'reload'}))));
    }catch(e){}
    await self.skipWaiting();
  })());
});

// Explicit activation when the user taps "Tap to Refresh" in the update banner.
self.addEventListener('message',event=>{
  if(event.data && event.data.type==='SKIP_WAITING'){
    self.skipWaiting();
  }
});

self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    const keys=await caches.keys();
    for(const key of keys){
      // Delete all older heartclear-* app caches while preserving MEDIA_CACHE and active APP_CACHE.
      if(key.startsWith('heartclear-') && key!==APP_CACHE && key!==MEDIA_CACHE) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});

async function cachedMediaResponse(request,cached){
  if(!cached)return null;

  const range=request.headers.get('range');
  if(!range || cached.type==='opaque') return cached;

  try{
    const match=/bytes=(\d+)-(\d*)/.exec(range);
    if(!match)return cached;

    const buffer=await cached.clone().arrayBuffer();
    const start=Number(match[1]);
    const end=match[2] ? Math.min(Number(match[2]),buffer.byteLength-1) : buffer.byteLength-1;

    if(start>=buffer.byteLength || end<start){
      return new Response(null,{status:416,statusText:'Range Not Satisfiable',
        headers:{'Content-Range':`bytes */${buffer.byteLength}`,'Accept-Ranges':'bytes'}});
    }

    const headers=new Headers(cached.headers);
    // Cached response bytes are decoded, so remove representation headers incompatible with a byte slice.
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
  }catch(e){
    return cached;
  }
}

self.addEventListener('fetch',event=>{
  const request=event.request;
  if(request.method!=='GET')return; // Never intercept unrelated writes or POSTs.
  // Let external MP4/WebM streams use native browser HTTP Range caching; never touch heartclear-media-v1.
  if(request.destination==='video')return;
  // Never intercept Supabase Auth API traffic in the Service Worker.
  if(request.url.includes('.supabase.co/'))return;

  if(request.mode==='navigate'){
    event.respondWith((async()=>{
      try{
        const response=await fetch(request,{cache:'no-store'});
        if(response.ok){
          try{
            const cache=await caches.open(APP_CACHE);
            // Cache the book at its own URL, not as the offline home page.
            const scope=new URL(self.registration.scope);
            const page=new URL(request.url);
            if(page.origin===scope.origin && page.pathname.startsWith(scope.pathname)){
              const key=(page.pathname===scope.pathname||page.pathname===scope.pathname+'index.html')?'./index.html':request;
              await cache.put(key,response.clone());
            }
          }catch(e){}
        }
        return response;
      }catch(e){
        let fallback=null;
        try{
          const cache=await caches.open(APP_CACHE);
          const page=new URL(request.url);
          const scope=new URL(self.registration.scope);
          if(page.origin===scope.origin && page.pathname===scope.pathname+'human-knowledge/ali-letter-31.html'){
            fallback=await cache.match('./human-knowledge/ali-letter-31.html');
            // Show an honest unavailable message if the optional first download failed.
            if(!fallback)return new Response('Letter 31 is not saved offline yet. Open it once with an internet connection.',{
              status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}
            });
          }
          if(page.origin===scope.origin && page.pathname.startsWith(scope.pathname) && /\/books\/(?:human-when-you-are-alone(?:-tamil)?|shadows-of-truth-sinhala|shadows-of-truth-reader)\.html$/.test(page.pathname)){
            fallback=await cache.match(request);
          }
          if(!fallback)fallback=await cache.match('./index.html');
        }catch(e){}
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

    const coreShell=isCoreAppShellRequest(request.url);
    try{
      // Network-first for core app-shell assets; keep offline fallback fresh in APP_CACHE without touching MEDIA_CACHE.
      const response=coreShell ? await fetch(request,{cache:'no-store'}) : await fetch(request);
      if(coreShell && response.ok){
        try{const cache=await caches.open(APP_CACHE);await cache.put(request,response.clone())}catch(_){}
      }
      return response;
    }catch(e){
      try{
        const appCache=await caches.open(APP_CACHE);
        const cachedShell=await appCache.match(request);
        if(cachedShell)return cachedShell;
      }catch(_){}
      return (await caches.match(request)) || new Response('',{status:504});
    }
  })());
});
