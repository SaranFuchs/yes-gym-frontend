import test from 'node:test'
import assert from 'node:assert/strict'
import {numericOrNull,canonicalWeight,createRequestKeyState} from '../src/utils/trackingForm.js'
import {fromKg} from '../src/utils/units.js'
test('numeric blank is not a fabricated zero',()=>{
  assert.equal(numericOrNull(''),null)
  assert.equal(numericOrNull('0'),0)
  assert.equal(numericOrNull('12.3'),12.3)
})
test('an unchanged imperial weight field preserves canonical kilograms',()=>{
  const row={weightKg:75.123}
  assert.equal(canonicalWeight(row,String(fromKg(row.weightKg,'imperial')),'imperial'),row.weightKg)
  assert.equal(canonicalWeight(row,'76','metric'),76)
})
test('an acknowledged create clears its idempotency key, permitting intentional identical entries',()=>{
  let n=0
  const state=createRequestKeyState(()=>String(++n))
  const body={foodName:'Example',calories:0}
  assert.equal(state.get(body),'1')
  assert.equal(state.get(body),'1')
  state.clear()
  assert.equal(state.get(body),'2')
  assert.equal(state.get({...body,calories:100}),'3')
})
