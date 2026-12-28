import {useState} from 'react'
import {Link,useNavigate} from 'react-router-dom'
import {useAuth} from '../auth/context'
import {api} from '../api/http'
import {useApiData} from '../hooks/useApiData'
import {ErrorState,LoadingState} from '../components/common/States'
import {toKg,fromKg,toCm,fromCm,loadUnit} from '../utils/units'
export function ProfilePage({onboarding=false}){
  const data=useApiData('/me/profile')
  if(data.loading)return <LoadingState/>
  if(data.error)return <ErrorState message={data.error} onRetry={data.reload}/>
  return <ProfileForm initial={data.data} onboarding={onboarding}/>
}
function ProfileForm({initial,onboarding}){
  const {user,refresh}=useAuth()
  const navigate=useNavigate()
  const [profile,setProfile]=useState(initial)
  const [units,setUnits]=useState(user.units)
  const [timeZone,setTimeZone]=useState(user.timeZone==='UTC'?Intl.DateTimeFormat().resolvedOptions().timeZone:user.timeZone)
  const [suitability,setSuitability]=useState(initial.suitability)
  const [error,setError]=useState(''),[message,setMessage]=useState(''),[busy,setBusy]=useState(false)
  const [cutConfirmed,setCutConfirmed]=useState(false)
  const [dismissed,setDismissed]=useState(false)
  const [goal,setGoal]=useState(initial.summary?.goal??'maintain')
  const adult=user.age>=18
  const tracked=adult&&suitability==='eligible'
  const saved=profile.onboarding.profileComplete
  const summary=profile.summary,preview=summary?.maintenancePreview
  const availableCalorie=summary?.goal==='cut'&&!cutConfirmed?null:summary?.suggestions.calorieTarget??null
  async function save(e){
    e.preventDefault();setBusy(true);setError('');setMessage('')
    const values=Object.fromEntries(new FormData(e.currentTarget))
    try{
      const account=await api('/me/account')
      if(account.units!==units||account.timeZone!==timeZone)await api('/me/preferences',{method:'PATCH',body:{units,timeZone},version:account.version})
      let latest=profile
      if(adult&&suitability!==profile.suitability)latest=await api('/me/profile/suitability',{method:'POST',body:{status:suitability,noticeVersion:'1.1'}})
      const input=adult?{age:Number(values.age)}:{}
      if(tracked){
        input.heightCm=profile.profile&&String(fromCm(profile.profile.heightCm,units))===values.height?profile.profile.heightCm:toCm(values.height,units)
        input.sexParameter=values.sexParameter||null;input.activityLevel=values.activityLevel||null
        if(!profile.onboarding.profileComplete)input.initialWeightKg=toKg(values.weight,units)
      }
      const result=await api('/me/profile',{method:'PUT',body:input,version:latest.version})
      setProfile(result);setDismissed(false);setMessage('Profile saved.')
    }catch(e){setError(e.message)}finally{setBusy(false)}
  }
  async function applyMaintenance(){
    setBusy(true);setError('')
    try{setProfile(await api('/me/calculations/accept',{method:'POST',body:{candidateId:preview.candidateId,expectedInputsVersion:preview.expectedInputsVersion}}));setMessage('Maintenance estimate accepted. Your targets remain separate.')}
    catch(e){setError(e.message)}finally{setBusy(false)}
  }
  async function dismiss(){
    setBusy(true);setError('')
    try{await api('/me/calculations/dismiss',{method:'POST',body:{candidateId:preview.candidateId}});setDismissed(true);setMessage('Current maintenance kept. Your profile was saved.')}
    catch(e){setError(e.message)}finally{setBusy(false)}
  }
  async function saveGoal(){
    setBusy(true);setError('')
    try{setProfile(await api('/me/goal',{method:'PUT',body:{goal,cutSuitabilityConfirmed:cutConfirmed}}));setMessage('Goal saved. Review any target separately.')}
    catch(e){setError(e.message)}finally{setBusy(false)}
  }
  async function saveTargets(e){
    e.preventDefault();setBusy(true);setError('')
    const values=Object.fromEntries(new FormData(e.currentTarget))
    const numberOrNull=v=>v===''?null:Number(v)
    try{setProfile(await api('/me/targets',{method:'PUT',body:{calorieTarget:numberOrNull(values.calories),proteinTarget:numberOrNull(values.protein),basisRevision:summary.basisRevision,source:'manual',cutSuitabilityConfirmed:cutConfirmed}}));setMessage('Targets saved.')}
    catch(e){setError(e.message)}finally{setBusy(false)}
  }
  async function useSuggested(){
    if(!window.confirm('Apply the available optional target values?'))return
    setBusy(true);setError('')
    const suggestions=summary.suggestions
    const body={basisRevision:summary.basisRevision,source:'suggested',cutSuitabilityConfirmed:cutConfirmed}
    if(availableCalorie!==null)body.calorieTarget=availableCalorie
    if(suggestions.proteinTarget!==null)body.proteinTarget=suggestions.proteinTarget
    try{setProfile(await api('/me/targets',{method:'PUT',body}));setMessage('Selected targets saved.')}
    catch(e){setError(e.message)}finally{setBusy(false)}
  }
  async function deleteTracking(e){
    e.preventDefault();setBusy(true);setError('')
    const body=Object.fromEntries(new FormData(e.currentTarget))
    try{
      if(!window.confirm('Permanently delete your tracking history while keeping workout data?'))return
      await api('/me/profile/delete-tracking-history',{method:'POST',body})
      setProfile(await api('/me/profile'));setSuitability('declined');setMessage('Tracking history deleted.')
    }catch(e){setError(e.message)}finally{setBusy(false)}
  }
  async function continueSetup(){await refresh();navigate('/onboarding/gym',{replace:true})}
  return <div className="page-stack">
    <header className="page-header"><div><h1>{onboarding?'Set up your profile':'Fitness profile'}</h1><p>Choose your preferences and whether to enable optional adult tracking.</p></div></header>
    {error&&<ErrorState message={error}/>}
    {message&&<div role="status" className="alert alert-success">{message}</div>}
    <section className="card">
      <form className="form-stack" onSubmit={save} key={profile.version+'-'+profile.suitability}>
        <label>Units<select value={units} onChange={e=>setUnits(e.target.value)}><option value="metric">Metric</option><option value="imperial">Imperial</option></select></label>
        <label>Time zone<input value={timeZone} onChange={e=>setTimeZone(e.target.value)} required list="profile-zones"/><datalist id="profile-zones">{['UTC',...(Intl.supportedValuesOf?.('timeZone')??['Asia/Bangkok'])].map(z=><option key={z} value={z}/>)}</datalist></label>
        {adult&&<><label>Age<input name="age" type="number" min={18} max={120} defaultValue={profile.age} required/></label>
        <fieldset className="form-stack"><legend>Are self-directed calorie, protein and weight tracking suitable for you?</legend>
          <p className="muted">Not for pregnancy or breastfeeding, active eating-disorder concerns, or conditions or medicines requiring a prescribed diet. You can choose workout-only use.</p>
          <label className="check-label"><input type="radio" name="suitability" checked={suitability==='eligible'} onChange={()=>setSuitability('eligible')}/>Yes, enable optional tracking</label>
          <label className="check-label"><input type="radio" name="suitability" checked={suitability==='declined'} onChange={()=>setSuitability('declined')}/>No / unsure — workout only</label>
        </fieldset></>}
        {!adult&&<p>Workout-only access. Food and bodyweight tracking are unavailable to younger accounts.</p>}
        {tracked&&<>
          <label>Height ({units==='imperial'?'in':'cm'})<input key={'height-'+units} name="height" type="number" inputMode="decimal" min={units==='imperial'?39.38:100} max={units==='imperial'?98.42:250} step="any" defaultValue={fromCm(profile.profile?.heightCm,units)} required/></label>
          {!saved&&<label>Initial weight ({loadUnit(units)})<input key={'weight-'+units} name="weight" type="number" inputMode="decimal" min={units==='imperial'?66.14:30} max={units==='imperial'?771.61:350} step="any" required/></label>}
          {saved&&profile.latestWeight&&<p>Latest measurement: {Number(fromKg(profile.latestWeight.weightKg,units)).toFixed(1)} {loadUnit(units)} · {profile.latestWeight.logDate}</p>}{saved&&profile.capabilities.bodyweight&&<Link to="/bodyweight">Manage bodyweight measurements</Link>}
          <label>Sex parameter for maintenance estimate<select name="sexParameter" defaultValue={profile.profile?.sexParameter??''}><option value="">Skip / unsure</option><option value="male">Male</option><option value="female">Female</option></select></label>
          <label>Activity level<select name="activityLevel" defaultValue={profile.profile?.activityLevel??''} required><option value="">Choose activity</option><option value="sedentary">Sedentary</option><option value="light">Lightly active</option><option value="moderate">Moderately active</option><option value="very_active">Very active</option><option value="extra_active">Extra active</option></select></label>
        </>}
        <button className="button button-primary" disabled={busy||adult&&suitability==='unknown'}>{busy?'Saving…':'Save profile'}</button>
      </form>
    </section>
    {tracked&&summary&&<>
      <section className="card form-stack"><h2>Estimated maintenance</h2><p className="muted">Approximate energy expenditure, not a measured or clinical value. Optional and not automatically applied.</p>
        <p>Accepted estimate: {summary.maintenance===null?'Not selected':summary.maintenance+' kcal/day'}</p>
        {preview&&preview.changed&&!dismissed?<><p>New estimate: {preview.candidate} kcal/day · estimated BMR {preview.bmr} kcal/day</p><div className="profile-actions"><button className="button button-primary" disabled={busy} onClick={applyMaintenance}>Apply new maintenance</button><button className="button button-secondary" disabled={busy} onClick={dismiss}>Keep current maintenance</button></div></>:!preview?<p>No estimate is available from your current inputs.</p>:null}
      </section>
      <section className="card form-stack"><h2>Goals and optional targets</h2>
        <label>Goal<select value={goal} onChange={e=>{setGoal(e.target.value);setCutConfirmed(false)}}><option value="maintain">Maintain</option><option value="bulk">Bulk</option><option value="cut">Cut</option></select></label>
        {goal==='cut'&&<label className="check-label"><input type="checkbox" checked={cutConfirmed} onChange={e=>setCutConfirmed(e.target.checked)}/>A qualified professional has confirmed reducing energy intake is appropriate for me.</label>}
        <button className="button button-secondary" disabled={busy} onClick={saveGoal}>Save goal</button>
        <p className="muted">Available optional suggestions: {availableCalorie??'unavailable'} kcal/day, {summary.suggestions.proteinTarget??'unavailable'} g protein/day.</p>
        {(availableCalorie!==null||summary.suggestions.proteinTarget!==null)&&<button className="button button-secondary" disabled={busy} onClick={useSuggested}>Review and apply suggestions</button>}
        {summary.targetEntryAvailable?<form className="form-stack" key={summary.basisRevision} onSubmit={saveTargets}>
          <label>Active calorie target (kcal/day)<input name="calories" type="number" inputMode="numeric" min="0" step="1" defaultValue={summary.calories??''}/></label>
          <label>Active protein target (g/day)<input name="protein" type="number" inputMode="decimal" min="0" step=".1" defaultValue={summary.proteinGrams??''}/></label>
          <p className="muted">Leave a target blank to clear it. Values outside the supported suitability limits are rejected.</p>
          <button className="button button-primary" disabled={busy}>Confirm targets</button>
        </form>:<p className="muted">Target entry is unavailable with your current inputs. You may continue without targets.</p>}
      </section>
    </>}
    {adult&&!onboarding&&<section className="card"><h2>Delete tracking history</h2><p>This keeps your workouts and exercise library, turns tracking off, and permanently removes live tracking records. Encrypted backups may retain records temporarily.</p><form className="form-stack" onSubmit={deleteTracking}><label>Current password<input type="password" name="currentPassword" autoComplete="current-password" required/></label><label>Type DELETE TRACKING DATA<input name="confirmation" pattern="DELETE TRACKING DATA" required/></label><button className="button button-danger" disabled={busy}>Delete tracking history</button></form></section>}
    {onboarding?saved&&<button className="button button-primary" onClick={continueSetup}>Continue to gyms</button>:<Link className="button button-secondary" to="/settings" onClick={()=>refresh()}>Return to settings</Link>}
  </div>
}
