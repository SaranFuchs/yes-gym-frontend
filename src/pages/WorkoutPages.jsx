import {useEffect,useState,useRef} from 'react'
import {Link,useNavigate,useParams} from 'react-router-dom'
import {api} from '../api/http'
import {useAuth} from '../auth/context'
import {useApiData} from '../hooks/useApiData'
import {LoadingState,ErrorState} from '../components/common/States'
import {WorkoutEditor,WorkoutSummary} from '../components/workout/WorkoutEditor'
import {useDraftSync} from '../components/workout/useDraftSync'
import {useRequestKey} from '../components/workout/planForm'
import {workoutPayload} from '../components/workout/workoutForm'
import {listPending,discardPending,discardOwnerPending} from '../utils/pendingWorkouts'
const gymPath=id=>'/me/gyms/'+id
const gymLink=id=>'/workout/'+id
function OrphanPending({gymId,draftId}){
  const {user}=useAuth()
  const [orphans,setOrphans]=useState([]),[error,setError]=useState('')
  useEffect(()=>{let active=true;listPending(user.id,gymId).then(rows=>{if(active)setOrphans(rows.filter(row=>row.draftId!==draftId))}).catch(()=>{});return()=>{active=false}},[user.id,gymId,draftId])
  if(!orphans.length)return null
  return <section className="card form-stack"><h2>Unsynced edits from an earlier draft</h2><p>The original draft is no longer available. These edits were not saved to workout history.</p>
    {orphans.map(row=><details key={row.draftId}><summary>{row.payload.completionDate} · {row.payload.exercises.length} exercises</summary><p>Reopen a new workout and enter these values manually if needed.</p><pre style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere'}}>{JSON.stringify(row.payload,null,2)}</pre><button className="button button-danger" onClick={async()=>{if(!window.confirm('Discard only these unsynced edits?'))return;try{await discardPending(user.id,gymId,row.draftId);setOrphans(rows=>rows.filter(r=>r.draftId!==row.draftId))}catch(e){setError(e.message)}}}>Discard pending edits</button></details>)}
    {error&&<ErrorState message={error}/>}
  </section>
}
export function WorkoutRecordPage(){
  const {gymId}=useParams(),{user}=useAuth(),navigate=useNavigate(),draft=useApiData(gymPath(gymId)+'/workout-draft'),library=useApiData('/me/exercises?includeArchived=true&limit=100')
  useEffect(()=>{if(draft.errorStatus===404)discardOwnerPending(user.id,gymId).catch(()=>{}).finally(()=>navigate('/workout',{replace:true}))},[draft.errorStatus,gymId,user.id,navigate])
  if(draft.loading||library.loading)return <LoadingState/>
  if(draft.error||library.error)return <ErrorState message={draft.error||library.error} onRetry={()=>{draft.reload();library.reload()}}/>
  const row=draft.data.draft
  return <div className="page-stack"><OrphanPending gymId={gymId} draftId={row?.id}/>
    {!row?<section className="card form-stack"><h1>No unfinished workout</h1><Link className="button button-primary" to={gymLink(gymId)}>Choose a day</Link><Link to={gymLink(gymId)+'/history'}>View history</Link></section>:draft.data.status==='archived'?<section className="card"><h1>Archived gym</h1><p>Restore this gym to resume its draft. Pending edits remain on this device for review after restoration.</p><WorkoutSummary workout={row} units={user.units}/><Link to={gymLink(gymId)}>Back to gym</Link></section>:<DraftForm key={row.id} initial={row} library={library.data.items}/>}
  </div>
}
function DraftForm({initial,library}){
  const {user}=useAuth(),navigate=useNavigate(),requestKey=useRequestKey()
  const path=gymPath(initial.gymId)+'/workout-draft'
  const sync=useDraftSync({initial,ownerId:user.id,path})
  const [busy,setBusy]=useState(false),[error,setError]=useState(''),[historical,setHistorical]=useState(initial.staleStructure)
  const [confirmation,setConfirmation]=useState(null)
  const busyRef=useRef(false)
  async function finish(){
    if(busyRef.current)return
    const stale=historical||sync.server.staleStructure
    const accepted=confirmation??(window.confirm(stale?'Save this historical workout without crediting the current cycle? Check your actual sets.':'Save this workout to history? Check that the prefilled values match what you actually performed.')?{allowHistoricalSnapshot:stale}:null)
    if(!accepted)return
    if(historical&&!accepted.allowHistoricalSnapshot){setError('Review the changed plan and confirm a historical workout.');return}
    busyRef.current=true;setBusy(true);setError('')
    try{
      const version=await sync.flush()
      if(version===null)throw new Error('Resolve pending changes before completing this workout.')
      const input={draftId:initial.id,expectedDraftVersion:version,confirm:true,...(accepted.allowHistoricalSnapshot?{allowHistoricalSnapshot:true}:{})}
      setConfirmation(accepted)
      await api(path+'/complete',{method:'POST',body:input,idempotencyKey:requestKey(input)})
      await sync.clear().catch(()=>{})
      navigate(gymLink(initial.gymId)+'/history',{replace:true})
    }catch(e){if(e.code==='STALE_PLAN'){setHistorical(true);setConfirmation(null)}else if(e.status!==0&&e.status!==503)setConfirmation(null);setError(e.message)}finally{busyRef.current=false;setBusy(false)}
  }
  async function discard(){
    if(busyRef.current||!window.confirm('Discard this unfinished workout and its pending edits?'))return
    busyRef.current=true;setBusy(true);setError('')
    try{
      if(sync.conflict?.unavailable){await sync.clear();navigate(gymLink(initial.gymId),{replace:true});return}
      const version=sync.conflict?.version??sync.server.version
      await api(path,{method:'DELETE',body:{draftId:initial.id},version})
      await sync.clear();navigate(gymLink(initial.gymId),{replace:true})
    }catch(e){setError(e.message)}finally{busyRef.current=false;setBusy(false)}
  }
  const locked=busy||!sync.ready||!!sync.conflict||!!confirmation
  return <>
    <header className="page-header"><div><h1>{initial.dayName}</h1><p>{initial.gymName} · Cycle {initial.cycleNumber} · Plan revision {initial.planRevision}</p></div><Link className="button button-secondary" to={gymLink(initial.gymId)}>Back to gym</Link></header>
    <section className="card form-stack"><strong role="status">{sync.status}</strong><p className="muted">Prefilled sets are editable. Only record actual performed sets, or leave exercises skipped.</p>{(sync.error||error)&&<ErrorState message={error||sync.error}/>}
      {(historical||sync.server.staleStructure)&&<p className="alert">The plan structure changed. Saving will preserve this earlier plan snapshot without crediting the current cycle.</p>}
      {sync.conflict?<div className="form-stack"><h2>Review conflicting edits</h2>{sync.conflict.archived?<p>This gym was archived on another device. Return to the gym chooser, restore it and reopen your workout to review pending edits.</p>:sync.conflict.unavailable?<><p>The draft is no longer available on the server. Discard the unsynced copy to continue.</p><details><summary>Your unsynced values (kg)</summary><pre style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere'}}>{JSON.stringify(sync.payload,null,2)}</pre></details></>:<><details open><summary>Latest server values</summary><WorkoutSummary workout={sync.conflict} units={user.units}/></details><details><summary>Your pending values (kg)</summary><pre style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere'}}>{JSON.stringify(sync.payload,null,2)}</pre></details><button type="button" className="button button-secondary" onClick={()=>sync.resolve(false)}>Use server version</button><button type="button" className="button button-danger" onClick={()=>{if(window.confirm('Replace the latest server values with your pending edits?'))sync.resolve(true)}}>Overwrite after review</button></>}</div>:<button type="button" className="button button-secondary" disabled={busy||!sync.ready||sync.status==='Saving…'} onClick={()=>sync.flush()}>Sync now</button>}
    </section>
    <WorkoutEditor payload={sync.payload} metadata={sync.server.exercises} library={library} units={user.units} timeZone={user.timeZone} onChange={sync.update} disabled={locked}/>
    <button type="button" className="button button-primary" disabled={busy||!sync.ready||!!sync.conflict||sync.status==='Saving…'} onClick={finish}>{busy?'Saving…':confirmation?'Retry confirmed save':historical||sync.server.staleStructure?'Save historical workout':'Complete workout'}</button>
    {confirmation&&<p className="muted">The save outcome is uncertain. Retry this same request or check history before starting another workout.</p>}
    <button type="button" className="button button-danger" disabled={busy||!sync.ready||sync.status==='Saving…'||!!confirmation||!!sync.conflict?.archived} onClick={discard}>Discard draft</button>
  </>
}
export function WorkoutHistoryPage(){
  const {gymId}=useParams(),{user,capabilities}=useAuth()
  const [range,setRange]=useState('all'),[exerciseId,setExerciseId]=useState(''),[extra,setExtra]=useState([]),[cursor,setCursor]=useState(null),[busy,setBusy]=useState(false),[error,setError]=useState('')
  const query='?limit=25&range='+range+(exerciseId?'&exerciseId='+exerciseId:'')
  const list=useApiData(gymPath(gymId)+'/workouts'+query),library=useApiData('/me/exercises?includeArchived=true&limit=100')
  function reset(){setExtra([]);setCursor(null);setError('')}
  async function more(){
    setBusy(true);setError('')
    try{const next=await api(gymPath(gymId)+'/workouts'+query+'&cursor='+ (cursor??list.data.nextCursor));setExtra(rows=>[...rows,...next.items]);setCursor(next.nextCursor??'end')}catch(e){setError(e.message)}finally{setBusy(false)}
  }
  async function remove(row){
    if(!window.confirm('Permanently delete this workout? History and cycle completion will be recalculated.'))return
    setBusy(true);setError('')
    try{await api(gymPath(gymId)+'/workouts/'+row.id,{method:'DELETE',body:{},version:row.version});reset();list.reload()}catch(e){setError(e.message)}finally{setBusy(false)}
  }
  if(list.loading||library.loading)return <LoadingState/>
  if(list.error||library.error)return <ErrorState message={list.error||library.error} onRetry={()=>{list.reload();library.reload()}}/>
  const data=list.data
  return <div className="page-stack">
    <header className="page-header"><div><h1>Workout history</h1><p>{data.gymName}{data.status==='archived'?' · Archived':''}</p></div><Link className="button button-secondary" to={gymLink(gymId)}>Back to gym</Link></header>
    <Link className="button button-secondary" to={gymLink(gymId)+'/progress'+(exerciseId?'?exerciseId='+exerciseId:'')}>Exercise progress</Link>
    <section className="card form-stack"><label>Date range<select value={range} disabled={busy} onChange={e=>{reset();setRange(e.target.value)}}>{[['all','All time'],['7d','Last 7 days'],['30d','Last 30 days'],['90d','Last 90 days'],['1y','Last year']].map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label><label>Exercise<select value={exerciseId} disabled={busy} onChange={e=>{reset();setExerciseId(e.target.value)}}><option value="">All exercises</option>{library.data.items.map(e=><option key={e.id} value={e.id}>{e.displayName}</option>)}</select></label></section>
    {error&&<ErrorState message={error}/>}
    {!data.items.length&&<section className="card"><h2>No workouts in this range</h2><p>Completed workouts for this gym appear here.</p></section>}
    {[...data.items,...extra].map(row=><article className="card form-stack" key={row.id}><h2><Link to={gymLink(gymId)+'/history/'+row.id}>{row.dayName}</Link></h2><WorkoutSummary workout={row} units={user.units}/>{data.status==='active'&&<div className="profile-actions"><Link className="button button-secondary" to={gymLink(gymId)+'/history/'+row.id+'/edit'}>Edit workout</Link><button className="button button-danger" disabled={busy} onClick={()=>remove(row)}>Delete workout</button></div>}</article>)}
    {cursor!=='end'&&(cursor||data.nextCursor)&&<button className="button button-secondary" onClick={more} disabled={busy}>Load more</button>}
    {capabilities.adultProgression&&<p className="muted">Indicators compare the saved sets with their original targets, not a recommendation to change loads automatically.</p>}
  </div>
}
export function WorkoutEditPage(){
  const {gymId,sessionId}=useParams(),record=useApiData(gymPath(gymId)+'/workouts/'+sessionId),library=useApiData('/me/exercises?includeArchived=true&limit=100')
  if(record.loading||library.loading)return <LoadingState/>
  if(record.error||library.error)return <ErrorState message={record.error||library.error} onRetry={()=>{record.reload();library.reload()}}/>
  if(record.data.gymStatus==='archived')return <section className="card"><h1>Archived gym</h1><p>Restore this gym before editing workouts.</p><Link to={gymLink(gymId)+'/history'}>Return to history</Link></section>
  return <EditForm key={record.data.id} initial={record.data} library={library.data.items}/>
}
function EditForm({initial,library}){
  const {user}=useAuth(),navigate=useNavigate()
  const [payload,setPayload]=useState(()=>workoutPayload(initial)),[busy,setBusy]=useState(false),[error,setError]=useState('')
  async function save(){
    if(!window.confirm('Save these corrections to this completed workout? The original day, cycle and targets stay unchanged.'))return
    setBusy(true);setError('')
    try{await api(gymPath(initial.gymId)+'/workouts/'+initial.id,{method:'PATCH',body:{...payload,confirm:true},version:initial.version});navigate(gymLink(initial.gymId)+'/history',{replace:true})}catch(e){setError(e.message)}finally{setBusy(false)}
  }
  return <div className="page-stack"><header className="page-header"><div><h1>Edit {initial.dayName}</h1><p>{initial.gymName} · Cycle {initial.cycleNumber} · Original plan revision {initial.planRevision}</p></div></header>{error&&<ErrorState message={error}/>}
  <WorkoutEditor payload={payload} metadata={initial.exercises} library={library} units={user.units} timeZone={user.timeZone} onChange={setPayload} disabled={busy}/>
  <button className="button button-primary" disabled={busy} onClick={save}>Save corrections</button><Link className="button button-secondary" to={gymLink(initial.gymId)+'/history'}>Cancel</Link></div>
}
