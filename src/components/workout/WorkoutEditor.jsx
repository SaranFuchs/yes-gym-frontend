import {useState} from 'react'
import {ExerciseCreator} from './PlanEditor'
import {fromKg,toKg,loadUnit} from '../../utils/units'
import {statusLabel,todayIn} from './workoutForm'
import styles from './WorkoutEditor.module.css'
const label=type=>type==='assisted'?'Assistance':'Load'
const value=(n,units)=>n==null?'—':fromKg(n,units)+' '+loadUnit(units)
export function SetSummary({sets,type,units}){
  return sets.length?<ol className={styles.setSummary}>{sets.map((s,i)=><li key={i}>{s.reps??'—'} reps{type!=='bodyweight'?' · '+value(s.loadKg,units):''}</li>)}</ol>:<p className="muted">No measured sets</p>
}
export function WorkoutEditor({payload,metadata,library:initialLibrary,units,timeZone,onChange,disabled=false}){
  const [library,setLibrary]=useState(initialLibrary),[extra,setExtra]=useState('')
  const entries=new Map([...library.map(e=>[e.id,{...e,exerciseName:e.displayName}]),...metadata.map(e=>[e.exerciseId,e])])
  const changeRow=(i,patch)=>onChange({...payload,exercises:payload.exercises.map((e,j)=>i===j?{...e,...patch}:e)})
  function add(id){
    if(!id||payload.exercises.some(e=>e.exerciseId===id)||payload.exercises.length>=40)return
    onChange({...payload,exercises:[...payload.exercises,{exerciseId:id,slotId:null,sets:[],notes:''}]});setExtra('')
  }
  return <div className="form-stack">
    <fieldset disabled={disabled} className={styles.fields}>
      <section className="card"><label>Completion date<input type="date" required max={todayIn(timeZone)} value={payload.completionDate} onChange={e=>onChange({...payload,completionDate:e.target.value})}/></label></section>
      {payload.exercises.map((row,i)=>{
        const meta=entries.get(row.exerciseId)??{exerciseName:'Exercise '+row.exerciseId,type:'weighted'},target=meta.targetSnapshot
        const showLoad=meta.type!=='bodyweight'
        return <section className="card form-stack" key={row.exerciseId}>
          <div className={styles.title}><div><h2>{meta.exerciseName}</h2><p className="muted">{row.slotId?'Planned exercise':'Extra exercise'} · {meta.loadConvention?.replaceAll('_',' ')??''}</p></div>{!row.slotId&&<button type="button" className="button button-secondary" onClick={()=>onChange({...payload,exercises:payload.exercises.filter((_,j)=>j!==i)})}>Remove</button>}</div>
          {row.slotId&&target&&<div className={styles.context}><strong>Original target</strong><span>{target.targetSets??'—'} sets × {target.targetReps??'—'} reps{showLoad?' · '+value(target.targetLoadKg,units):''}</span>{target.notes&&<p>{target.notes}</p>}</div>}
          {meta.previous&&<details className={styles.context}><summary>Previous workout · {meta.previous.completionDate}</summary><SetSummary sets={meta.previous.sets} type={meta.type} units={units}/></details>}
          <div className={styles.sets}>
            {row.sets.map((set,j)=><div className={styles.set} key={j}><strong>Set {j+1}</strong><label>Reps<input aria-label={'Set '+(j+1)+' reps'} type="number" min="0" max="1000" step="1" inputMode="numeric" value={set.reps??''} onChange={e=>changeRow(i,{sets:row.sets.map((s,k)=>j===k?{...s,reps:e.target.value===''?null:Number(e.target.value)}:s)})}/></label>{showLoad&&<label>{label(meta.type)} ({loadUnit(units)})<input type="number" inputMode="decimal" min="0" step="0.001" max={fromKg(1000,units)} value={fromKg(set.loadKg,units)} onChange={e=>changeRow(i,{sets:row.sets.map((s,k)=>j===k?{...s,loadKg:e.target.value===''?null:toKg(e.target.value,units)}:s)})}/></label>}<button type="button" className="button button-secondary" aria-label={'Remove set '+(j+1)} onClick={()=>changeRow(i,{sets:row.sets.filter((_,k)=>j!==k)})}>Remove</button></div>)}
          </div>
          {!row.sets.length&&<p className="muted">No sets recorded. Add a set or leave skipped; notes can document an unmeasured result.</p>}
          <button type="button" className="button button-secondary" disabled={row.sets.length>=50} onClick={()=>changeRow(i,{sets:[...row.sets,{reps:null,loadKg:null}]})}>Add set</button>
          <label>Exercise notes<textarea maxLength={500} value={row.notes} onChange={e=>changeRow(i,{notes:e.target.value})}/></label>
        </section>
      })}
      <section className="card form-stack">
        <h2>Add extra exercise</h2><label>Exercise<select value={extra} onChange={e=>setExtra(e.target.value)}><option value="">Select exercise</option>{library.filter(e=>!e.archived&&!payload.exercises.some(row=>row.exerciseId===e.id)).map(e=><option value={e.id} key={e.id}>{e.displayName}</option>)}</select></label>
        <button type="button" disabled={!extra||payload.exercises.length>=40} className="button button-secondary" onClick={()=>add(extra)}>Add exercise</button>
      </section>
      <ExerciseCreator onCreated={exercise=>{setLibrary(rows=>rows.some(e=>e.id===exercise.id)?rows:[...rows,exercise]);add(exercise.id)}}/>
      <section className="card"><label>Workout notes<textarea maxLength={500} value={payload.notes} onChange={e=>onChange({...payload,notes:e.target.value})}/></label></section>
    </fieldset>
  </div>
}
export function WorkoutSummary({workout,units}){
  return <div className="form-stack"><p className="muted">{workout.completionDate} · Day {workout.dayNumber} · Cycle {workout.cycleNumber} · Plan revision {workout.planRevision}{workout.cycleCorrected?' · Corrected cycle':''}{workout.cycleStatus?' · '+workout.cycleStatus:''}</p>
    {workout.exercises.map(e=><div className={styles.context} key={e.exerciseId}><strong>{e.exerciseName}</strong><p className="muted">{e.loadConvention?.replaceAll('_',' ')}{e.slotId?' · Planned':' · Extra'}</p>{e.targetSnapshot?.targetSets!=null&&<p>Recorded target: {e.targetSnapshot.targetSets} × {e.targetSnapshot.targetReps??'—'}{e.type!=='bodyweight'?' · '+value(e.targetSnapshot.targetLoadKg,units):''}</p>}<SetSummary sets={e.sets} type={e.type} units={units}/>{e.notes&&<p>{e.notes}</p>}{e.progressionStatus&&<p>{statusLabel(e.progressionStatus)}</p>}</div>)}
    {workout.notes&&<p>{workout.notes}</p>}
  </div>
}
