import {useRef} from 'react'
export const blankSlot=()=>({key:crypto.randomUUID(),exerciseId:'',targetSets:null,targetReps:null,targetLoadKg:null,notes:''})
export const blankDay=n=>({key:crypto.randomUUID(),name:'Day '+n,exercises:[blankSlot()]})
export const newPlan=()=>({days:[blankDay(1)]})
export function planForm(plan){
  return {days:plan.days.map(d=>({...d,key:d.dayId,exercises:d.exercises.map(e=>({...e,key:e.slotId}))}))}
}
export function planPayload(plan){
  return {days:plan.days.map(d=>({...(d.dayId?{dayId:d.dayId}:{}),name:d.name,exercises:d.exercises.map(s=>({...(s.slotId?{slotId:s.slotId}:{}),exerciseId:s.exerciseId,targetSets:s.targetSets,targetReps:s.targetReps,targetLoadKg:s.targetLoadKg,notes:s.notes}))}))}
}
export function useRequestKey(){
  const ref=useRef(null)
  return value=>{
    const text=JSON.stringify(value)
    if(ref.current?.text!==text)ref.current={text,id:crypto.randomUUID()}
    return ref.current.id
  }
}
