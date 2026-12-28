import {useCallback,useEffect,useRef,useState} from 'react'
import {useBeforeUnload,useBlocker} from 'react-router-dom'
import {api} from '../../api/http'
import {putPending,listPending,discardPending} from '../../utils/pendingWorkouts'
import {workoutPayload} from './workoutForm'

export function useDraftSync({initial,ownerId,path}){
  const gymId=initial.gymId,draftId=initial.id
  const [payload,setPayload]=useState(()=>workoutPayload(initial)),[server,setServer]=useState(initial)
  const [status,setStatus]=useState('Loading local edits…'),[error,setError]=useState(''),[conflict,setConflict]=useState(null)
  const [ready,setReady]=useState(false),[unsafe,setUnsafe]=useState(false)
  const current=useRef({payload:workoutPayload(initial),version:initial.version,dirty:false,seq:0,blocked:false})
  const timer=useRef(null),writes=useRef(Promise.resolve()),inFlight=useRef(null),alive=useRef(false)
  const store=useCallback((entry)=>{
    const operation=writes.current.catch(()=>{}).then(()=>putPending({ownerId,gymId,draftId,version:entry.version,payload:entry.payload}))
    writes.current=operation
    return operation
  },[ownerId,gymId,draftId])
  const clear=useCallback(async()=>{
    const operation=writes.current.catch(()=>{}).then(()=>discardPending(ownerId,gymId,draftId))
    writes.current=operation
    await operation
  },[ownerId,gymId,draftId])
  const flush=useCallback(async function flushDraft(){
    clearTimeout(timer.current)
    if(inFlight.current){
      const acknowledged=await inFlight.current
      return acknowledged!==null&&current.current.dirty?flushDraft():acknowledged
    }
    if(current.current.blocked)return null
    if(!current.current.dirty)return current.current.version
    const entry={...current.current}
    const operation=(async()=>{
      if(alive.current){setStatus('Saving…');setError('')}
      try{
        await writes.current.catch(()=>{})
        const result=await api(path,{method:'PATCH',body:{...entry.payload,draftId},version:entry.version})
        current.current.version=result.version
        if(alive.current)setServer(result)
        if(current.current.seq===entry.seq){
          current.current.dirty=false
          await clear().catch(()=>{if(alive.current)setError('Saved on server; local storage could not be cleared.')})
          if(alive.current&&current.current.seq===entry.seq){setStatus('Saved');setUnsafe(false)}
        }else{
          const next={...current.current}
          await store(next).catch(()=>{if(alive.current)setUnsafe(true)})
          if(alive.current)setStatus('Pending changes')
        }
        return result.version
      }catch(e){
        if(e.code==='GYM_ARCHIVED'){
          current.current.blocked=true
          if(alive.current){setConflict({archived:true});setStatus('Paused: gym archived')}
        }else if(e.status===404){
          current.current.blocked=true
          await clear().catch(()=>{})
          if(alive.current){setConflict({unavailable:true});setStatus('Gym unavailable')}
        }else if(e.status===409){
          current.current.blocked=true
          try{const latest=(await api(path)).draft; if(alive.current){setConflict(latest?.id===draftId?latest:{unavailable:true});setStatus('Conflict')}}catch{current.current.blocked=false;if(alive.current)setStatus('Pending connection')}
        }else if(alive.current)setStatus(e.status===400?'Needs review':'Pending connection')
        if(alive.current)setError(e.message)
        return null
      }
    })()
    inFlight.current=operation
    try{return await operation}finally{inFlight.current=null;if(alive.current&&current.current.dirty&&!current.current.blocked&&current.current.seq!==entry.seq)timer.current=setTimeout(flushDraft,750)}
  },[path,draftId,clear,store])
  useEffect(()=>{
    alive.current=true
    let cancelled=false
    listPending(ownerId,gymId).then(rows=>{
      if(cancelled)return
      const local=rows.find(row=>row.draftId===draftId)
      if(local){
        current.current={payload:local.payload,version:local.version,dirty:true,seq:1,blocked:local.version!==initial.version}
        setPayload(local.payload)
        if(local.version!==initial.version){setConflict(initial);setStatus('Conflict')}
        else{setStatus('Pending changes');timer.current=setTimeout(flush,750)}
      }else setStatus('Saved')
      setReady(true)
    }).catch(()=>{if(!cancelled){setReady(true);setStatus('Local storage unavailable');setError('Keep this page open until edits are saved to the server.')}})
    const online=()=>{void flush()}
    window.addEventListener('online',online)
    return()=>{cancelled=true;alive.current=false;clearTimeout(timer.current);window.removeEventListener('online',online)}
  },[ownerId,gymId,draftId,initial,flush])
  const update=next=>{
    if(current.current.blocked)return
    const entry={...current.current,payload:next,seq:current.current.seq+1,dirty:true}
    current.current=entry;setPayload(next);setStatus('Pending changes');setUnsafe(true)
    store(entry).then(()=>{if(alive.current&&current.current.seq===entry.seq)setUnsafe(false)})
      .catch(()=>{if(alive.current){setError('Local storage unavailable. Stay on this page until saved.');setUnsafe(true)}})
    clearTimeout(timer.current);timer.current=setTimeout(flush,750)
  }
  const resolve=async(overwrite)=>{
    if(!conflict||conflict.unavailable||conflict.archived)return
    setError('')
    try{
      if(!overwrite){
        await clear()
        current.current={payload:workoutPayload(conflict),version:conflict.version,dirty:false,seq:current.current.seq+1,blocked:false}
        setPayload(current.current.payload);setServer(conflict);setStatus('Saved');setUnsafe(false)
      }else{
        current.current={...current.current,version:conflict.version,blocked:false,dirty:true}
        await store(current.current);setUnsafe(false);setServer(conflict);setStatus('Pending changes')
      }
      setConflict(null)
      if(overwrite)await flush()
    }catch(e){setError(e.message)}
  }
  const blocker=useBlocker(unsafe)
  useEffect(()=>{
    if(blocker.state==='blocked'){
      if(window.confirm('Edits are not safely saved. Leave this page and risk losing them?'))blocker.proceed()
      else blocker.reset()
    }
  },[blocker])
  useBeforeUnload(useCallback(e=>{if(unsafe){e.preventDefault();e.returnValue=''}},[unsafe]))
  return {payload,server,status,error,ready,conflict,update,resolve,flush,clear}
}
