import {BrowserRouter,Navigate,Route,Routes} from 'react-router-dom'
import {AuthProvider} from './auth/AuthProvider'
import {ProtectedRoute} from './auth/ProtectedRoute'
import {AppLayout} from './layouts/AppLayout'
import {LoginPage} from './pages/LoginPage'
import {InvitePage} from './pages/InvitePage'
import {SettingsPage} from './pages/SettingsPage'
import {DashboardPage,NotFoundPage,PendingPage} from './pages/DevelopmentPages'
import {ForgotPasswordPage,VerifyEmailPage,ResetPasswordPage} from './pages/RecoveryPages'
export default function App(){
  return <BrowserRouter><AuthProvider><Routes>
    <Route path="/" element={<Navigate to="/dashboard" replace/>}/>
    <Route path="/login" element={<LoginPage/>}/>
    <Route path="/register" element={<InvitePage/>}/>
    <Route path="/forgot-password" element={<ForgotPasswordPage/>}/>
    <Route path="/verify-email" element={<VerifyEmailPage/>}/>
    <Route path="/reset-password" element={<ResetPasswordPage/>}/>
    <Route element={<ProtectedRoute/>}><Route element={<AppLayout/>}>
      <Route path="/dashboard" element={<DashboardPage/>}/>
      <Route path="/workout/*" element={<PendingPage title="Workout"/>}/>
      <Route path="/nutrition/*" element={<PendingPage title="Nutrition" capability="nutrition"/>}/>
      <Route path="/bodyweight" element={<PendingPage title="Bodyweight" capability="bodyweight"/>}/>
      <Route path="/settings" element={<SettingsPage/>}/>
    </Route></Route>
    <Route path="*" element={<NotFoundPage/>}/>
  </Routes></AuthProvider></BrowserRouter>
}
