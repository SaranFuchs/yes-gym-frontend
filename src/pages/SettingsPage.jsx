import {InstallApp} from '../components/common/InstallApp'
import {discardOwnerPending} from '../utils/pendingWorkouts'
import {useEffect,useState} from 'react'
import {Link} from 'react-router-dom'
import {useAuth} from '../auth/context'
import {api,downloadExport} from '../api/http'
import {LoadingState,ErrorState} from '../components/common/States'
export function SettingsPage(){
  const {user,refresh,clear}=useAuth()
  const [account,setAccount]=useState(null)
  const [sessions,setSessions]=useState([])
  const [error,setError]=useState('')
  const [message,setMessage]=useState('')
  const [busy,setBusy]=useState(false)
  const [attempt,setAttempt]=useState(0)
  useEffect(()=>{
    const controller=new AbortController()
    Promise.all([api('/me/account',{signal:controller.signal}),api('/me/sessions',{signal:controller.signal})])
      .then(([a,s])=>{setAccount(a);setSessions(s.items);setError('')})
      .catch(e=>{if(e.name!=='AbortError')setError(e.message)})
    return ()=>controller.abort()
  },[attempt])
  async function update(e,path){
    e.preventDefault();setBusy(true);setError('');setMessage('')
    const input=Object.fromEntries(new FormData(e.currentTarget))
    try {
      setAccount(await api(path,{method:'PATCH',body:input,version:account.version}))
      setMessage('Settings saved.')
      await refresh()
    } catch(err){setError(err.message)}
    finally{setBusy(false)}
  }
  async function credentialChange(e,path){
    e.preventDefault();setBusy(true);setError('');setMessage('')
    const fields=Object.fromEntries(new FormData(e.currentTarget))
    try{
      if(path.endsWith('change-password')&&fields.newPassword!==fields.confirmPassword)throw new Error('Passwords do not match.')
      if(path.endsWith('/delete')&&!window.confirm('Permanently delete this account and its active data?'))return
      await api(path,{method:'POST',body:fields})
      if(path.endsWith('/delete'))await discardOwnerPending(user.id).catch(()=>{})
      if(path.endsWith('change-password')||path.endsWith('/delete'))clear()
      else setMessage('Request received. Check the new email address for a verification link.')
    }catch(e){setError(e.message)}finally{setBusy(false)}
  }
  async function revoke(id){
    if(!window.confirm('Revoke this device session?'))return
    setBusy(true);setError('')
    try {
      await api('/me/sessions/'+id,{method:'DELETE',body:{}})
      if(sessions.find(s=>s.id===id)?.current)clear()
      else setAttempt(a=>a+1)
    } catch(e){setError(e.message)}
    finally{setBusy(false)}
  }
  async function revokeOthers(){
    if(!window.confirm('Sign out all other devices?'))return
    setBusy(true)
    try{await api('/me/sessions/revoke-others',{method:'POST',body:{}});setAttempt(a=>a+1)}
    catch(e){setError(e.message)}finally{setBusy(false)}
  }
  async function exportOwn(){
    setBusy(true);setError('');setMessage('')
    try{await downloadExport();setMessage('Your ZIP download is ready. Keep the exported files private.')}catch(e){setError(e.message)}finally{setBusy(false)}
  }
  if(!account)return <div className="page-stack"><h1>Settings</h1>{error?<ErrorState message={error} onRetry={()=>setAttempt(a=>a+1)}/>:<LoadingState/>}</div>
  return <div className="page-stack">
    <header className="page-header"><div><h1>Settings</h1><p>Manage your account and preferences.</p></div></header>
    {error&&<ErrorState message={error} onRetry={()=>setAttempt(a=>a+1)}/>}
    {message&&<div className="alert alert-success" role="status">{message}</div>}
    <Link className="button button-secondary" to="/settings/profile">Fitness profile and targets</Link>
    <div className="two-column">
      <section className="card"><h2>Account</h2><form className="form-stack" onSubmit={e=>update(e,'/me/account')} key={account.version}>
        <label>Name<input name="name" required maxLength={100} defaultValue={account.name}/></label>
        <label>Email<input value={user.email} readOnly/></label>
        <button className="button button-primary" disabled={busy}>Save name</button>
      </form></section>
      <section className="card"><h2>Preferences</h2><form className="form-stack" onSubmit={e=>update(e,'/me/preferences')} key={account.version}>
        <label>Units<select name="units" defaultValue={account.units}><option value="metric">Metric (kg/cm)</option><option value="imperial">Imperial (lb/in)</option></select></label>
        <label>Time zone<input name="timeZone" defaultValue={account.timeZone} required list="timezones"/><datalist id="timezones">{(Intl.supportedValuesOf?.('timeZone')??['UTC','Asia/Bangkok']).map(tz=><option value={tz} key={tz}/>)}</datalist></label>
        <button type="button" className="button button-secondary" onClick={e=>{e.currentTarget.form.elements.timeZone.value=Intl.DateTimeFormat().resolvedOptions().timeZone}}>Use device time zone</button>
        <button className="button button-primary" disabled={busy}>Save preferences</button>
      </form></section>
    </div>
    <div className="two-column">
      <section className="card"><h2>Change email</h2><form className="form-stack" onSubmit={e=>credentialChange(e,'/me/account/change-email')}>
        <label>New email<input type="email" name="newEmail" autoComplete="email" required/></label>
        <label>Current password<input type="password" name="currentPassword" autoComplete="current-password" required/></label>
        <button className="button button-secondary" disabled={busy}>Verify new email</button>
        <p className="muted">Your existing email remains active until the new one is verified.</p>
      </form></section>
      <section className="card"><h2>Change password</h2><form className="form-stack" onSubmit={e=>credentialChange(e,'/me/account/change-password')}>
        <label>Current password<input type="password" name="currentPassword" autoComplete="current-password" required/></label>
        <label>New password<input type="password" name="newPassword" autoComplete="new-password" minLength={12} required/></label>
        <label>Confirm new password<input type="password" name="confirmPassword" autoComplete="new-password" minLength={12} required/></label>
        <button className="button button-secondary" disabled={busy}>Change password</button>
      </form></section>
    </div>
    <section className="card"><h2>Device sessions</h2>
      <div className="session-list">{sessions.map(s=><div className="session-row" key={s.id}><div><strong>{s.current?'This device':s.deviceLabel}</strong><p className="muted">Signed in {new Date(s.issuedAt).toLocaleString()}</p></div><button className="button button-secondary" disabled={busy} onClick={()=>revoke(s.id)}>Revoke</button></div>)}</div>
      <button className="button button-secondary" onClick={revokeOthers} disabled={busy||sessions.length<2}>Sign out other devices</button>
    </section>
    <InstallApp/>
    <section className="card form-stack"><h2>Export my data</h2><p>Download your permitted records as CSV files in a ZIP. Keep the file private; deleting your account will not remove copies you have downloaded.</p><button className="button button-secondary" disabled={busy} onClick={exportOwn}>Download CSV ZIP</button></section>
    <section className="card"><h2>Delete account</h2><p>Permanent live-data deletion. Encrypted backups may retain records until their retention period expires.</p><form className="form-stack" onSubmit={e=>credentialChange(e,'/me/account/delete')}>
      <label>Current password<input type="password" name="currentPassword" autoComplete="current-password" required/></label>
      <label>Type DELETE to confirm<input name="confirmation" required pattern="DELETE" autoComplete="off"/></label>
      <button className="button button-danger" disabled={busy}>Delete permanently</button>
    </form></section>
  </div>
}
