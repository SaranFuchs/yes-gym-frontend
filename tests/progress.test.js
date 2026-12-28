import test from 'node:test'
import assert from 'node:assert/strict'
import {calendarX,seriesPath} from '../src/components/progress/chartMath.js'
test('calendar axis respects real irregular date distances and shared alignment',()=>{
  assert.equal(calendarX('2026-12-02','2026-12-01','2026-12-11'),.1)
  assert.equal(calendarX('2026-12-01','2026-12-01','2026-12-01'),.5)
})
test('graph paths break on missing data and sparse gaps, targets step without interpolation',()=>{
  const points=[{date:'2026-12-01',v:5},{date:'2026-12-02',v:null},{date:'2026-12-03',v:7},{date:'2026-12-05',v:9}]
  const x=p=>Number(p.date.slice(-2)),y=v=>v
  assert.equal(seriesPath(points,p=>p.v,x,y,{breakGaps:true}),'M1 5 M3 7 M5 9')
  assert.equal(seriesPath([points[0],points[2]],p=>p.v,x,y,{step:true}),'M1 5 H3 V7')
})
test('a cleared historical line ends at its effective date',()=>{
  const points=[{date:'2026-12-01',v:5},{date:'2026-12-02',v:null},{date:'2026-12-03',v:7}]
  assert.equal(seriesPath(points,p=>p.v,p=>Number(p.date.slice(-2)),v=>v,{step:true}),'M1 5 H2 M3 7')
})
