import {useState} from 'react'
import {Link,useParams,useSearchParams} from 'react-router-dom'
import {useApiData} from '../hooks/useApiData'
import {useAuth} from '../auth/context'
import {api} from '../api/http'
import {LoadingState,ErrorState} from '../components/common/States'
import {WorkoutSummary} from '../components/workout/WorkoutEditor'
import {fromKg,loadUnit} from '../utils/units'
import {ProgressChart,RangeSelect,DataTable,PointSelect} from '../components/progress/ProgressChart'
import styles from '../components/progress/ProgressChart.module.css'
const gymPath=id=>'/me/gyms/'+id
const gymLink=id=>'/workout/'+id
const metrics={maxLoadKg:'Maximum load',minAssistanceKg:'Minimum assistance',maxReps:'Maximum reps',volumeKgReps:'Volume',estimated1RMKg:'Estimated 1RM'}
const displayMetric=(v,key,units)=>v==null?'—':Number(key==='maxReps'?v:fromKg(v,units)).toFixed(key==='maxReps'?0:1)
const metricUnit=(key,units)=>key==='maxReps'?'reps':loadUnit(units)+(key==='volumeKgReps'?'-reps':'')
export function ExerciseProgressPage(){
  const {gymId}=useParams()
  return <ExerciseProgressContent key={gymId} gymId={gymId}/>
}
function ExerciseProgressContent({gymId}){
  const [params,setParams]=useSearchParams(),exerciseId=params.get('exerciseId')??''
  const [range,setRange]=useState('30d'),[extra,setExtra]=useState([]),[next,setNext]=useState(undefined),[busy,setBusy]=useState(false),[error,setError]=useState('')
  const gym=useApiData(gymPath(gymId)),library=useApiData('/me/exercises?includeArchived=true&limit=100')
  const more=async()=>{setBusy(true);setError('');try{
    const page=await api('/me/exercises?includeArchived=true&limit=100&cursor='+(next??library.data.nextCursor))
    setExtra(items=>[...items,...page.items]);setNext(page.nextCursor)
  }catch(e){setError(e.message)}finally{setBusy(false)}}
  if(gym.error||library.error)return <ErrorState message={gym.error||library.error} onRetry={()=>{gym.reload();library.reload()}}/>
  if(gym.loading||library.loading)return <LoadingState/>
  const options=[...library.data.items,...extra]
  return <div className="page-stack"><header className="page-header"><div><h1>Exercise progress</h1><p>{gym.data.name}{gym.data.status==='archived'?' · Archived':''}</p></div><Link className="button button-secondary" to={gymLink(gymId)+'/history'}>Workout history</Link></header>
    <section className="card form-stack"><label>Exercise<select value={exerciseId} onChange={e=>setParams(e.target.value?{exerciseId:e.target.value}:{})}><option value="">Choose an exercise</option>{exerciseId&&!options.some(e=>e.id===exerciseId)&&<option value={exerciseId}>Selected exercise</option>}{options.map(e=><option key={e.id} value={e.id}>{e.displayName}{e.archived?' · Archived':''} ({e.loadConvention.replaceAll('_',' ')})</option>)}</select></label>
      {(next===undefined?library.data.nextCursor:next)&&<button className="button button-secondary" disabled={busy} onClick={more}>Load more exercises</button>}
      {error&&<ErrorState message={error}/>}<RangeSelect value={range} onChange={setRange}/>
    </section>
    {exerciseId?<ExerciseGraph key={exerciseId+':'+range} gymId={gymId} exerciseId={exerciseId} range={range}/>:<section className="card"><p>Choose an exercise to inspect its recorded results at {gym.data.name}.</p></section>}
  </div>
}
function ExerciseGraph({gymId,exerciseId,range}){
  const {user}=useAuth(),data=useApiData(gymPath(gymId)+'/progress/exercises/'+encodeURIComponent(exerciseId)+'?range='+range)
  const [metric,setMetric]=useState(null),[session,setSession]=useState(null)
  if(data.error)return <ErrorState message={data.error} onRetry={data.reload}/>
  if(data.loading)return <LoadingState/>
  const d=data.data,units=user.units,key=metric??(d.type==='weighted'?'maxLoadKg':d.type==='assisted'?'minAssistanceKg':'maxReps'),unit=metricUnit(key,units)
  const selected=d.points.find(p=>p.sessionId===session),choose=p=>setSession(p?.sessionId??null)
  const value=p=>p[key]==null?null:key==='maxReps'?p[key]:fromKg(p[key],units)
  const detail=p=>gymLink(gymId)+'/history/'+p.sessionId
  const measure=v=>displayMetric(v,key,units)+(v==null?'':' '+unit)
  return <>
    <section className="card form-stack"><h2>{d.exerciseName}</h2><p className="muted">{d.loadConvention.replaceAll('_',' ')}</p>
      <label>Metric<select value={key} onChange={e=>{setMetric(e.target.value);setSession(null)}}>{Object.keys(d.availability).filter(k=>k!=='minAssistanceKg'||d.type==='assisted').filter(k=>k!=='maxLoadKg'||d.type!=='assisted').map(k=><option key={k} value={k}>{metrics[k]}{!d.availability[k]?' (not applicable)':''}</option>)}</select></label>
      {!d.availability[key]?<p>This metric is not applicable to {d.type==='assisted'?'assisted':d.type==='bodyweight'?'bodyweight-only':'this'} exercises.</p>:<>
        {!d.points.length&&<p>No results exist for this exercise at this gym in the selected range.</p>}
        {key==='estimated1RMKg'&&<p className="muted">Estimate from recorded sets; not a tested maximum or a recommendation to attempt that load.</p>}
        {key==='volumeKgReps'&&<p className="muted">Session load × reps; paired dumbbells count both weights. Not mechanical work or comparable across variations.</p>}
        <ProgressChart points={d.points} start={d.start} end={d.end} label={metrics[key]} unit={unit} selected={selected} onSelect={choose} series={[{name:metrics[key],color:'#a6202a',value,markersOnly:true}]} format={v=>Number(v).toFixed(key==='maxReps'?0:1)}/>
        <PointSelect points={d.points} value={selected} onChange={choose} label="Inspect session" describe={p=>p.completionDate+' · '+p.dayName+' · '+measure(p[key])+' · '+p.sessionId.slice(-6)}/>
        {selected&&<div className={styles.point}><strong>{selected.completionDate} · {selected.dayName}</strong><p>{selected.exerciseName} · {measure(selected[key])}</p><ul>{selected.sets.map(s=><li key={s.setNumber}>Set {s.setNumber}: {s.reps} reps{s.loadKg!=null?' · '+displayMetric(s.loadKg,'maxLoadKg',units)+' '+loadUnit(units):''}</li>)}</ul><Link to={detail(selected)}>View saved session</Link></div>}
        <DataTable rows={d.points} columns={[{name:'Completed',value:p=>p.completionDate},{name:'Day',value:p=>p.dayName},{name:metrics[key],value:p=>measure(p[key])},{name:'Session',value:p=><Link to={detail(p)}>View {p.sessionId.slice(-6)}</Link>}]}/>
      </>}
    </section>
    {d.personalRecords&&<section className="card form-stack"><h2>All-time personal records at this gym</h2><p className="muted">Independent of the selected date range.</p><dl className={styles.summaryGrid}>{Object.entries(d.availability).filter(([,enabled])=>enabled).map(([k])=>{const record=d.personalRecords[k];return <div key={k}><dt>{metrics[k]}</dt><dd>{record?displayMetric(record.value,k,units)+' '+metricUnit(k,units):'No record'}</dd>{record&&<Link to={detail(record)}>{record.completionDate}</Link>}</div>})}</dl></section>}
  </>
}
export function WorkoutDetailPage(){
  const {gymId,sessionId}=useParams(),{user}=useAuth(),result=useApiData(gymPath(gymId)+'/workouts/'+sessionId)
  if(result.error)return <ErrorState message={result.error} onRetry={result.reload}/>
  if(result.loading)return <LoadingState/>
  const workout=result.data
  return <div className="page-stack"><header className="page-header"><div><h1>{workout.dayName}</h1><p>{workout.gymName} · {workout.completionDate}</p></div><Link className="button button-secondary" to={gymLink(gymId)+'/history'}>Workout history</Link></header><section className="card form-stack"><WorkoutSummary workout={workout} units={user.units}/>{workout.gymStatus==='active'&&<Link className="button button-secondary" to={gymLink(gymId)+'/history/'+sessionId+'/edit'}>Edit workout</Link>}</section><Link className="button button-secondary" to={gymLink(gymId)+'/progress'}>Exercise progress</Link></div>
}
