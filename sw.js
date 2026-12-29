/* Garde l'application sur le téléphone : le réseau d'abord, la copie si le réseau ne répond pas en 1,5 seconde.
   Les échanges avec la feuille du coach ne passent jamais par ici. */
const BOITE='application',PAGE=new URL('./',self.location).href,COACH=PAGE+'coach/'; // le côté coach a son propre gardien (coach/sw.js) : rien ne se mélange
const aNous=u=>u.startsWith(PAGE)&&!u.startsWith(COACH);
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(BOITE).then(c=>c.addAll(['./','manifest.webmanifest','icone-192.png'].map(u=>new Request(u,{cache:'no-cache'})))))});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!='GET'||u.origin!=location.origin||!aNous(u.href))return;
 const page=u.href.split(/[?#]/)[0]==PAGE||u.pathname.endsWith('/index.html'),cle=page?PAGE:q.url;
 if(q.mode=='navigate'&&!page)return;
 const copie=()=>caches.open(BOITE).then(c=>c.match(cle));
 const net=fetch(q.url,{cache:'no-cache'}).then(async r=>{if(r.ok){const c=await caches.open(BOITE);await c.put(cle,r.clone())}return r});
 e.waitUntil(net.catch(()=>{}));
 e.respondWith(Promise.race([net,new Promise((_,non)=>setTimeout(non,1500))]).catch(async()=>await copie()||net))});
/* Rappel du jour : affiché même si l'application est fermée. On touche, l'application s'ouvre et montre le rappel (ouvre). */
/* Les 10 derniers messages sont gardés sur le téléphone, pour la cloche de l'application. */
const MSG=PAGE+'messages.json',lireM=()=>caches.open('messages').then(c=>c.match(MSG)).then(r=>r?r.json():[]);
const garderM=async l=>{await (await caches.open('messages')).put(MSG,new Response(JSON.stringify(l.slice(0,10))));(await self.clients.matchAll({type:'window',includeUncontrolled:true})).forEach(c=>aNous(c.url)&&c.postMessage('messages'))};
self.addEventListener('push',e=>{const t=Date.now();let m='Il te reste quelque chose à noter aujourd’hui.';try{m=e.data.text()||m}catch{}
 e.waitUntil(lireM().then(l=>garderM([{t,m},...l])).catch(()=>{}).then(()=>self.registration.showNotification('CN Coaching',{body:m,icon:'icone-192.png',tag:/^Ton coach a changé/.test(m)?'programme':/^C’est activé/.test(m)?'essai':/rendez-vous/i.test(m)?'rdv':'rappel',renotify:true,lang:'fr',data:{t}})))});
self.addEventListener('notificationclick',e=>{const t=e.notification.data?.t;e.notification.close();e.waitUntil(lireM().then(l=>garderM(l.map(x=>x.t==t?{...x,lu:1,ouvre:Date.now()}:x))).catch(()=>{}));e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{const c=l.find(c=>aNous(c.url));return c?c.focus():self.clients.openWindow(PAGE+'?cote=client')}))});
