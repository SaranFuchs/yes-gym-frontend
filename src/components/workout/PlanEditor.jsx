import {useState} from 'react'
import {ArrowDown,ArrowUp,Plus,Trash2} from 'lucide-react'
import {api} from '../../api/http'
import {fromKg,toKg,loadUnit} from '../../utils/units'
import styles from './WorkoutPlanEditor.module.css'
import {blankSlot,blankDay,useRequestKey} from './planForm'
const conventions={weighted:[['barbell_total','Barbell total (including bar)'],['machine_display','Machine display'],['external_total','External total'],['dumbbell_pair','Per dumbbell (pair)'],['dumbbell_single','Per dumbbell (single)']],bodyweight:[['none','No external load']],assisted:[['assistance_kg','Assistance']]}
export function ExerciseCreator({onCreated}){
  const [show,setShow]=useState(false),[type,setType]=useState('weighted'),[error,setError]=useState(''),[busy,setBusy]=useState(false)
  const requestKey=useRequestKey()
  async function submit(e){
    e.preventDefault();e.stopPropagation();setBusy(true);setError('')
    const input=Object.fromEntries(new FormData(e.currentTarget))
    try{const exercise=await api('/me/exercises',{method:'POST',body:input,idempotencyKey:requestKey(input)});onCreated(exercise);setShow(false)}
    catch(e){setError(e.message)}finally{setBusy(false)}
  }
  return <div className="card form-stack">
    <button type="button" className="button button-secondary" onClick={()=>setShow(s=>!s)}>{show?'Cancel new exercise':'Create exercise'}</button>
    {show&&<form className="form-stack" onSubmit={submit}>
      {error&&<p role="alert" className="alert alert-error">{error}</p>}
      <label>Name<input name="displayName" maxLength={120} required/></label>
      <label>Type<select name="type" value={type} onChange={e=>setType(e.target.value)}><option value="weighted">Weighted</option><option value="bodyweight">Bodyweight only</option><option value="assisted">Assisted</option></select></label>
      <label>Load convention<select name="loadConvention" key={type}>{conventions[type].map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></label>
      <button className="button button-primary" disabled={busy}>Create and select</button>
    </form>}
  </div>
}
function move(items,index,direction){
  const to=index+direction;if(to<0||to>=items.length)return items
  const next=[...items];[next[index],next[to]]=[next[to],next[index]];return next
}
export function PlanEditor({plan,onChange,library,units,copySlots=[]}){
  const lookup=new Map(library.map(e=>[e.id,e]))
  const updateDay=(di,patch)=>onChange({days:plan.days.map((d,i)=>i===di?{...d,...patch}:d)})
  const updateSlot=(di,si,patch)=>updateDay(di,{exercises:plan.days[di].exercises.map((s,i)=>i===si?{...s,...patch}:s)})
  const numeric=v=>v===''?null:Number(v)
  return <div className={styles.editor}>
    <label className={styles.dayCount}>Number of workout days<select value={plan.days.length} onChange={e=>onChange({days:Array.from({length:Number(e.target.value)},(_,i)=>plan.days[i]??blankDay(i+1))})}>{[1,2,3,4,5,6,7].map(n=><option key={n}>{n}</option>)}</select></label>
    {plan.days.map((day,di)=><section className={styles.day} key={day.key}>
      <header><div><p className="eyebrow">Day {di+1}</p><h3>{day.name}</h3></div><label>Day name<input required maxLength={100} value={day.name} onChange={e=>updateDay(di,{name:e.target.value})}/></label></header>
      <div className="profile-actions"><button type="button" className="button button-secondary" disabled={di===0} onClick={()=>onChange({days:move(plan.days,di,-1)})}>Move day up</button><button type="button" className="button button-secondary" disabled={di===plan.days.length-1} onClick={()=>onChange({days:move(plan.days,di,1)})}>Move day down</button></div>
      <div className={styles.exercises}>{day.exercises.map((slot,si)=>{
        const exercise=lookup.get(slot.exerciseId)
        const matching=copySlots.filter(c=>c.exerciseId===slot.exerciseId)
        return <article className={styles.exercise} key={slot.key}>
          <div className={styles.exerciseHead}><strong>Exercise {si+1}</strong><div><button type="button" aria-label="Move exercise up" disabled={si===0} onClick={()=>updateDay(di,{exercises:move(day.exercises,si,-1)})}><ArrowUp size={17}/></button><button type="button" aria-label="Move exercise down" disabled={si===day.exercises.length-1} onClick={()=>updateDay(di,{exercises:move(day.exercises,si,1)})}><ArrowDown size={17}/></button><button type="button" aria-label="Remove exercise" disabled={day.exercises.length===1} onClick={()=>updateDay(di,{exercises:day.exercises.filter((_,i)=>i!==si)})}><Trash2 size={17}/></button></div></div>
          <label>Exercise<select required value={slot.exerciseId} onChange={e=>{const selected=lookup.get(e.target.value);updateSlot(di,si,{exerciseId:e.target.value,slotId:undefined,targetLoadKg:selected?.type==='bodyweight'?null:slot.targetLoadKg})}}><option value="">Choose from library</option>{library.filter(e=>!e.archived||e.id===slot.exerciseId).map(e=><option value={e.id} key={e.id}>{e.displayName}{e.archived?' (archived)':''}</option>)}</select></label>
          {matching.length>0&&<label>Copy existing targets (one time)<select value="" onChange={e=>{const source=matching.find(s=>s.copyId===e.target.value);if(source)updateSlot(di,si,{targetSets:source.targetSets,targetReps:source.targetReps,targetLoadKg:source.targetLoadKg,notes:source.notes})}}><option value="">Enter targets manually</option>{matching.map(s=><option key={s.copyId} value={s.copyId}>{s.label} · {s.targetSets??'–'} sets × {s.targetReps??'–'} reps · {s.targetLoadKg===null?'–':fromKg(s.targetLoadKg,units)+' '+loadUnit(units)}</option>)}</select></label>}
          <div className={styles.targets}><label>Target sets<input type="number" inputMode="numeric" min="1" max="20" value={slot.targetSets??''} onChange={e=>updateSlot(di,si,{targetSets:numeric(e.target.value)})}/></label><label>Target reps<input type="number" inputMode="numeric" min="1" max="100" value={slot.targetReps??''} onChange={e=>updateSlot(di,si,{targetReps:numeric(e.target.value)})}/></label>
          {exercise?.type!=='bodyweight'&&<LoadInput key={slot.key+'-'+units} label={(exercise?.type==='assisted'?'Assistance':exercise?.loadConvention?.startsWith('dumbbell')?'Per dumbbell':'Target load')+' ('+loadUnit(units)+')'} value={slot.targetLoadKg} units={units} onChange={v=>updateSlot(di,si,{targetLoadKg:v})}/>}</div>
          <label>Notes<textarea value={slot.notes} maxLength={500} onChange={e=>updateSlot(di,si,{notes:e.target.value})}/></label>
        </article>
      })}</div>
      <button type="button" className="button button-secondary" disabled={day.exercises.length>=30} onClick={()=>updateDay(di,{exercises:[...day.exercises,blankSlot()]})}><Plus size={17}/>Add exercise</button>
    </section>)}
  </div>
}
function LoadInput({label,value,units,onChange}){
  // Preserve the string while typing: rounding canonical units happens on blur.
  const [editing,setEditing]=useState(null)
  return <label>{label}<input type="number" inputMode="decimal" min="0" max={units==='imperial'?2204.62:1000} step="any" value={editing??fromKg(value,units)} onFocus={()=>setEditing(String(fromKg(value,units)))} onChange={e=>{setEditing(e.target.value);onChange(e.target.value===''?null:toKg(e.target.value,units))}} onBlur={()=>setEditing(null)}/></label>
}
