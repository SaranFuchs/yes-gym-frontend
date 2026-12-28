import {useState} from 'react'
import {useApiData} from '../../hooks/useApiData'
import {LoadingState,ErrorState} from '../common/States'
import {fromKg,loadUnit} from '../../utils/units'
import {ProgressChart,RangeSelect,PointSelect,DataTable} from './ProgressChart'
import styles from './ProgressChart.module.css'
const display=(v,decimals=0)=>v==null?'—':Number(v).toFixed(decimals)
export function TrackingAnalytics({units,revision}){
  const [range,setRange]=useState('30d')
  return <section className="page-stack"><h2>Measurement and intake history</h2><div className="card"><RangeSelect value={range} onChange={setRange}/></div><TrackingGraphs key={range+':'+revision} units={units} range={range}/></section>
}
function TrackingGraphs({range,units}){
  const weight=useApiData('/me/progress/bodyweight?range='+range),calories=useApiData('/me/progress/calories?range='+range)
  const [selectedDate,setSelectedDate]=useState(null)
  if(weight.error||calories.error)return <ErrorState message={weight.error||calories.error} onRetry={()=>{weight.reload();calories.reload()}}/>
  if(weight.loading||calories.loading)return <LoadingState/>
  const w=weight.data,c=calories.data
  const convert=v=>v==null?null:fromKg(v,units),unit=loadUnit(units)
  const wd=v=>v==null?'—':display(convert(v),1)+' '+unit
  const wpoint=w.points.find(p=>p.date===selectedDate),cpoint=c.points.find(p=>p.date===selectedDate)
  const select=p=>setSelectedDate(p?.date??null)
  return <>
    <section className="card form-stack"><h3>Bodyweight ({unit})</h3><dl className={styles.summaryGrid}>
      <div><dt>First recorded</dt><dd>{wd(w.summary.first?.weightKg)}</dd><dt>{w.summary.first?.date}</dt></div>
      <div><dt>Latest recorded</dt><dd>{wd(w.summary.last?.weightKg)}</dd><dt>{w.summary.last?.date}</dt></div>
      <div><dt>Change in range</dt><dd>{w.summary.changeKg==null?'Unavailable':(w.summary.changeKg>0?'+':'')+wd(w.summary.changeKg)}</dd></div>
    </dl>
    <ProgressChart points={w.points} start={w.start} end={w.end} label="Bodyweight and seven-day mean" unit={unit} selected={wpoint} onSelect={select} series={[
      {name:'Actual measurement',color:'#a6202a',value:p=>convert(p.weightKg),breakGaps:true},
      {name:'7-day mean',color:'#315a87',value:p=>convert(p.rollingMeanKg),markers:false,breakGaps:true}]} format={v=>display(v,1)}/>
    <PointSelect points={w.points} value={wpoint} onChange={select} label="Inspect date" describe={p=>p.date}/>
    {wpoint&&<div className={styles.point}><strong>{wpoint.date}</strong><p>Actual: {wd(wpoint.weightKg)} · Mean: {wd(wpoint.rollingMeanKg)} ({wpoint.rollingCount} {wpoint.rollingCount===1?'reading':'readings'})</p></div>}
    <DataTable rows={w.points} columns={[{name:'Date',value:p=>p.date},{name:'Actual',value:p=>wd(p.weightKg)},{name:'7-day mean',value:p=>wd(p.rollingMeanKg)},{name:'Readings',value:p=>p.rollingCount}]}/>
    </section>
    <section className="card form-stack"><h3>Recorded intake (kcal/day)</h3><dl className={styles.summaryGrid}><div><dt>Complete days</dt><dd>{c.summary.completeDays}</dd></div><div><dt>Complete-day average</dt><dd>{display(c.summary.averageKcal)}{c.summary.averageKcal!=null?' kcal/day':''}</dd></div></dl>
      <p className="muted">Incomplete days are shown separately and excluded from the average. Missing intake is unknown.</p>
      <ProgressChart points={c.points} start={c.start} end={c.end} label="Recorded intake and historical targets" unit="kcal/day" selected={cpoint} onSelect={select} series={[
        {name:'Complete log',color:'#315a87',value:p=>p.complete?p.actualKcal:null,breakGaps:true},
        {name:'Incomplete log',color:'#315a87',value:p=>p.complete?null:p.actualKcal,hollow:true,markersOnly:true},
        {name:'Accepted maintenance',color:'#5e6670',value:p=>p.maintenanceKcal,step:true,markers:false,dashed:true},
        {name:'Selected target',color:'#9a641c',value:p=>p.targetKcal,step:true,markers:false}]} />
      <PointSelect points={c.points} value={cpoint} onChange={select} label="Inspect date" describe={p=>p.date}/>
      {cpoint&&<div className={styles.point}><strong>{cpoint.date}</strong><p>Recorded: {display(cpoint.actualKcal)} kcal · {cpoint.actualKcal==null?'No entries':cpoint.complete?'Complete':'Incomplete'}</p><p>Maintenance: {display(cpoint.maintenanceKcal)}{cpoint.maintenanceEffectiveDate?' (effective '+cpoint.maintenanceEffectiveDate+')':''} · Target: {display(cpoint.targetKcal)}{cpoint.targetEffectiveDate?' (effective '+cpoint.targetEffectiveDate+')':''}</p></div>}
      <DataTable rows={c.points} columns={[{name:'Date',value:p=>p.date},{name:'Recorded kcal',value:p=>display(p.actualKcal)},{name:'Log',value:p=>p.actualKcal==null?'Missing':p.complete?'Complete':'Incomplete'},{name:'Maintenance',value:p=>display(p.maintenanceKcal)},{name:'Target',value:p=>display(p.targetKcal)}]}/>
    </section>
  </>
}
