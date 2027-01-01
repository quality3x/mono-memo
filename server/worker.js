// Optional private backup endpoint for Cloudflare Workers + KV.
// One installation belongs to one user. Set BACKUP_TOKEN as a Worker secret.
export default {
 async fetch(request, env) {
  const origin=request.headers.get('Origin')
  const headers={'Content-Type':'application/json','Cache-Control':'no-store','Vary':'Origin'}
  if(origin&&origin!==env.ALLOWED_ORIGIN)return new Response('{"error":"Origin denied"}',{status:403,headers})
  if(origin)Object.assign(headers,{'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Methods':'GET, PUT, OPTIONS','Access-Control-Allow-Headers':'Authorization, Content-Type'})
  const reply=(status,data)=>new Response(JSON.stringify(data),{status,headers})
  if(new URL(request.url).pathname!=='/backup')return reply(404,{error:'Not found'})
  if(request.method==='OPTIONS')return new Response(null,{status:204,headers})
  if(!env.BACKUP_TOKEN||!env.BACKUPS)return reply(503,{error:'Server not configured'})
  if(request.headers.get('Authorization')!=='Bearer '+env.BACKUP_TOKEN)return reply(401,{error:'Sign in required'})
  if(request.method==='GET'){
   const data=await env.BACKUPS.get('backup')
   return data?new Response(data,{headers}):reply(404,{error:'No backup yet'})
  }
  if(request.method!=='PUT')return reply(405,{error:'Method not allowed'})
  if(!request.headers.get('Content-Type')?.startsWith('application/json'))return reply(415,{error:'JSON required'})
  const limit=8*1024*1024,reader=request.body?.getReader(),chunks=[]
  let total=0
  if(!reader)return reply(400,{error:'Empty body'})
  while(true){const {done,value}=await reader.read();if(done)break;total+=value.length;if(total>limit){await reader.cancel();return reply(413,{error:'8 MB limit'})}chunks.push(value)}
  let data
  try{data=JSON.parse(await new Blob(chunks).text())}catch{return reply(400,{error:'Invalid JSON'})}
  if(!['きみへのメモ','Mono Memo'].includes(data?.app)||data.schema!==1||!Array.isArray(data.notes)||!data.preferences||typeof data.preferences!=='object')return reply(400,{error:'Invalid backup'})
  await env.BACKUPS.put('backup',JSON.stringify(data))
  return reply(200,{saved:true})
 }
}
