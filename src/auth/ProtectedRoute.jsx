import {Navigate,Outlet,useLocation} from 'react-router-dom'
import {useAuth} from './context'
import {ErrorState,LoadingState} from '../components/common/States'
export function ProtectedRoute() {
  const {user,loading,error,refresh}=useAuth()
  const location=useLocation()
  if(loading) return <main className="center-state"><LoadingState /></main>
  if(error) return <main className="center-state"><ErrorState message={error} onRetry={()=>refresh()}/></main>
  if(!user) return <Navigate to="/login" replace state={{returnTo:location.pathname+location.search}}/>
  return <Outlet/>
}
