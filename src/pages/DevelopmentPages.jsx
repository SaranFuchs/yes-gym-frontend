import {Link} from 'react-router-dom'
import {useAuth} from '../auth/context'
export function DashboardPage(){
  const {user,onboarding}=useAuth()
  return <div className="page-stack"><header className="page-header"><div><h1>Dashboard</h1><p>Welcome, {user.name}.</p></div></header><section className="card"><h2>{onboarding.complete?'Your gyms':'Set up your account'}</h2><p>Workout plan and profile setup are the next implementation phase.</p><Link className="button button-secondary" to="/settings">Account settings</Link></section></div>
}
export function PendingPage({title,capability}){
  const {capabilities}=useAuth()
  return <div className="page-stack"><header className="page-header"><h1>{title}</h1></header><section className="card"><p>{capability&&!capabilities[capability]?'This feature is not available to your account.':'This feature is not yet implemented in this development build.'}</p><Link className="button button-secondary" to="/dashboard">Return to dashboard</Link></section></div>
}
export function NotFoundPage(){
  return <main className="center-state"><h1>Page not found</h1><Link className="button button-secondary" to="/">Return to Yes Gym</Link></main>
}
