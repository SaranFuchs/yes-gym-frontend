import {useState,useEffect} from 'react'
import {Link,Navigate,useNavigate,useParams} from 'react-router-dom'
import {api} from '../api/http'
import {useAuth} from '../auth/context'
import {useApiData} from '../hooks/useApiData'
import {LoadingState,ErrorState} from '../components/common/States'
import {ExerciseCreator,PlanEditor} from '../components/workout/PlanEditor'
import {newPlan,planForm,planPayload,useRequestKey} from '../components/workout/planForm'
import {discardOwnerPending,listPending} from '../utils/pendingWorkouts'
import {statusLabel,todayIn} from '../components/workout/workoutForm'
import {fromKg,loadUnit} from '../utils/units'
import styles from './GymPage.module.css'
export function GymChooser({onboarding=false}){
  const gyms=useApiData('/me/gyms?status=all&limit=100'),navigate=useNavigate(),{user}=useAuth()
  const [error,setError]=useState(''),[busy,setBusy]=useState(false)
  async function select(gym){
    setBusy(true);setError('')
    try{if(gym.status==='active')await api('/me/last-gym',{method:'PUT',body:{gymId:gym.id}});navigate('/workout/'+gym.id)}
    catch(e){setError(e.message)}finally{setBusy(false)}
  }
  async function edit(gym,body){
    setBusy(true);setError('')
    try{await api('/me/gyms/'+gym.id,{method:'PATCH',body,version:gym.version});gyms.reload()}
    catch(e){setError(e.message)}finally{setBusy(false)}
  }
  function rename(gym){const name=window.prompt('New gym name',gym.name);if(name?.trim())edit(gym,{name})}
  async function remove(gym){
    const name=window.prompt('Permanently delete '+gym.name+' — '+gym.sessionCount+' completed workouts, its plan, cycles'+(gym.hasDraft?' and unfinished draft':'')+'? Type the exact name to continue.')
    if(name!==gym.name||!window.confirm('Delete '+gym.name+' permanently? This does not remove your shared exercise library.'))return
    setBusy(true);setError('')
    try{await api('/me/gyms/'+gym.id,{method:'DELETE',body:{confirm:true,confirmationName:name},version:gym.version});await discardOwnerPending(user.id,gym.id).catch(()=>{});gyms.reload()}
    catch(e){setError(e.message)}finally{setBusy(false)}
  }
  if(gyms.loading)return <LoadingState/>
  if(gyms.error)return <ErrorState message={gyms.error} onRetry={gyms.reload}/>
  const active=gyms.data.items.filter(g=>g.status==='active'),archived=gyms.data.items.filter(g=>g.status==='archived')
  const card=gym=><article className="card form-stack" key={gym.id}>
    <div><h2>{gym.name}</h2><p className="muted">{gym.dayCount} day split · Cycle {gym.cycleNumber} · {gym.sessionCount} workouts{gym.hasDraft?' · Unfinished workout':''}{gym.id===gyms.data.lastGymId?' · Last selected':''}</p></div>
    <button type="button" className="button button-primary" disabled={busy} onClick={()=>select(gym)}>{gym.status==='active'?'Choose gym':'View archived gym'}</button>
    <div className="profile-actions"><button className="button button-secondary" disabled={busy} onClick={()=>rename(gym)}>Rename</button>
      {gym.status==='active'?<button className="button button-secondary" disabled={busy} onClick={()=>{if(window.confirm('Archive this gym? Its plan, workouts and any unfinished draft will be read-only until restored. Unsynced edits stay pending on this device.'))edit(gym,{status:'archived',confirm:true})}}>Archive</button>:<button className="button button-secondary" disabled={busy} onClick={()=>edit(gym,{status:'active'})}>Restore</button>}
      <button className="button button-danger" disabled={busy} onClick={()=>remove(gym)}>Delete permanently</button></div>
  </article>
  return <div className="page-stack">
    <header className="page-header"><div><h1>{onboarding?'Create your first gym':'Workout'}</h1><p>Choose a gym, then choose any day.</p></div><Link className="button button-primary" to={onboarding?'/onboarding/plan':'/workout/new'}>{onboarding?'Create my first gym':'Create gym'}</Link></header>
    {onboarding&&<section className="card"><p>Give each gym its own workout plan. You can do the days in any order. Each gym tracks workouts and progress separately. You can reuse exercises anywhere.</p></section>}
    {error&&<ErrorState message={error}/>}
    {gyms.data.deletions?.length>0&&<section className="card form-stack"><h2>Gym deletion in progress</h2><p>{gyms.data.deletions.length} confirmed deletion operation(s) are awaiting cleanup. Their workouts are no longer accessible. If cleanup is interrupted, the owner can resume it.</p><button className="button button-secondary" onClick={gyms.reload}>Refresh deletion status</button></section>}
    {!active.length&&<section className="card"><h2>Choose a gym</h2><p>Create or restore a gym to get started.</p></section>}
    <div className="two-column">{active.map(card)}</div>
    {archived.length>0&&<><h2>Archived gyms</h2><div className="two-column">{archived.map(card)}</div></>}
    <Link className="button button-secondary" to="/workout/exercises">Exercise library</Link>
  </div>
}
export function GymPlanPage(){
  const {gymId}=useParams(),plan=useApiData('/me/gyms/'+gymId+'/workout-plan'),{user}=useAuth(),navigate=useNavigate(),key=useRequestKey()
  const draft=useApiData('/me/gyms/'+gymId+'/workout-draft')
  const [busy,setBusy]=useState(false),[error,setError]=useState('')
  const path='/me/gyms/'+gymId+'/workout-draft',record='/workout/'+gymId+'/record'
  useEffect(()=>{
    if(plan.errorStatus===404||draft.errorStatus===404){
      discardOwnerPending(user.id,gymId).catch(()=>{}).finally(()=>navigate('/workout',{replace:true}))
    }
  },[plan.errorStatus,draft.errorStatus,user.id,gymId,navigate])
  async function start(day){
    setBusy(true);setError('')
    try{
      if(draft.data.draft){
        if(draft.data.draft.dayId===day.dayId){navigate(record);return}
        if(!window.confirm('A different workout is unfinished here. Discard it and start '+day.name+'? Cancel to keep and resume it.'))return
        const pending=await listPending(user.id,gymId).catch(()=>[])
        if(pending.length&&!window.confirm('Also discard unsynced edits for this gym?'))return
        await api(path,{method:'DELETE',body:{draftId:draft.data.draft.id},version:draft.data.draft.version})
        await discardOwnerPending(user.id,gymId).catch(()=>{})
      }
      const input={workoutDayId:day.dayId,completionDate:todayIn(user.timeZone)}
      await api(path,{method:'POST',body:input,idempotencyKey:key(input)})
      navigate(record)
    }catch(e){setError(e.message);draft.reload()}finally{setBusy(false)}
  }
  if(plan.loading||draft.loading)return <LoadingState/>
  if(plan.error||draft.error)return <ErrorState message={plan.error||draft.error} onRetry={()=>{plan.reload();draft.reload()}}/>
  const data=plan.data
  return <div className="page-stack">
    <header className="page-header"><div><h1>{data.gymName}</h1><p>Cycle {data.cycleNumber} · {data.completedDayIds.length} of {data.days.length} days complete{data.status==='archived'?' · Archived':''}</p></div><Link className="button button-secondary" to="/workout">Change gym</Link></header>
    {error&&<ErrorState message={error}/>}
    <Link className="button button-secondary" to={'/workout/'+gymId+'/history'}>Workout history</Link>
    <Link className="button button-secondary" to={'/workout/'+gymId+'/progress'}>Exercise progress</Link>
    {draft.data.draft&&<Link className="button button-primary" to={record}>{data.status==='active'?'Resume ':'View unfinished '}{draft.data.draft.dayName}</Link>}
    {data.status==='active'&&<Link className="button button-secondary" to={'/workout/'+gymId+'/plan'}>Edit plan</Link>}
    {data.days.map(day=><section className="card" key={day.dayId}>
      <p className="eyebrow">Day {day.dayNumber} · {data.completedDayIds.includes(day.dayId)?'Completed':data.suggestedDayId===day.dayId?'Next suggested':'Pending'}</p><h2>{day.name}</h2>
      <div className="plan-slot-list">{day.exercises.map(slot=><div className="session-row" key={slot.slotId}><div><strong>{slot.exercise?.displayName??'Unavailable exercise'}</strong>{slot.notes&&<p className="muted">{slot.notes}</p>}{slot.indicator&&<p className="muted">{statusLabel(slot.indicator.status)} · {slot.indicator.completionDate} · original target {slot.indicator.targetSnapshot.targetSets} × {slot.indicator.targetSnapshot.targetReps}{slot.indicator.targetSnapshot.targetLoadKg!==null?' · '+fromKg(slot.indicator.targetSnapshot.targetLoadKg,user.units)+' '+loadUnit(user.units):''}</p>}</div><span>{slot.targetSets??'–'} × {slot.targetReps??'–'}{slot.targetLoadKg!==null?' · '+fromKg(slot.targetLoadKg,user.units)+' '+loadUnit(user.units)+(slot.exercise?.loadConvention?.startsWith('dumbbell')?' per dumbbell':''):''}</span></div>)}</div>
      {data.status==='active'&&<button type="button" className="button button-primary" disabled={busy} onClick={()=>start(day)}>{draft.data.draft?.dayId===day.dayId?'Resume workout':'Start workout'}</button>}
    </section>)}
  </div>
}
export function PlanPage({create=false,onboarding=false}){
  const {gymId}=useParams()
  const plan=useApiData(create?null:'/me/gyms/'+gymId+'/workout-plan')
  const library=useApiData('/me/exercises?includeArchived=true&limit=100')
  const gyms=useApiData('/me/gyms?status=all&limit=100')
  if((!create&&plan.loading)||library.loading||gyms.loading)return <LoadingState/>
  if((!create&&plan.error)||library.error||gyms.error)return <ErrorState message={plan.error||library.error||gyms.error} onRetry={()=>{plan.reload();library.reload();gyms.reload()}}/>
  return <PlanForm key={gymId??'new'} initial={create?null:plan.data} initialLibrary={library.data.items} gyms={gyms.data.items} onboarding={onboarding}/>
}
function PlanForm({initial,initialLibrary,gyms,onboarding}){
  const {user,refresh}=useAuth(),navigate=useNavigate(),key=useRequestKey()
  const [plan,setPlan]=useState(()=>initial?planForm(initial):newPlan()),[library,setLibrary]=useState(initialLibrary),[name,setName]=useState('')
  const [sourceGym,setSourceGym]=useState(''),[error,setError]=useState(''),[busy,setBusy]=useState(false)
  const source=useApiData(sourceGym?'/me/gyms/'+sourceGym+'/workout-plan':null)
  const copySlots=source.data?.days.flatMap(d=>d.exercises.map(s=>({...s,copyId:d.dayId+':'+s.slotId,label:source.data.gymName+' / '+d.name})))??[]
  function created(exercise){
    setLibrary(rows=>rows.some(e=>e.id===exercise.id)?rows:[...rows,exercise])
    setPlan(current=>{
      let inserted=false
      return {days:current.days.map(d=>({...d,exercises:d.exercises.map(s=>{if(inserted||s.exerciseId)return s;inserted=true;return {...s,exerciseId:exercise.id}})}))}
    })
  }
  async function save(e){
    e.preventDefault();setBusy(true);setError('')
    const payload=planPayload(plan)
    try{
      if(initial){
        const old=JSON.stringify(initial.days.map(d=>[d.dayId,d.exercises.map(s=>s.exerciseId)]))
        const next=JSON.stringify(payload.days.map(d=>[d.dayId,d.exercises.map(s=>s.exerciseId)]))
        if(old!==next&&!window.confirm('Changing the structure resets the cycle for this gym only. Save changes?'))return
        await api('/me/gyms/'+initial.gymId+'/workout-plan',{method:'PUT',body:payload,version:initial.version})
        navigate('/workout/'+initial.gymId)
      }else{
        const input={name,plan:payload}
        const gym=await api('/me/gyms',{method:'POST',body:input,idempotencyKey:key(input)})
        if(onboarding)await refresh()
        navigate('/workout/'+gym.id,{replace:true})
      }
    }catch(e){setError(e.message)}finally{setBusy(false)}
  }
  if(initial?.status==='archived')return <Navigate to={'/workout/'+initial.gymId} replace/>
  return <div className="page-stack">
    <header className="page-header"><div><h1>{initial?'Edit '+initial.gymName:'Create gym'}</h1><p>Reuse your exercises across independent gym plans.</p></div></header>
    {error&&<ErrorState message={error}/>}
    <ExerciseCreator onCreated={created}/>
    <section className="card form-stack"><label>Copy targets from another gym (optional)<select value={sourceGym} onChange={e=>setSourceGym(e.target.value)}><option value="">Enter targets manually</option>{gyms.filter(g=>g.id!==initial?.gymId).map(g=><option key={g.id} value={g.id}>{g.name}</option>)}</select></label>{sourceGym&&source.loading&&<p>Loading source plan…</p>}{source.error&&<ErrorState message={source.error}/>}</section>
    <form className="form-stack" onSubmit={save}>
      {!initial&&<section className="card"><label>Gym name<input value={name} onChange={e=>setName(e.target.value)} maxLength={100} required/></label></section>}
      <PlanEditor plan={plan} onChange={setPlan} library={library} units={user.units} copySlots={copySlots}/>
      <button className="button button-primary" disabled={busy}>{busy?'Saving…':'Save gym plan'}</button>
      <Link className="button button-secondary" to={initial?'/workout/'+initial.gymId:onboarding?'/onboarding/gym':'/workout'}>Cancel</Link>
    </form>
  </div>
}
export function ExerciseLibraryPage(){
  const items=useApiData('/me/exercises?includeArchived=true&limit=100')
  const [error,setError]=useState(''),[busy,setBusy]=useState(false)
  async function edit(exercise,body){setBusy(true);setError('');try{await api('/me/exercises/'+exercise.id,{method:'PATCH',body,version:exercise.version});items.reload()}catch(e){setError(e.message)}finally{setBusy(false)}}
  if(items.loading)return <LoadingState/>
  if(items.error)return <ErrorState message={items.error} onRetry={items.reload}/>
  return <div className="page-stack"><header className="page-header"><h1>Exercise library</h1><Link className="button button-secondary" to="/workout">Return to gyms</Link></header><ExerciseCreator onCreated={items.reload}/>
    {error&&<ErrorState message={error}/>}
    {items.data.items.map(exercise=><article className="card" key={exercise.id}><h2>{exercise.displayName}</h2><p className="muted">{exercise.type} · {exercise.loadConvention.replaceAll('_',' ')}{exercise.archived?' · Archived':''}</p><div className="profile-actions"><button className="button button-secondary" disabled={busy} onClick={()=>{const displayName=window.prompt('Rename exercise across your gyms',exercise.displayName);if(displayName?.trim())edit(exercise,{displayName})}}>Rename</button><button className="button button-secondary" disabled={busy} onClick={()=>edit(exercise,{archived:!exercise.archived})}>{exercise.archived?'Restore':'Archive'}</button></div></article>)}
  </div>
}
export function DashboardPage(){
  const {user}=useAuth(),data=useApiData('/me/dashboard')
  if(data.loading)return <LoadingState/>
  if(data.error)return <ErrorState message={data.error} onRetry={data.reload}/>
  const {gym,nutrition}=data.data
  return <div className="page-stack"><header className="page-header"><div><h1>Ready, {user.name.split(' ')[0]}?</h1><p>Today's overview</p></div></header>
    <Link to="/workout" className={styles.actionCard}><div><p className="eyebrow">Workout</p><h2>{gym?gym.name:'Choose a gym'}</h2><p>{gym?'Cycle '+gym.cycleNumber+' · '+gym.completedDayIds.length+' of '+gym.dayCount+' days complete':'Create, restore or select a gym.'}</p>{gym?.suggestedDayName&&<p>Suggested next day: {gym.suggestedDayName}</p>}</div></Link>
    {nutrition&&<Link to="/nutrition" className={styles.actionCard}><div><p className="eyebrow">Nutrition · {nutrition.date}</p><h2>Today's recorded intake</h2>{nutrition.totals?<><p>{nutrition.totals.calories} kcal{nutrition.targets.calories!=null?' / '+nutrition.targets.calories+' kcal selected target':''}</p><p>{nutrition.totals.proteinGrams} g protein{nutrition.targets.proteinGrams!=null?' / '+nutrition.targets.proteinGrams+' g selected target':''}</p><p>{nutrition.complete?'Complete log':'Incomplete log'}</p></>:<p>No entries recorded today.</p>}</div></Link>}
  </div>
}
