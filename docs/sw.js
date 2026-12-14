// 仅保存本路径的公开首页和应用图标，始终优先联网。
const root=self.registration.scope, cacheName='qiry-50-'+root;
const index=root+'index.html';
const files=['icon-192.png','icon-512.png','ridge.svg','manifest.webmanifest'].map(n=>root+n);
async function load(url){
  const cache=await caches.open(cacheName);
  try {
    const res=await fetch(url,{cache:'no-cache'});
    if (res.ok && (url!==index || await res.clone().text().then(t=>(t.includes('id="app50"')||t.includes('id="app45"')) && !t.includes('data-private="true"')))){
      await cache.put(url,res.clone());
    }
    return res;
  }catch(error){return await cache.match(url)||Response.error()}
}
self.oninstall=e=>e.waitUntil(Promise.all([index,...files].map(load)).then(()=>self.skipWaiting()));
self.onactivate=e=>e.waitUntil(self.clients.claim());
self.onfetch=e=>{
  if(e.request.method!=='GET')return;
  const u=new URL(e.request.url);u.hash='';u.search='';
  if(u.href===root||u.href===index)e.respondWith(load(index));
  else if(files.includes(u.href))e.respondWith(load(u.href));
};
