import {useEffect,useState} from 'react'
import {Link} from 'react-router-dom'
import {api} from '../api/http'
import {AuthFrame} from './AuthFrame'
import {readLinkToken} from '../utils/tokenLink'
function useLinkToken(){
  const [token]=useState(()=>readLinkToken(window.location))
  useEffect(()=>{if(token)window.history.replaceState(window.history.state,'',window.location.pathname)},[token])
  return token
}
export function ForgotPasswordPage(){
  const [busy,setBusy]=useState(false),[done,setDone]=useState(false),[error,setError]=useState('')
  async function submit(e){
    e.preventDefault()
    const email=new FormData(e.currentTarget).get('email')
    setError('');setBusy(true)
    try {await api('/auth/forgot-password',{method:'POST',body:{email},publicRequest:true});setDone(true)}
    catch(e){setError(e.message)}finally{setBusy(false)}
  }
  return <AuthFrame><h2>Forgot password</h2>
    {error&&<div className="alert alert-error" role="alert">{error}</div>}
    {done?<p role="status">If an active account exists, you may receive a reset email. Check your inbox and spam folder.</p>:<form className="form-stack" onSubmit={submit}><label>Email<input name="email" type="email" autoComplete="email" required/></label><button className="button button-primary" disabled={busy}>Request reset link</button></form>}
    <Link className="text-link" to="/login">Return to login</Link>
  </AuthFrame>
}
export function VerifyEmailPage(){
  const token=useLinkToken()
  const [busy,setBusy]=useState(false),[done,setDone]=useState(false),[error,setError]=useState('')
  async function verify(){
    setError('');setBusy(true)
    try{await api('/auth/verify-email',{method:'POST',body:{verificationToken:token},publicRequest:true});setDone(true)}
    catch(e){setError(e.message)}finally{setBusy(false)}
  }
  return <AuthFrame><h2>Verify email</h2>
    {error&&<div className="alert alert-error" role="alert">{error}</div>}
    {done?<p role="status">Email verified. You can now sign in with your verified email.</p>:token?<><p>Confirm that you want to verify this email address.</p><button className="button button-primary" onClick={verify} disabled={busy}>Verify email</button></>:<p>This verification link is unavailable. Open the email link again or request a fresh link.</p>}
    <Link className="text-link" to="/login">Return to login</Link>
  </AuthFrame>
}
export function ResetPasswordPage(){
  const token=useLinkToken()
  const [busy,setBusy]=useState(false),[done,setDone]=useState(false),[error,setError]=useState('')
  async function submit(e){
    e.preventDefault();setBusy(true);setError('')
    const fields=Object.fromEntries(new FormData(e.currentTarget))
    try{
      if(fields.newPassword!==fields.confirmPassword)throw new Error('Passwords do not match.')
      await api('/auth/reset-password',{method:'POST',body:{token,...fields},publicRequest:true});setDone(true)
    }catch(e){setError(e.message)}finally{setBusy(false)}
  }
  return <AuthFrame><h2>Reset password</h2>
    {error&&<div className="alert alert-error" role="alert">{error}</div>}
    {done?<p role="status">Password changed. All previous sessions are revoked. Sign in again.</p>:token?<form className="form-stack" onSubmit={submit}>
      <label>New password<input type="password" name="newPassword" autoComplete="new-password" minLength={12} required/></label>
      <label>Confirm password<input type="password" name="confirmPassword" autoComplete="new-password" minLength={12} required/></label>
      <button className="button button-primary" disabled={busy}>Reset password</button>
    </form>:<p>This reset link is unavailable. Request a new one.</p>}
    <Link className="text-link" to="/forgot-password">Request another link</Link><Link className="text-link" to="/login">Return to login</Link>
  </AuthFrame>
}
