/* Côté coach : garde la page sur le téléphone pour l'ouvrir vite. Aucune donnée de client n'est gardée ici. */
const BOITE='espace-coach',PAGE=new URL('./',self.location).href;
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(BOITE).then(c=>c.addAll(['./'].map(u=>new Request(u,{cache:'no-cache'})))))});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const q=e.request,u=q.url.split(/[?#]/)[0];if(q.method!='GET'||!u.startsWith(PAGE))return;const page=u==PAGE||u==PAGE+'index.html',cle=page?PAGE:u;
 const net=fetch(q.url,{cache:'no-cache'}).then(async r=>{if(r.ok)await(await caches.open(BOITE)).put(cle,r.clone());return r});e.waitUntil(net.catch(()=>{}));
 e.respondWith(Promise.race([net,new Promise((_,non)=>setTimeout(non,4000))]).catch(async()=>await(await caches.open(BOITE)).match(cle)||net))});
/* L'autre coach a écrit, ou un client a envoyé quelque chose : affiché même si l'application est fermée. On touche : les messages, ou l'accueil. Une notification de client n'en remplace jamais une autre. */
self.addEventListener('push',e=>{let m='Tu as un message.';try{m=e.data.text()||m}catch{}
 e.waitUntil(Promise.all([self.registration.showNotification('CN Coaching, côté coach',{body:m,icon:'../icone-192.png',tag:/ t’a écrit/.test(m)?'message':/^C’est activé/.test(m)?'essai':'client'+Date.now(),renotify:true,lang:'fr',data:{msg:/ t’a écrit/.test(m)}}),self.clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>l.forEach(c=>c.url.startsWith(PAGE)&&c.postMessage('nouveau')))]))});
self.addEventListener('notificationclick',e=>{const g=e.notification.data?.msg!==false;e.notification.close();e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{const c=l.find(c=>c.url.startsWith(PAGE));if(c){c.postMessage(g?'messages':'nouveau');return c.focus()}return self.clients.openWindow(PAGE+(g?'#messages':''))}))});
