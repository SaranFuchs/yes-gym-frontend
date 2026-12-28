import {useCallback,useEffect,useRef,useState} from 'react'
import {listPending,discardOwnerPending} from '../utils/pendingWorkouts'
import {AuthContext} from './context'
import {api,onUnauthorized,setSessionCsrf} from '../api/http'
export function AuthProvider({children}) {
  const [session,setSession]=useState(null)
  const [loading,setLoading]=useState(true)
  const [error,setError]=useState('')
  const generation=useRef(0)
  const clear=useCallback(()=>{
    generation.current+=1; setSessionCsrf(null);setSession(null);setLoading(false)
  },[])
  const apply=useCallback(value=>{
    setSessionCsrf(value.csrfToken);setSession(value);setError('');setLoading(false)
  },[])
  const refresh=useCallback(async(signal)=>{
    const current=++generation.current
    setLoading(true);setError('')
    try {
      const value=await api('/auth/session',{signal,publicRequest:true})
      if(current===generation.current) apply(value)
    } catch(e) {
      if(e.name==='AbortError'||current!==generation.current) return
      clear()
      if(e.status!==401) setError(e.message)
    }
  },[apply,clear])
  useEffect(()=>{
    const controller=new AbortController()
    const current=++generation.current
    api('/auth/session',{signal:controller.signal,publicRequest:true}).then(value=>{
      if(current===generation.current)apply(value)
    }).catch(e=>{
      if(e.name==='AbortError'||current!==generation.current)return
      clear()
      if(e.status!==401)setError(e.message)
    })
    const unsubscribe=onUnauthorized(clear)
    return ()=>{controller.abort();unsubscribe()}
  },[apply,clear])
  const login=async(input)=>{
    const current=++generation.current
    const value=await api('/auth/login',{method:'POST',body:input,publicRequest:true})
    if(current===generation.current) apply(value)
    return value
  }
  const logout=async()=>{
    const owner=session?.user?.id
    let pending=[]
    try{if(owner)pending=await listPending(owner)}catch{if(!window.confirm('Local pending edits could not be checked. Log out anyway?'))return false}
    if(pending.length&&!window.confirm('Logging out will discard unsynced workout edits on this device. Continue?'))return false
    await api('/auth/logout',{method:'POST',body:{}})
    if(owner)await discardOwnerPending(owner).catch(()=>{})
    clear()
    return true
  }
  return <AuthContext.Provider value={{session,user:session?.user,capabilities:session?.capabilities,onboarding:session?.onboarding,loading,error,login,logout,refresh,clear}}>{children}</AuthContext.Provider>
}
