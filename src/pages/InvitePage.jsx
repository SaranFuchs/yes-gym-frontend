import {useEffect,useState} from 'react'
import {Link} from 'react-router-dom'
import {api} from '../api/http'
import {readLinkToken} from '../utils/tokenLink'
import {AuthFrame} from './AuthFrame'
export function InvitePage() {
  const [token]=useState(()=>readLinkToken(window.location))
  const [result,setResult]=useState(null)
  const [email,setEmail]=useState('')
  const [age,setAge]=useState('')
  const [pending,setPending]=useState(false)
  const [error,setError]=useState('')
  const [message,setMessage]=useState('')
  const [busy,setBusy]=useState(false)
  const [attempt,setAttempt]=useState(0)
  useEffect(()=>{
    if(!token) return
    // Keep token in component memory, not URL, browser storage, or telemetry.
    window.history.replaceState(window.history.state,'',window.location.pathname)
    const controller=new AbortController()
    api('/auth/invite/inspect',{method:'POST',body:{invitationToken:token},publicRequest:true,signal:controller.signal})
      .then(setResult).catch(e=>{if(e.name!=='AbortError')setError(e.message)})
    return ()=>controller.abort()
  },[token,attempt])
  async function register(e) {
    e.preventDefault();setError('');setBusy(true)
    const form=new FormData(e.currentTarget)
    try{
      if(form.get('password')!==form.get('confirmPassword'))throw new Error('Passwords do not match.')
      await api('/auth/register',{method:'POST',publicRequest:true,body:{invitationToken:token,name:form.get('name'),email,password:form.get('password'),age:Number(age),noticeVersion:'1.1',guardianPermission:form.has('guardianPermission')}})
      setPending(true)
    }catch(e){setError(e.message)}finally{setBusy(false)}
  }
  async function resend(){
    setBusy(true);setError('');setMessage('')
    try{await api('/auth/resend-verification',{method:'POST',publicRequest:true,body:{email,invitationToken:token}});setMessage('Request received. Check your inbox and spam folder.')}
    catch(e){setError(e.message)}finally{setBusy(false)}
  }
  return <AuthFrame>
    <h2>REGISTER</h2>
    {error&&<div className="alert alert-error" role="alert">{error}</div>}
    {!token?<p>You'll need an invitation to register.</p>:!result?(error?<button className="button button-secondary" onClick={()=>{setError('');setAttempt(a=>a+1)}}>Try again</button>:<p role="status">Checking invitation…</p>):!result.valid?<p>This invitation is unavailable. Ask the owner for a new one.</p>:pending?
      <div className="form-stack"><p>Your request was received. Check your inbox and spam folder for a verification link. Your account is not active until you verify your email.</p>
      {message&&<p role="status">{message}</p>}
      <button className="button button-primary" disabled={busy} onClick={resend}>Resend verification</button>
      <button className="button button-secondary" disabled={busy} onClick={()=>{setPending(false);setMessage('')}}>Correct email / start again</button></div>:
      <form className="form-stack" onSubmit={register}>
        <label>Name<input name="name" autoComplete="name" maxLength={100} required/></label>
        <label>Email<input type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} required maxLength={254}/></label>
        <label>Age (years)<input type="number" inputMode="numeric" min={result.allowMinor?13:18} max={120} value={age} onChange={e=>setAge(e.target.value)} required/></label>
        <label>Password<input name="password" type="password" autoComplete="new-password" minLength={12} maxLength={72} required/></label>
        <label>Confirm password<input name="confirmPassword" type="password" autoComplete="new-password" minLength={12} maxLength={72} required/></label>
        <p className="muted">Yes Gym stores your account details and permitted personal fitness records. The infrastructure owner has technical access to hosted data. Deleted records may remain in encrypted backups for up to 30 days. The service is private and is not medical advice. Accounts aged 13–17 require approved guardian permission and have workout-only access; younger accounts are not supported.</p>
        <label className="check-label"><input type="checkbox" required/>I acknowledge the data and privacy notice.</label>
        {result.allowMinor&&Number(age)>=13&&Number(age)<18&&<label className="check-label"><input name="guardianPermission" type="checkbox" required/>I have permission from my parent or guardian to use Yes Gym.</label>}
        <button className="button button-primary button-wide" disabled={busy}>{busy?'Submitting…':'Create account'}</button>
      </form>}
    <Link className="text-link" to="/login">Return to login</Link>
  </AuthFrame>
}
