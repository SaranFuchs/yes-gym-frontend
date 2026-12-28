import {useRef,useState} from 'react'
import {Link} from 'react-router-dom'
import {api} from '../api/http'
import {useAuth} from '../auth/context'
import {useApiData} from '../hooks/useApiData'
import {LoadingState,ErrorState} from '../components/common/States'
import {todayIn} from '../components/workout/workoutForm'
import {fromKg,loadUnit} from '../utils/units'
import styles from './TrackingPages.module.css'
import {TrackingAnalytics} from '../components/progress/TrackingAnalytics'
import {numericOrNull,canonicalWeight,createRequestKeyState} from '../utils/trackingForm.js'

const npath='/me/nutrition'
const wpath='/me/bodyweight'
function useCreateKey(){
  const state=useRef(createRequestKeyState())
  return {get:body=>state.current.get(body),clear:()=>state.current.clear()}
}
const foodForm=(row,date)=>({logDate:date,foodName:row?.foodName??row?.name??'',calories:row?.calories??'',proteinGrams:row?.proteinGrams??'',notes:row?.notes??''})
const foodValues=form=>({foodName:form.foodName,calories:numericOrNull(form.calories),proteinGrams:numericOrNull(form.proteinGrams),notes:form.notes})
const weightDisplay=(kg,units)=>kg==null?'Not recorded':Number(fromKg(kg,units)).toFixed(1)+' '+loadUnit(units)
function Unavailable({name}){
  return <div className="page-stack"><header className="page-header"><h1>{name}</h1></header><section className="card form-stack"><p>Optional tracking is unavailable to your account. You can continue using your workouts.</p><Link className="button button-secondary" to="/dashboard">Return to dashboard</Link></section></div>
}
function Feedback({error,message}){
  return <>{error&&<ErrorState message={error}/>} {message&&<p className="alert alert-success" role="status">{message}</p>}</>
}
function Field({label,value,onChange,textarea=false,...props}){
  return <label>{label}{textarea?<textarea value={value} onChange={e=>onChange(e.target.value)} {...props}/>:<input value={value} onChange={e=>onChange(e.target.value)} {...props}/>}</label>
}
function FoodFields({form,setForm,nameLabel='Food name'}){
  const setter=key=>value=>setForm(old=>({...old,[key]:value}))
  return <>
    <Field label={nameLabel} value={form.foodName} onChange={setter('foodName')} maxLength={150} required/>
    <div className={styles.fields}>
      <Field label="Calories (kcal)" type="number" min={0} max={10000} step={1} inputMode="numeric" value={form.calories} onChange={setter('calories')} required/>
      <Field label="Protein (g)" type="number" min={0} max={1000} step=".1" inputMode="decimal" value={form.proteinGrams} onChange={setter('proteinGrams')} required/>
    </div>
    <Field label="Notes (optional)" textarea maxLength={500} value={form.notes} onChange={setter('notes')}/>
  </>
}
function EntryForm({date,today,source,onSaved,onCancel}){
  const [form,setForm]=useState(()=>foodForm(source?.row,source?.kind==='edit'?source.row.logDate:date))
  const [busy,setBusy]=useState(false),[error,setError]=useState('')
  const key=useCreateKey()
  async function submit(e){
    e.preventDefault()
    if(busy)return
    if(source?.kind==='edit'&&!window.confirm('Save changes to this food entry? Its log completion will be cleared.'))return
    if(source?.kind==='template'&&!window.confirm('Log an independent copy of this template?'))return
    setBusy(true);setError('')
    try{
      const input={logDate:form.logDate,...foodValues(form)}
      let result
      if(source?.kind==='edit')result=await api(npath+'/entries/'+source.row.id,{method:'PATCH',body:input,version:source.row.version})
      else if(source?.kind==='template'){
        const body={date:form.logDate,...foodValues(form)}
        result=await api(npath+'/templates/'+source.row.id+'/log',{method:'POST',body,idempotencyKey:key.get(body)})
      }else result=await api(npath+'/entries',{method:'POST',body:input,idempotencyKey:key.get(input)})
      key.clear();setForm(foodForm(null,date));onSaved(result.logDate)
    }catch(e){setError(e.message)}finally{setBusy(false)}
  }
  return <section className="card form-stack">
    <h2>{source?.kind==='edit'?'Edit food entry':source?.kind==='template'?'Log from template':'Add food entry'}</h2>
    <form className="form-stack" onSubmit={submit}>
      <Field label="Date" type="date" max={today} required value={form.logDate} onChange={v=>setForm(old=>({...old,logDate:v}))}/>
      <FoodFields form={form} setForm={setForm}/>
      <Feedback error={error}/>
      <button className="button button-primary" disabled={busy}>{busy?'Saving…':'Save entry'}</button>
      {source&&<button type="button" className="button button-secondary" onClick={onCancel} disabled={busy}>Cancel</button>}
    </form>
  </section>
}
function CopyEntry({row,today,date,onSaved,onCancel}){
  const [destination,setDestination]=useState(date),[busy,setBusy]=useState(false),[error,setError]=useState('')
  const key=useCreateKey()
  async function submit(e){
    e.preventDefault()
    if(!window.confirm('Create an independent copy of '+row.foodName+' on '+destination+'?'))return
    setBusy(true);setError('')
    const body={targetDate:destination}
    try{await api(npath+'/entries/'+row.id+'/copy',{method:'POST',body,idempotencyKey:key.get(body)});key.clear();onSaved(destination)}
    catch(e){setError(e.message)}finally{setBusy(false)}
  }
  return <section className="card form-stack"><h2>Copy {row.foodName}</h2><p className="muted">{row.calories} kcal · {row.proteinGrams} g protein. The original stays unchanged.</p>
    <form className="form-stack" onSubmit={submit}><Field label="Copy to date" type="date" max={today} value={destination} onChange={setDestination} required/>
      <Feedback error={error}/><button className="button button-primary" disabled={busy}>Copy entry</button><button type="button" className="button button-secondary" onClick={onCancel} disabled={busy}>Cancel</button>
    </form></section>
}
function NutritionTotals({day}){
  const items=[['Calories','calories','kcal'],['Protein','proteinGrams','g']]
  return <section className="card form-stack">
    <div className="page-header"><div><h2>Daily log</h2><p>{day.complete?'Marked complete by you':'Incomplete log'} · {day.date}</p></div></div>
    {!day.totals?<p>No entries recorded. Intake is unknown.</p>:<div className={styles.fields}>{items.map(([name,field,unit])=><div className={styles.metric} key={field}>
      <p className="muted">{name} recorded</p><strong>{day.totals[field]} {unit}</strong>
      <p>{day.targets[field]==null?'No target recorded':'Selected target: '+day.targets[field]+' '+unit}</p>
      {day.targets[field]!=null&&day.complete&&<p className="muted">Recorded − target: {Math.round((day.totals[field]-day.targets[field])*10)/10} {unit}</p>}
    </div>)}</div>}
    {!day.complete&&day.totals&&<p className="muted">These are the entries saved so far, not an estimate of the whole day's intake.</p>}
    <p className="muted">Completion is your own record-keeping choice. Changing an entry marks that date incomplete.</p>
  </section>
}
function TemplateEditor({row,onSaved,onCancel}){
  const [form,setForm]=useState(()=>foodForm(row,'')),[busy,setBusy]=useState(false),[error,setError]=useState('')
  const key=useCreateKey()
  async function save(e){
    e.preventDefault();setBusy(true);setError('')
    const {foodName,...values}=foodValues(form),body={name:foodName,...values}
    try{await api(npath+'/templates'+(row?'/'+row.id:''),{method:row?'PATCH':'POST',body,...(row?{version:row.version}:{idempotencyKey:key.get(body)})});key.clear();onSaved()}
    catch(e){setError(e.message)}finally{setBusy(false)}
  }
  return <section className="card form-stack"><h2>{row?'Edit template':'Create template'}</h2><form className="form-stack" onSubmit={save}>
    <FoodFields nameLabel="Template name" form={form} setForm={setForm}/><Feedback error={error}/>
    <button className="button button-primary" disabled={busy}>Save template</button><button type="button" className="button button-secondary" disabled={busy} onClick={onCancel}>Cancel</button>
  </form></section>
}
function Templates({onLog}){
  const [search,setSearch]=useState(''),[query,setQuery]=useState(''),[cursor,setCursor]=useState(''),[editor,setEditor]=useState(null),[busy,setBusy]=useState(false),[error,setError]=useState('')
  const page=useApiData(npath+'/templates?limit=25&search='+encodeURIComponent(query)+(cursor?'&cursor='+cursor:''))
  // Updates from entry copy are handled by the parent's keyed template panel.
  async function remove(row){
    if(!window.confirm('Delete this template? Existing food entries will not change.'))return
    setBusy(true);setError('')
    try{await api(npath+'/templates/'+row.id,{method:'DELETE',version:row.version});setCursor('');page.reload()}
    catch(e){setError(e.message)}finally{setBusy(false)}
  }
  function saved(){setEditor(null);setCursor('');page.reload()}
  return <section className="page-stack">
    <div className="card form-stack"><div className="page-header"><h2>Saved templates</h2><button className="button button-primary" type="button" onClick={()=>setEditor({})}>Create template</button></div>
      <form className={styles.fields} onSubmit={e=>{e.preventDefault();setQuery(search);setCursor('')}}><Field label="Search templates" value={search} onChange={setSearch} maxLength={150}/><button className="button button-secondary">Search</button></form>
      <Feedback error={error}/>
    </div>
    {editor&&<TemplateEditor key={editor.row?.id??'new'} row={editor.row} onSaved={saved} onCancel={()=>setEditor(null)}/>}
    {page.loading?<LoadingState/>:page.error?<ErrorState message={page.error} onRetry={page.reload}/>:<>
      {!page.data.items.length&&<div className="card"><p>No saved templates.</p></div>}
      {page.data.items.map(row=><article className="card form-stack" key={row.id}><h3>{row.name}</h3><p>{row.calories} kcal · {row.proteinGrams} g protein</p>{row.notes&&<p className="muted">{row.notes}</p>}
        <div className="profile-actions"><button className="button button-primary" onClick={()=>onLog(row)}>Log template</button><button className="button button-secondary" onClick={()=>setEditor({row})}>Edit</button><button className="button button-danger" disabled={busy} onClick={()=>remove(row)}>Delete</button></div>
      </article>)}
      <div className="profile-actions">{cursor&&<button className="button button-secondary" onClick={()=>setCursor('')}>First page</button>}{page.data.nextCursor&&<button className="button button-secondary" onClick={()=>setCursor(page.data.nextCursor)}>Next page</button>}</div>
    </>}
  </section>
}
export function NutritionPage(){
  const {capabilities,user}=useAuth()
  if(!capabilities.nutrition)return <Unavailable name="Nutrition"/>
  return <NutritionContent key={user.id} user={user}/>
}
function NutritionContent({user}){
  const today=todayIn(user.timeZone),[date,setDate]=useState(today)
  const [source,setSource]=useState(null),[copy,setCopy]=useState(null),[busy,setBusy]=useState(false),[error,setError]=useState(''),[message,setMessage]=useState(''),[templateRevision,setTemplateRevision]=useState(0)
  const day=useApiData(npath+'/day?date='+date),key=useCreateKey()
  function saved(destination){
    setSource(null);setCopy(null);setMessage('Food entry saved. The affected log is now incomplete.')
    if(destination!==date)setDate(destination);else day.reload()
  }
  async function toggle(){
    setBusy(true);setError('')
    try{await api(npath+'/day/'+date+'/completion',{method:'PUT',body:{complete:!day.data.complete,dayRevision:day.data.dayRevision}});day.reload()}
    catch(e){setError(e.message);if(e.status===409)day.reload()}finally{setBusy(false)}
  }
  async function remove(row){
    if(!window.confirm('Delete '+row.foodName+' from this date?'))return
    setBusy(true);setError('')
    try{await api(npath+'/entries/'+row.id,{method:'DELETE',version:row.version});setMessage('Entry deleted. Log marked incomplete.');day.reload()}
    catch(e){setError(e.message)}finally{setBusy(false)}
  }
  async function saveTemplate(row){
    if(!window.confirm('Save an independent template from '+row.foodName+'?'))return
    setBusy(true);setError('')
    const body={fromEntryId:row.id}
    try{await api(npath+'/templates',{method:'POST',body,idempotencyKey:key.get(body)});key.clear();setTemplateRevision(v=>v+1);setMessage('Template saved.')}
    catch(e){setError(e.message)}finally{setBusy(false)}
  }
  return <div className="page-stack">
    <header className="page-header"><div><h1>Nutrition</h1><p>Record and review your own food log.</p></div></header>
    <section className="card"><Field label="View date" type="date" max={today} value={date} required onChange={v=>{if(v){setDate(v);setSource(null);setCopy(null);setMessage('');setError('')}}}/></section>
    <Feedback error={error} message={message}/>
    {day.loading?<LoadingState/>:day.error?<ErrorState message={day.error} onRetry={day.reload}/>:<>
      <NutritionTotals day={day.data}/>
      <button className="button button-secondary" disabled={busy||!day.data.entries.length} onClick={toggle}>{day.data.complete?'Mark incomplete':'Mark log complete'}</button>
    </>}
    {copy?<CopyEntry key={copy.id} row={copy} date={date} today={today} onSaved={saved} onCancel={()=>setCopy(null)}/>:<EntryForm key={source?source.kind+source.row.id:date} date={date} today={today} source={source} onSaved={saved} onCancel={()=>setSource(null)}/>}
    {day.data?.entries.map(row=><article className="card form-stack" key={row.id}><h3>{row.foodName}</h3><p>{row.calories} kcal · {row.proteinGrams} g protein</p>{row.notes&&<p className="muted">{row.notes}</p>}
      <div className="profile-actions"><button className="button button-secondary" onClick={()=>{setCopy(null);setSource({kind:'edit',row})}}>Edit</button><button className="button button-secondary" onClick={()=>{setSource(null);setCopy(row)}}>Copy</button><button className="button button-secondary" disabled={busy} onClick={()=>saveTemplate(row)}>Save template</button><button className="button button-danger" disabled={busy} onClick={()=>remove(row)}>Delete</button></div>
    </article>)}
    <Templates key={templateRevision} onLog={row=>{setCopy(null);setSource({kind:'template',row})}}/>
  </div>
}
function WeightForm({row,today,units,onSaved,onCancel}){
  const [form,setForm]=useState({logDate:row?.logDate??today,weight:row?String(fromKg(row.weightKg,units)):'',note:row?.note??''})
  const [busy,setBusy]=useState(false),[error,setError]=useState(''),[collision,setCollision]=useState(null)
  const key=useCreateKey()
  const payload=()=>({logDate:form.logDate,weightKg:canonicalWeight(row,form.weight,units),note:form.note})
  function update(field,value){setForm(old=>({...old,[field]:value}));setCollision(null)}
  async function save(e){
    e.preventDefault()
    if(row&&!window.confirm('Save changes to this measurement?'))return
    setBusy(true);setError('')
    const body=payload()
    try{
      const result=await api(wpath+(row?'/'+row.id:''),{method:row?'PATCH':'POST',body,...(row?{version:row.version}:{idempotencyKey:key.get(body)})})
      key.clear();setCollision(null);if(!row)setForm({logDate:today,weight:'',note:''});onSaved(result)
    }catch(e){if(e.code==='WEIGHT_DATE_EXISTS')setCollision({...e.fields,body});else setError(e.message)}
    finally{setBusy(false)}
  }
  async function replace(){
    if(!window.confirm('Replace the existing measurement on '+collision.logDate+'?'+(row?' The original date will be removed.':'')))return
    setBusy(true);setError('')
    const body={existingId:collision.existingId,expectedVersion:collision.existingVersion,weightKg:collision.body.weightKg,note:collision.body.note,confirmation:true,...(row?{sourceId:row.id,sourceVersion:row.version}:{})}
    try{
      const result=await api(wpath+'/day/'+collision.logDate+'/replace',{method:'PUT',body})
      key.clear();setCollision(null);if(!row)setForm({logDate:today,weight:'',note:''});onSaved(result)
    }catch(e){setError(e.message);if(e.status===409)setCollision(null)}
    finally{setBusy(false)}
  }
  return <section className="card form-stack"><h2>{row?'Edit measurement':'Log bodyweight'}</h2>
    <form className="form-stack" onSubmit={save}>
      <Field label="Date" type="date" max={today} required value={form.logDate} onChange={v=>update('logDate',v)}/>
      <Field label={'Weight ('+loadUnit(units)+')'} value={form.weight} onChange={v=>update('weight',v)} type="number" inputMode="decimal" min={0} step="any" required/>
      <Field label="Note (optional)" textarea value={form.note} onChange={v=>update('note',v)} maxLength={500}/>
      <Feedback error={error}/>
      {collision&&<div className="alert form-stack"><strong>Measurement already exists</strong><p>{collision.logDate}: {weightDisplay(collision.weightKg,units)}. Proposed: {weightDisplay(collision.body.weightKg,units)}.</p>{collision.note&&<p>{collision.note}</p>}
        <button type="button" className="button button-danger" disabled={busy} onClick={replace}>Replace measurement</button><button type="button" className="button button-secondary" disabled={busy} onClick={()=>setCollision(null)}>Cancel replacement</button></div>}
      <button className="button button-primary" disabled={busy||!!collision}>{busy?'Saving…':'Save measurement'}</button>
      {row&&<button type="button" className="button button-secondary" onClick={onCancel} disabled={busy}>Cancel</button>}
    </form>
  </section>
}
export function BodyweightPage(){
  const {user,capabilities}=useAuth()
  if(!capabilities.bodyweight)return <Unavailable name="Bodyweight"/>
  return <BodyweightContent key={user.id} user={user}/>
}
function BodyweightContent({user}){
  const today=todayIn(user.timeZone),units=user.units
  const [cursor,setCursor]=useState(''),[editing,setEditing]=useState(null),[preview,setPreview]=useState(null),[stale,setStale]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState(''),[message,setMessage]=useState('')
  const data=useApiData(wpath+'?limit=25'+(cursor?'&cursor='+cursor:''))
  const profile=useApiData('/me/profile')
  const [graphRevision,setGraphRevision]=useState(0)
  const summary=profile.data?.summary
  const acceptedStale=summary?.maintenance!=null&&(!profile.data?.latestWeight||summary.maintenancePreview?.changed||!summary.maintenancePreview)
  function saved(result){
    setEditing(null);setCursor('');setPreview(result.maintenancePreview??null);setStale(result.maintenanceStale);setError('')
    setMessage(result.disabledTargets?'Measurement saved. Previously selected targets are now unavailable and need review.':'Measurement saved.')
    data.reload();profile.reload();setGraphRevision(v=>v+1)
  }
  async function remove(row){
    if(!window.confirm('Delete the measurement for '+row.logDate+'?'))return
    setBusy(true);setError('')
    try{const result=await api(wpath+'/'+row.id,{method:'DELETE',version:row.version});saved(result);setMessage(result.disabledTargets?'Measurement deleted. Previously selected targets need review.':'Measurement deleted.')}
    catch(e){setError(e.message)}finally{setBusy(false)}
  }
  async function review(apply){
    setBusy(true);setError('')
    try{
      await api('/me/calculations/'+(apply?'accept':'dismiss'),{method:'POST',body:apply?{candidateId:preview.candidateId,expectedInputsVersion:preview.expectedInputsVersion}:{candidateId:preview.candidateId}})
      setPreview(null);setStale(!apply);setMessage(apply?'Maintenance estimate accepted. Review your optional targets separately.':'Previous estimate kept. Your measurement was saved.');profile.reload();setGraphRevision(v=>v+1)
    }catch(e){setError(e.message);if(e.status===409){setPreview(null);profile.reload()}}finally{setBusy(false)}
  }
  return <div className="page-stack">
    <header className="page-header"><div><h1>Bodyweight</h1><p>Measurements recorded on your local calendar dates.</p></div></header>
    <Feedback error={error} message={message}/>
    <section className="card form-stack"><h2>Latest measurement</h2>
      {data.loading?<LoadingState/>:data.error?<ErrorState message={data.error} onRetry={data.reload}/>:data.data.latest?<><strong className={styles.latest}>{weightDisplay(data.data.latest.weightKg,units)}</strong><p className="muted">{data.data.latest.logDate}</p></>:<p>No measurements recorded.</p>}
      {(stale||acceptedStale)&&<p className="muted">Your accepted maintenance estimate may be based on earlier measurements. Review it in your fitness profile.</p>}
      <Link to="/settings/profile" className="button button-secondary">Review fitness profile</Link>
    </section>
    {preview&&<section className="card form-stack"><h2>Review maintenance estimate</h2><p>Your measurement is saved. The approximate estimate from your current inputs differs from the previous accepted value. Apply it only if you choose.</p>
      <p>Accepted: {preview.current??'Not selected'}{preview.current!==null?' kcal/day':''} · Candidate: {preview.candidate} kcal/day</p>
      <div className="profile-actions"><button className="button button-primary" disabled={busy} onClick={()=>review(true)}>Apply estimate</button><button className="button button-secondary" disabled={busy} onClick={()=>review(false)}>Keep current</button></div>
    </section>}
    <WeightForm key={editing?.id??'new'} row={editing} today={today} units={units} onSaved={saved} onCancel={()=>setEditing(null)}/>
    <TrackingAnalytics units={units} revision={graphRevision}/>
    <h2>Measurement history</h2>
    {data.loading?<LoadingState/>:data.error?<ErrorState message={data.error} onRetry={data.reload}/>:<>
      {!data.data.items.length&&<section className="card"><p>No measurements to display.</p></section>}
      {data.data.items.map(row=><article className="card form-stack" key={row.id}><div className="page-header"><div><h3>{weightDisplay(row.weightKg,units)}</h3><p className="muted">{row.logDate}</p></div></div>{row.note&&<p>{row.note}</p>}
        <div className="profile-actions"><button className="button button-secondary" onClick={()=>setEditing(row)}>Edit</button><button className="button button-danger" disabled={busy} onClick={()=>remove(row)}>Delete</button></div>
      </article>)}
      <div className="profile-actions">{cursor&&<button className="button button-secondary" onClick={()=>setCursor('')}>First page</button>}{data.data.nextCursor&&<button className="button button-secondary" onClick={()=>setCursor(data.data.nextCursor)}>Next page</button>}</div>
    </>}
  </div>
}
