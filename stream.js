const size=243417611,chunk=4000000;
self.oninstall=()=>self.skipWaiting();
self.onactivate=e=>e.waitUntil(self.clients.claim());
self.onfetch=e=>{
 if(e.request.url!==new URL('Ghaf_Web.mp4',self.registration.scope).href)return;
 e.respondWith(video(e.request))
};
async function video(req){
 const r=/^bytes=(\d+)-(\d*)$/.exec(req.headers.get('range')||'');
 let pos=r?+r[1]:0,end=r&&r[2]?Math.min(+r[2],size-1):size-1;
 if(pos>end)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size}});
 const headers={'Content-Type':'video/mp4','Accept-Ranges':'bytes','Content-Length':String(end-pos+1)};
 if(r)headers['Content-Range']='bytes '+pos+'-'+end+'/'+size;
 let abort=new AbortController();
 const body=new ReadableStream({
 async pull(c){
 const n=Math.floor(pos/chunk),offset=pos%chunk;
 const res=await fetch('ghaf-'+String(n).padStart(2,'0')+'.bin',{signal:abort.signal});
 if(!res.ok)throw Error('Missing part '+n);
 const data=new Uint8Array(await res.arrayBuffer());
 if(data.length!==Math.min(chunk,size-n*chunk))throw Error('Incomplete part');
 const buf=data.subarray(offset,offset+end-pos+1);
 pos+=buf.length;c.enqueue(buf);if(pos>end)c.close();
 },cancel(){abort.abort()}
 });
 return new Response(req.method==='HEAD'?null:body,{status:r?206:200,headers})
}
