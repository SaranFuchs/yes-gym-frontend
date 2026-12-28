import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
export const publicFiles=['/offline.html','/manifest.webmanifest','/favicon.svg','/icon-192.png','/icon-512.png','/apple-touch-icon.png']
export function requestKind(request,origin,allowed){
  if(request.method!=='GET')return 'bypass'
  const url=new URL(request.url)
  if(url.origin!==origin||url.search||url.hash||/^\/api(?:\/|$)/i.test(url.pathname)||/^\/(?:register|verify-email|reset-password|forgot-password)(?:\/|$)/i.test(url.pathname))return 'bypass'
  if(request.mode==='navigate')return 'navigation'
  return allowed.includes(url.pathname)?'public':'bypass'
}
export function contentAllowed(path,response){
  if(!response.ok||response.redirected)return false
  const mime=response.headers.get('content-type')??''
  if(path.endsWith('.js'))return /javascript|ecmascript/i.test(mime)
  if(path.endsWith('.css'))return mime.includes('text/css')
  if(path.endsWith('.png'))return mime.includes('image/png')
  if(path.endsWith('.svg'))return mime.includes('image/svg+xml')
  if(path.endsWith('.webmanifest'))return /manifest\+json|application\/json/i.test(mime)
  if(path==='/offline.html')return mime.includes('text/html')
  return false
}
export function pwaPlugin(){
  return {name:'yes-gym-pwa',apply:'build',generateBundle(_options,bundle){
    const paths=Object.keys(bundle).filter(p=>/^assets\/[\w.-]+\.(?:js|css|png|svg)$/.test(p)).map(p=>'/'+p).sort()
    const allowed=[...publicFiles,...paths]
    const hash=createHash('sha256').update(JSON.stringify(allowed)).update(requestKind.toString()).update(contentAllowed.toString())
    for(const p of publicFiles)hash.update(readFileSync(new URL('../public'+p,import.meta.url)))
    const source=`
const PREFIX='yes-gym-static-';
const CACHE=PREFIX+${JSON.stringify(hash.digest('hex').slice(0,16))};
const ALLOWED=${JSON.stringify(allowed)};
const requestKind=${requestKind.toString()};
const contentAllowed=${contentAllowed.toString()};
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  for(const path of ALLOWED){
    const response=await fetch(path,{credentials:'omit',cache:'reload',redirect:'error'});
    if(!contentAllowed(path,response))throw new Error('Unexpected static asset type');
    if(path==='/offline.html'&&!(await response.clone().text()).includes('public-offline-shell'))throw new Error('Unexpected offline shell');
    await cache.put(path,response);
  }
  await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const key of await caches.keys())if(key.startsWith(PREFIX)&&key!==CACHE)await caches.delete(key);
  await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
  const kind=requestKind(event.request,self.location.origin,ALLOWED);
  if(kind==='navigation'){event.respondWith(fetch(event.request).catch(async()=>{const cache=await caches.open(CACHE);return (await cache.match('/offline.html'))||Response.error()}));}
  else if(kind==='public'){event.respondWith((async()=>{const cache=await caches.open(CACHE);return (await cache.match(new URL(event.request.url).pathname))||fetch(event.request)})());}
});
`
    this.emitFile({type:'asset',fileName:'sw.js',source})
  }}
}
