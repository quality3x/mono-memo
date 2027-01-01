const version='2.2.0'
const base=self.registration.scope
const prefix='mono-memo:'+base+':'
const name=prefix+version
const url=file=>new URL(file,base).href
const page=url('index.html')
const files=['manifest.webmanifest','icons/192.png','icons/512.png','icons/apple.png','icons/maskable.png'].map(url)

self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(name)
 const response=await fetch(page,{cache:'reload'})
 if(!response.ok||!(await response.clone().text()).includes('const releases = [{"version":"'+version+'"'))throw Error('Incomplete release')
 await cache.addAll(files.map(src=>new Request(src,{cache:'reload'})))
 await cache.put(page,response)
 await self.skipWaiting()
})()))

self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==name)await caches.delete(key)
 await self.clients.claim()
})()))

async function navigate(request){
 const cache=await caches.open(name)
 const controller=new AbortController()
 const timer=setTimeout(()=>controller.abort(),4000)
 try{
  const response=await fetch(request,{signal:controller.signal,cache:'no-cache'})
  if(response.ok&&!response.redirected&&response.headers.get('content-type')?.includes('text/html'))return response
 }catch{}finally{clearTimeout(timer)}
 return await cache.match(page)||fetch(request)
}
self.addEventListener('fetch',event=>{
 const request=event.request
 if(request.method!=='GET')return
 const u=new URL(request.url)
 u.search=''
 if(request.mode==='navigate'&&(u.href===base||u.href===page)){
  event.respondWith(navigate(request))
 }else if(files.includes(u.href)){
  event.respondWith(caches.open(name).then(async cache=>await cache.match(u.href)||fetch(request)))
 }
})
