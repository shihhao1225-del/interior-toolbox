// 現場照片標示：讓工地沒訊號也能打開。
// 先用網路拿新版；沒網路、或網路 3 秒內沒回應，就用手機裡存的那份。
const C='genba-photo-v6';
const FILES=['./','./index.html','./manifest.webmanifest','./icon-180.png','./icon-192.png','./icon-512.png','./icon-maskable-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin)return;
  const cached=()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('./index.html'));
  const net=fetch(e.request).then(r=>{if(r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp))}return r});
  e.respondWith(new Promise(res=>{
    let done=false;const go=r=>{if(!done&&r){done=true;res(r)}};
    const t=setTimeout(()=>cached().then(r=>{if(r)go(r)}),3000);
    net.then(r=>{clearTimeout(t);go(r)}).catch(()=>{clearTimeout(t);cached().then(r=>go(r||Response.error()))});
  }));
});
