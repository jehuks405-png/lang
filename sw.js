const V='lang6m-faec3bdd',S='lang6m-sound',CORE=["./", "index.html", "app.js", "book.json", "pics.json", "sound.json", "manifest.json", "icon-192.png", "icon-512.png"];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('lang6m-')&&![V,S,'lang6m-font'].includes(x)).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
const keep=async(n,q)=>{const c=await caches.open(n),m=await c.match(q);if(m)return m;const r=await fetch(q);if(r.ok||r.type=='opaque')c.put(q,r.clone()).catch(()=>{});return r};
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!='GET')return;
 if(/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))return e.respondWith(keep('lang6m-font',q));
 if(u.origin!=location.origin)return;
 if(/sound-.*\.bin$/.test(u.pathname))return e.respondWith(keep(S,q));
 e.respondWith(caches.open(V).then(async c=>await c.match(q,{ignoreSearch:true})||(q.mode=='navigate'&&await c.match('index.html'))||fetch(q)))});
