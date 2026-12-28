import {Navigate,Outlet} from 'react-router-dom'
import {useAuth} from './context'
export function OnboardingRoute(){
  const {onboarding}=useAuth()
  if(!onboarding.profileComplete)return <Navigate to="/onboarding/profile" replace/>
  if(!onboarding.firstPlanCompleted)return <Navigate to="/onboarding/gym" replace/>
  return <Outlet/>
}
export function ProfileRequired(){
  const {onboarding}=useAuth()
  if(!onboarding.profileComplete)return <Navigate to="/onboarding/profile" replace/>
  return <Outlet/>
}
