/* Espace coach : garde la page sur le téléphone pour l'ouvrir vite. Aucune donnée de client n'est gardée ici. */
const BOITE='espace-coach',PAGE=new URL('./',self.location).href;
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(BOITE).then(c=>c.addAll(['./','manifest.webmanifest','icone-192.png'].map(u=>new Request(u,{cache:'no-cache'})))))});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const q=e.request,u=q.url.split(/[?#]/)[0];if(q.method!='GET'||!u.startsWith(PAGE))return;const page=u==PAGE||u==PAGE+'index.html',cle=page?PAGE:u;
 const net=fetch(q.url,{cache:'no-cache'}).then(async r=>{if(r.ok)await(await caches.open(BOITE)).put(cle,r.clone());return r});e.waitUntil(net.catch(()=>{}));
 e.respondWith(Promise.race([net,new Promise((_,non)=>setTimeout(non,4000))]).catch(async()=>await(await caches.open(BOITE)).match(cle)||net))});
