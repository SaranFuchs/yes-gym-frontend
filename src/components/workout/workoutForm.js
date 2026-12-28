export function workoutPayload(row){
  return {completionDate:row.completionDate,notes:row.notes??'',exercises:row.exercises.map(e=>({exerciseId:e.exerciseId,slotId:e.slotId??null,notes:e.notes??'',sets:e.sets.map(s=>({reps:s.reps,loadKg:s.loadKg}))}))}
}
export function performedSetCount(payload){return payload.exercises.reduce((sum,e)=>sum+e.sets.filter(s=>s.reps!==null).length,0)}
export const statusLabel=status=>({READY_TO_PROGRESS:'Ready to progress',MAINTAIN:'Maintain',NOT_APPLICABLE:'Not applicable'}[status]??'Not assessed')
export function todayIn(zone){return new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date())}
