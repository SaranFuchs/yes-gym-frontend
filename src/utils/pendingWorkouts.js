// Only unsynchronized user edits are stored, never authenticated responses or tokens.
const DB='yes-gym-pending-workouts',STORE='edits',TTL=48*60*60*1000
function open(){
  return new Promise((resolve,reject)=>{
    const request=indexedDB.open(DB,1)
    request.onupgradeneeded=()=>request.result.createObjectStore(STORE,{keyPath:'key'})
    request.onsuccess=()=>resolve(request.result)
    request.onerror=()=>reject(request.error)
  })
}
async function run(mode,action){
  const db=await open()
  try{return await new Promise((resolve,reject)=>{
    const tx=db.transaction(STORE,mode),request=action(tx.objectStore(STORE))
    tx.oncomplete=()=>resolve(request.result)
    tx.onabort=tx.onerror=()=>reject(tx.error??new Error('Local draft storage failed.'))
  })}finally{db.close()}
}
export const pendingKey=(ownerId,gymId,draftId)=>[ownerId,gymId,draftId].join(':')
export async function putPending(entry){await run('readwrite',store=>store.put({...entry,key:pendingKey(entry.ownerId,entry.gymId,entry.draftId),expiresAt:Date.now()+TTL}))}
export async function discardPending(ownerId,gymId,draftId){await run('readwrite',store=>store.delete(pendingKey(ownerId,gymId,draftId)))}
export async function listPending(ownerId,gymId){
  const rows=await run('readonly',store=>store.getAll())
  for(const row of rows.filter(r=>r.expiresAt<=Date.now()))await run('readwrite',store=>store.delete(row.key))
  return rows.filter(row=>row.ownerId===ownerId&&(!gymId||row.gymId===gymId)&&row.expiresAt>Date.now())
}
export async function discardOwnerPending(ownerId,gymId){
  for(const row of await listPending(ownerId,gymId))await discardPending(row.ownerId,row.gymId,row.draftId)
}
