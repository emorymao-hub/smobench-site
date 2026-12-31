const BASE="/smobench-site/";
const T={html:'text/html; charset=utf-8',js:'text/javascript',mjs:'text/javascript',css:'text/css',json:'application/json',ipynb:'application/json',svg:'image/svg+xml',png:'image/png',jpg:'image/jpeg',webp:'image/webp',woff2:'font/woff2',ico:'image/x-icon',csv:'text/csv',txt:'text/plain',xml:'application/xml'};
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
const db=()=>new Promise((r,j)=>{const q=indexedDB.open('lock:'+BASE+':cca89ec6d6ad692b95b0cbafb7a6add9',1);q.onupgradeneeded=()=>q.result.createObjectStore('k');q.onsuccess=()=>r(q.result);q.onerror=()=>j(q.error)});
const keys=async()=>{const d=await db();return new Promise(r=>{const q=d.transaction('k').objectStore('k').get('k');q.onsuccess=()=>{d.close();r(q.result)};q.onerror=()=>{d.close();r(null)}})};
const load=async(k,f)=>{const h=[...new Uint8Array(await crypto.subtle.sign('HMAC',k.mac,new TextEncoder().encode(f)))].map(x=>x.toString(16).padStart(2,'0')).join('');
  const r=await fetch(BASE+'enc/'+h);if(!r.ok)return null;const b=new Uint8Array(await r.arrayBuffer());return crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},k.aes,b.slice(12))};
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||!u.pathname.startsWith(BASE))return;
  let f=decodeURIComponent(u.pathname.slice(BASE.length));if(f==='sw.js'||f.startsWith('enc/'))return;
  e.respondWith((async()=>{const k=await keys();if(!k)return fetch(e.request);if(f===''||f.endsWith('/'))f+='index.html';
    try{let b=await load(k,f);if(b)return new Response(b,{headers:{'Content-Type':T[f.split('.').pop().toLowerCase()]||'application/octet-stream','Cache-Control':'no-store'}});
      if(!f.split('/').pop().includes('.')&&await load(k,f+'/index.html'))return Response.redirect(u.origin+u.pathname+'/'+u.search,302);
      b=await load(k,'404.html');return new Response(b||'Not found',{status:404,headers:{'Content-Type':b?T.html:'text/plain'}})}
    catch{return fetch(e.request)}})())});
