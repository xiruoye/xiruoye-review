// 只接管公开工作台。每次启动校验首页，已有的笔记和旧缓存不做清理。
const root=self.registration.scope, cacheName='qiry-61-'+root
const index=root+'index.html'
const files=['icon-192.png','icon-512.png','ridge.svg','manifest.webmanifest'].map(n=>root+n)
async function load(url){
 let cache
 try{cache=await caches.open(cacheName)}catch{}
 try{
  const res=await fetch(url,{cache:'no-store'})
  if(res.ok && cache){
    const valid=url!==index || await res.clone().text().then(t=>t.includes('id="app61"')&&!t.includes('data-private="true"'))
    if(valid)try{await cache.put(url,res.clone())}catch{}
  }
  if(res.ok || res.status<500)return res
  return (cache&&await cache.match(url))||res
 }catch{return (cache&&await cache.match(url))||Response.error()}
}
self.oninstall=e=>e.waitUntil(self.skipWaiting())
self.onactivate=e=>e.waitUntil(self.clients.claim())
self.onfetch=e=>{
 if(e.request.method!=='GET')return
 const u=new URL(e.request.url);u.hash='';u.search=''
 if(u.href===root||u.href===index)e.respondWith(load(index))
 else if(files.includes(u.href))e.respondWith(load(u.href))
}

