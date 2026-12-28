import {test} from 'node:test'
import assert from 'node:assert/strict'
import {returnPath} from '../src/utils/returnPath.js'
test('return only to a recognized same-origin private route without secrets',()=>{
  assert.equal(returnPath('/workout/123/history?range=7d'),'/workout/123/history?range=7d')
  for(const path of ['https://foreign.test','//foreign.test','/\\foreign.test','/register?token=x','/dashboard?token=x','/dashboard/../login'])assert.equal(returnPath(path),'/dashboard')
})
