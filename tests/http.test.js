import {test} from 'node:test'
import assert from 'node:assert/strict'
import {api,setSessionCsrf,onUnauthorized,downloadExport} from '../src/api/http.js'
test('requests are same-origin, no-store with memory-only CSRF and version',async()=>{
  const previous=globalThis.fetch
  setSessionCsrf('synthetic-csrf')
  globalThis.fetch=async(url,init)=>{
    assert.equal(url,'/api/v1/me/account')
    assert.equal(init.credentials,'same-origin')
    assert.equal(init.cache,'no-store')
    assert.equal(init.headers['X-CSRF-Token'],'synthetic-csrf')
    assert.equal(init.headers['If-Match'],'"7"')
    assert.equal(init.body,'{"name":"Example"}')
    return Response.json({data:{ok:true}})
  }
  try{assert.deepEqual(await api('/me/account',{method:'PATCH',body:{name:'Example'},version:7}),{ok:true})}
  finally{globalThis.fetch=previous;setSessionCsrf(null)}
})
test('private 401 clears session handler; public invalid login does not',async()=>{
  const previous=globalThis.fetch
  let called=0;const unsubscribe=onUnauthorized(()=>called++)
  globalThis.fetch=async()=>Response.json({error:{code:'AUTH_REQUIRED',message:'Sign in.'}},{status:401})
  try{
    await assert.rejects(api('/auth/login',{method:'POST',body:{},publicRequest:true}),{status:401});assert.equal(called,0)
    await assert.rejects(api('/me/account'),{status:401});assert.equal(called,1)
  }finally{globalThis.fetch=previous;unsubscribe()}
})
test('private export requests no-store ZIP and clears expired sessions without a download',async()=>{
  const previous=globalThis.fetch
  let called=0;const unsubscribe=onUnauthorized(()=>called++)
  globalThis.fetch=async(url,init)=>{
    assert.equal(url,'/api/v1/me/export')
    assert.equal(init.credentials,'same-origin');assert.equal(init.cache,'no-store')
    assert.equal(init.headers.Accept,'application/zip')
    return Response.json({error:{code:'AUTH_REQUIRED',message:'Sign in.'}},{status:401})
  }
  try{await assert.rejects(downloadExport(),{status:401,code:'AUTH_REQUIRED'});assert.equal(called,1)}
  finally{globalThis.fetch=previous;unsubscribe()}
})
