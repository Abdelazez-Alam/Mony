'use strict';
/* حفظ ملفات التطبيق ليعمل دون إنترنت. يعرض النسخة المحفوظة فورًا، ويجلب الأحدث في الخلفية إن وُجد اتصال. */
const C='mashroa-v5',url=f=>new URL(f,self.location).href,HOME=url('./'),INDEX=url('index.html'),APP=url('app.js'),
FILES=[HOME,...['app.js','manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable.png'].map(url)];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(FILES.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
/* لا نحذف إلا مخازن هذا التطبيق: النطاق github.io قد تشاركه صفحات أخرى */
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('mashroa-')&&n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;const u=new URL(e.request.url);u.search=u.hash='';const k=u.href===INDEX?HOME:u.href;if(!FILES.includes(k))return;
const old=caches.open(C).then(c=>c.match(k)),
net=old.then(async o=>{const before=o&&(k===HOME||k===APP)?await o.clone().text():null,r=await fetch(k,{cache:'no-cache'});
if(r.ok&&!r.redirected){const changed=before!==null&&before!==await r.clone().text();await(await caches.open(C)).put(k,r.clone());
if(changed){const c=await self.clients.get(e.resultingClientId||e.clientId);c&&c.postMessage('updated')}}return r});
e.waitUntil(net.catch(()=>{}));
e.respondWith(old.then(o=>o?o.clone():net.then(r=>r.clone())))});
