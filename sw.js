/* Garde l'application sur le téléphone : le réseau d'abord, la copie si le réseau ne répond pas en 4 secondes.
   Les échanges avec la feuille du coach ne passent jamais par ici. */
const BOITE='application',PAGE=new URL('./',self.location).href;
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(BOITE).then(c=>c.addAll(['./','manifest.webmanifest','icone-192.png'].map(u=>new Request(u,{cache:'no-cache'})))))});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!='GET'||u.origin!=location.origin||!u.href.startsWith(PAGE))return;
 const page=u.href.split(/[?#]/)[0]==PAGE||u.pathname.endsWith('/index.html'),cle=page?PAGE:q.url;
 if(q.mode=='navigate'&&!page)return;
 const copie=()=>caches.open(BOITE).then(c=>c.match(cle));
 const net=fetch(q.url,{cache:'no-cache'}).then(async r=>{if(r.ok){const c=await caches.open(BOITE);await c.put(cle,r.clone())}return r});
 e.waitUntil(net.catch(()=>{}));
 e.respondWith(Promise.race([net,new Promise((_,non)=>setTimeout(non,4000))]).catch(async()=>await copie()||net))});
/* Rappel du soir : affiché même si l'application est fermée. On touche, l'application s'ouvre. */
self.addEventListener('push',e=>{let m='Il te reste quelque chose à noter aujourd’hui.';try{m=e.data.text()||m}catch{}
 e.waitUntil(self.registration.showNotification('Christian Coaching',{body:m,icon:'icone-192.png',tag:'rappel',renotify:true,lang:'fr'}))});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{const c=l.find(c=>c.url.startsWith(PAGE));return c?c.focus():self.clients.openWindow(PAGE)}))});
