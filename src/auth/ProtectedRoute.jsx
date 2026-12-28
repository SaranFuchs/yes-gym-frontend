import {Navigate,Outlet} from 'react-router-dom'
import {useAuth} from './context'
import {ErrorState,LoadingState} from '../components/common/States'
export function ProtectedRoute() {
  const {user,loading,error,refresh}=useAuth()
  if(loading) return <main className="center-state"><LoadingState /></main>
  if(error) return <main className="center-state"><ErrorState message={error} onRetry={()=>refresh()}/></main>
  if(!user) return <Navigate to="/login" replace/>
  return <Outlet/>
}
