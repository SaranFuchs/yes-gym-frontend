import {useState} from 'react'
import {Link,Navigate,useLocation} from 'react-router-dom'
import {returnPath} from '../utils/returnPath'
import {useAuth} from '../auth/context'
import {AuthFrame} from './AuthFrame'
export function LoginPage() {
  const {user,loading,error:sessionError,login}=useAuth()
  const location=useLocation()
  const [error,setError]=useState('')
  const [show,setShow]=useState(false)
  const [busy,setBusy]=useState(false)
  if(user&&!loading) return <Navigate to={returnPath(location.state?.returnTo)} replace/>
  async function submit(e) {
    e.preventDefault()
    const form=new FormData(e.currentTarget)
    setBusy(true);setError('')
    try { await login({email:form.get('email'),password:form.get('password')}) }
    catch(err){setError(err.message)}
    finally{setBusy(false)}
  }
  return <AuthFrame>
    <h2>LOG IN</h2>
    <p className="muted">Sign in to your personal Yes Gym account.</p>
    {(error||sessionError)&&<div role="alert" className="alert alert-error">{error||sessionError}</div>}
    <form className="form-stack" onSubmit={submit}>
      <label>Email<input name="email" type="email" autoComplete="email" required maxLength={254} placeholder="you@example.com"/></label>
      <label>Password<input name="password" type={show?'text':'password'} autoComplete="current-password" required placeholder="Your password"/></label>
      <label className="check-label"><input type="checkbox" checked={show} onChange={e=>setShow(e.target.checked)}/>Show password</label>
      <button className="button button-primary button-wide" disabled={busy||loading}>{busy?'Logging in…':'Log in'}</button>
    </form>
    <Link className="text-link" to="/forgot-password">Forgot password?</Link>
  </AuthFrame>
}
