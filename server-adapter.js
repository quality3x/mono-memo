// Optional server integration. No network request occurs until a caller invokes it.
// Expected API: GET/PUT /backup, JSON body, authenticated with a private bearer token.
// Keep tokens in memory. Never put service-role keys in this client.
export function createBackupClient(baseURL, getToken) {
 const base=new URL(baseURL)
 if(base.protocol!=='https:')throw new Error('HTTPS is required')
 async function request(method, data){
  const token=await getToken()
  if(!token)throw new Error('Sign in first')
  const response=await fetch(new URL('backup',base.href.endsWith('/')?base:base.href+'/'),{
   method,signal:AbortSignal.timeout(30000),headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},
   ...(data?{body:JSON.stringify(data)}:{})
  })
  if(!response.ok)throw new Error('Backup service returned '+response.status)
  return response.status===204?null:response.json()
 }
 return {download:()=>request('GET'),upload:data=>request('PUT',data)}
}
