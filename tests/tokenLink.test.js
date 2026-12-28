import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readLinkToken} from '../src/utils/tokenLink.js'
test('fragments and query links are parsed without needing storage',()=>{
  assert.equal(readLinkToken({hash:'#token=synthetic',search:''}),'synthetic')
  assert.equal(readLinkToken({hash:'',search:'?token=other'}),'other')
  assert.equal(readLinkToken({hash:'',search:''}),null)
})
