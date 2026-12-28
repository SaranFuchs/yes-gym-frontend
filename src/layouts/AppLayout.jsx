import {Dumbbell,Home,LogOut,Salad,Settings,Scale} from 'lucide-react'
import {NavLink,Outlet,useNavigate} from 'react-router-dom'
import {useState} from 'react'
import {useAuth} from '../auth/context'
import styles from './AppLayout.module.css'
export function AppLayout(){
  const {user,capabilities,logout}=useAuth()
  const [error,setError]=useState('')
  const [busy,setBusy]=useState(false)
  const navigate=useNavigate()
  const items=[
    {to:'/dashboard',label:'Dashboard',icon:Home},
    {to:'/workout',label:'Workout',icon:Dumbbell},
    ...(capabilities.nutrition?[{to:'/nutrition',label:'Nutrition',icon:Salad}]:[]),
    ...(capabilities.bodyweight?[{to:'/bodyweight',label:'Bodyweight',icon:Scale}]:[]),
    {to:'/settings',label:'Settings',icon:Settings}
  ]
  const signOut=async()=>{
    setBusy(true);setError('')
    try {if(await logout())navigate('/login',{replace:true})}
    catch(e){setError(e.message)}
    finally{setBusy(false)}
  }
  return <div className={styles.shell}>
    <aside className={styles.sidebar}>
      <NavLink to="/dashboard" className={styles.brand}><span className={styles.brandMark}>YG</span><span>YES GYM</span></NavLink>
      <div className={styles.profile}><span aria-hidden="true">{user.name.slice(0,1)}</span><div><strong>{user.name}</strong></div></div>
      <nav aria-label="Main navigation">{items.map(({to,label,icon:Icon})=><NavLink key={to} to={to} className={({isActive})=>isActive?styles.active:''}><Icon size={20} aria-hidden="true"/><span>{label}</span></NavLink>)}</nav>
      <button className={styles.logout} disabled={busy} onClick={signOut}><LogOut size={20}/><span>{busy?'Signing out…':'Log out'}</span></button>
    </aside>
    <header className={styles.mobileHeader}><strong>YES <span>GYM</span></strong><button type="button" className="mobile-logout" onClick={signOut} disabled={busy}>Log out</button></header>
    <main className={styles.content}>{error&&<div className="alert alert-error" role="alert">{error}</div>}<Outlet/></main>
    <nav aria-label="Mobile navigation" className={styles.bottomNav} style={{gridTemplateColumns:'repeat('+items.length+', minmax(0, 1fr))'}}>{items.map(({to,label,icon:Icon})=><NavLink key={to} to={to}><Icon size={20} aria-hidden="true"/><span>{label}</span></NavLink>)}</nav>
  </div>
}
