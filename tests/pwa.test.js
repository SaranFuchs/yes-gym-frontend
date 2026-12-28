import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {requestKind,contentAllowed,publicFiles} from '../scripts/pwa-worker.js'
const origin='https://yes-gym.example.test',allowed=[...publicFiles,'/assets/index-test.js']
const r=(path,method='GET',mode='cors')=>({url:origin+path,method,mode})
test('only exact allowlisted public assets can use CacheStorage; token routes, API, exports and writes bypass',()=>{
  for(const path of ['/api/v1/me/export','/api/v1/me/dashboard','/api','/register','/verify-email','/reset-password','/assets/index-test.js?token=x','/assets/other.js','/dashboard?token=x'])assert.equal(requestKind(r(path),origin,allowed),'bypass',path)
  assert.equal(requestKind(r('/dashboard','GET','navigate'),origin,allowed),'navigation')
  assert.equal(requestKind(r('/assets/index-test.js'),origin,allowed),'public')
  assert.equal(requestKind(r('/assets/index-test.js','POST'),origin,allowed),'bypass')
  assert.equal(requestKind({url:'https://foreign.example.test/icon-192.png',method:'GET'},origin,allowed),'bypass')
  assert.equal(contentAllowed('/assets/index-test.js',new Response('{}',{headers:{'content-type':'application/json'}})),false)
  assert.equal(contentAllowed('/assets/index-test.js',new Response('export {}',{headers:{'content-type':'text/javascript'}})),true)
})
test('manifest only references real public PNGs, including maskable icon sizes',()=>{
  const m=JSON.parse(readFileSync(new URL('../public/manifest.webmanifest',import.meta.url)))
  assert.equal(m.scope,'/');assert.equal(m.start_url,'/');assert.equal(m.display,'standalone')
  for(const i of m.icons){
    const png=readFileSync(new URL('../public'+i.src,import.meta.url))
    assert.equal(png.readUInt32BE(16),Number(i.sizes.split('x')[0]))
    assert.equal(png.readUInt32BE(20),Number(i.sizes.split('x')[1]))
    assert.match(i.purpose,/maskable/)
  }
})
