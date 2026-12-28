let csrfToken = null
let unauthorizedHandler = null
export function setSessionCsrf(token) { csrfToken = token ?? null }
export function onUnauthorized(handler) { unauthorizedHandler = handler; return () => { if (unauthorizedHandler===handler) unauthorizedHandler=null } }
export class ApiError extends Error {
  constructor(message, status=0, code='NETWORK_ERROR', fields, requestId) {
    super(message); this.status=status; this.code=code; this.fields=fields; this.requestId=requestId
  }
}
export async function api(path, { method='GET', body, version, idempotencyKey, signal, publicRequest=false }={}) {
  if(typeof path!=='string'||!path.startsWith('/')||path.startsWith('//')) throw new Error('API path must be relative.')
  const headers={Accept:'application/json'}
  if(!['GET','HEAD'].includes(method)) {
    headers['Content-Type']='application/json'
    if(!publicRequest&&csrfToken) headers['X-CSRF-Token']=csrfToken
  }
  if(version!==undefined) headers['If-Match']='"'+version+'"'
  if(idempotencyKey) headers['Idempotency-Key']=idempotencyKey
  let response
  try {
    response=await fetch('/api/v1'+path,{method,credentials:'same-origin',cache:'no-store',referrerPolicy:'no-referrer',headers,signal,
      ...(!['GET','HEAD'].includes(method)?{body:JSON.stringify(body??{})}:{})})
  } catch(error) {
    if(error.name==='AbortError') throw error
    throw new ApiError('Connection unavailable. Check your connection and try again.')
  }
  let result
  try { result=await response.json() } catch { throw new ApiError('The service returned an unexpected response. Try again later.',response.status) }
  if(!response.ok) {
    if(response.status===401&&!publicRequest) { setSessionCsrf(null); unauthorizedHandler?.() }
    throw new ApiError(result.error?.message||'Request failed. Please try again.',response.status,result.error?.code,result.error?.fields,result.error?.requestId)
  }
  return result.data
}
export async function downloadExport(){
  let response
  try{response=await fetch('/api/v1/me/export',{credentials:'same-origin',cache:'no-store',referrerPolicy:'no-referrer',headers:{Accept:'application/zip'}})}
  catch{throw new ApiError('Connection unavailable. Check your connection and retry.')}
  if(response.status===401){setSessionCsrf(null);unauthorizedHandler?.()}
  if(!response.ok){
    const result=await response.json().catch(()=>null)
    throw new ApiError(result?.error?.message??'Unable to export data.',response.status,result?.error?.code)
  }
  if(!response.headers.get('content-type')?.startsWith('application/zip'))throw new ApiError('Unexpected export format.')
  const filename=response.headers.get('content-disposition')?.match(/filename="(yes-gym-data-\d{4}-\d{2}-\d{2}\.zip)"/)?.[1]??'yes-gym-data.zip'
  const url=URL.createObjectURL(await response.blob())
  const link=document.createElement('a')
  link.href=url;link.download=filename;document.body.append(link);link.click();link.remove()
  setTimeout(()=>URL.revokeObjectURL(url),60000)
}
