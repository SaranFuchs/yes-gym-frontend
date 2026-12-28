import {test} from 'node:test'
import assert from 'node:assert/strict'
import {toKg,fromKg,toCm,fromCm} from '../src/utils/units.js'
test('unit conversions use canonical factors and retain blank display',()=>{
  assert.equal(toKg(100,'imperial'),45.359)
  assert.equal(toCm(70,'imperial'),177.8)
  assert.equal(fromKg(null,'imperial'),'')
  assert.equal(fromCm(null,'metric'),'')
  assert.equal(toKg(fromKg(42.5,'imperial'),'imperial'),42.5)
})
