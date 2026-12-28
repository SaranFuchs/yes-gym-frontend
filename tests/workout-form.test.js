import test from 'node:test'
import assert from 'node:assert/strict'
import {workoutPayload,todayIn,statusLabel} from '../src/components/workout/workoutForm.js'
import {pendingKey} from '../src/utils/pendingWorkouts.js'
test('workout edits omit authoritative snapshots and preserve blanks, zero and slot identity',()=>{
  const payload=workoutPayload({completionDate:'2026-12-28',notes:'',exercises:[{exerciseId:'exercise',slotId:'slot',exerciseName:'Press',targetSnapshot:{targetSets:3},previous:{},sets:[{setNumber:1,reps:0,loadKg:0},{setNumber:2,reps:null,loadKg:null}],notes:'Actual'}]})
  assert.deepEqual(payload,{completionDate:'2026-12-28',notes:'',exercises:[{exerciseId:'exercise',slotId:'slot',sets:[{reps:0,loadKg:0},{reps:null,loadKg:null}],notes:'Actual'}]})
})
test('pending keys isolate owner, gym and draft identities',()=>{
  const one=pendingKey('owner','gym','draft')
  assert.notEqual(one,pendingKey('other','gym','draft'))
  assert.notEqual(one,pendingKey('owner','other','draft'))
  assert.notEqual(one,pendingKey('owner','gym','other'))
  assert.match(todayIn('Asia/Bangkok'),/^\d{4}-\d{2}-\d{2}$/)
  assert.equal(statusLabel('MAINTAIN'),'Maintain')
})
