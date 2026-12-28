import {useEffect,useState} from 'react'
import {api} from '../api/http'
export function useApiData(path){
  const [result,setResult]=useState({path:null,data:null,error:null})
  const [attempt,setAttempt]=useState(0)
  useEffect(()=>{
    if(!path)return
    const controller=new AbortController()
    api(path,{signal:controller.signal}).then(data=>setResult({path,data,error:null}))
      .catch(error=>{if(error.name!=='AbortError')setResult({path,data:null,error:error.message,errorStatus:error.status})})
    return()=>controller.abort()
  },[path,attempt])
  return {data:result.path===path?result.data:null,error:result.path===path?result.error:null,errorStatus:result.path===path?result.errorStatus:null,loading:result.path!==path||!result.data&&!result.error,reload:()=>{setResult({path:null,data:null,error:null});setAttempt(x=>x+1)}}
}
