import {createBrowserRouter,createRoutesFromElements,RouterProvider,Navigate,Route} from 'react-router-dom'
import {AuthProvider} from './auth/AuthProvider'
import {ProtectedRoute} from './auth/ProtectedRoute'
import {OnboardingRoute,ProfileRequired} from './auth/OnboardingRoute'
import {AppLayout} from './layouts/AppLayout'
import {LoginPage} from './pages/LoginPage'
import {InvitePage} from './pages/InvitePage'
import {SettingsPage} from './pages/SettingsPage'
import {NotFoundPage} from './pages/DevelopmentPages'
import {ForgotPasswordPage,VerifyEmailPage,ResetPasswordPage} from './pages/RecoveryPages'
import {ProfilePage} from './pages/ProfilePage'
import {GymChooser,GymPlanPage,PlanPage,ExerciseLibraryPage,DashboardPage} from './pages/GymPages'
import {WorkoutRecordPage,WorkoutHistoryPage,WorkoutEditPage} from './pages/WorkoutPages'
import {ExerciseProgressPage,WorkoutDetailPage} from './pages/ProgressPages'
import {NutritionPage,BodyweightPage} from './pages/TrackingPages'
const router=createBrowserRouter(createRoutesFromElements(<>
    <Route path="/" element={<Navigate to="/dashboard" replace/>}/>
    <Route path="/login" element={<LoginPage/>}/>
    <Route path="/register" element={<InvitePage/>}/>
    <Route path="/forgot-password" element={<ForgotPasswordPage/>}/>
    <Route path="/verify-email" element={<VerifyEmailPage/>}/>
    <Route path="/reset-password" element={<ResetPasswordPage/>}/>
    <Route element={<ProtectedRoute/>}><Route element={<AppLayout/>}>
      <Route path="/settings" element={<SettingsPage/>}/>
      <Route path="/settings/profile" element={<ProfilePage/>}/>
      <Route path="/onboarding/profile" element={<ProfilePage onboarding/>}/>
      <Route element={<ProfileRequired/>}>
        <Route path="/onboarding/gym" element={<GymChooser onboarding/>}/>
        <Route path="/onboarding/plan" element={<PlanPage create onboarding/>}/>
        <Route path="/workout/exercises" element={<ExerciseLibraryPage/>}/>
      </Route>
      <Route element={<OnboardingRoute/>}>
        <Route path="/dashboard" element={<DashboardPage/>}/>
        <Route path="/workout" element={<GymChooser/>}/>
        <Route path="/workout/new" element={<PlanPage create/>}/>
        <Route path="/workout/:gymId" element={<GymPlanPage/>}/>
        <Route path="/workout/:gymId/plan" element={<PlanPage/>}/>
        <Route path="/workout/:gymId/record" element={<WorkoutRecordPage/>}/>
        <Route path="/workout/:gymId/history" element={<WorkoutHistoryPage/>}/>
        <Route path="/workout/:gymId/progress" element={<ExerciseProgressPage/>}/>
        <Route path="/workout/:gymId/history/:sessionId" element={<WorkoutDetailPage/>}/>
        <Route path="/workout/:gymId/history/:sessionId/edit" element={<WorkoutEditPage/>}/>
        <Route path="/nutrition/*" element={<NutritionPage/>}/>
        <Route path="/bodyweight" element={<BodyweightPage/>}/>
      </Route>
    </Route></Route>
    <Route path="*" element={<NotFoundPage/>}/>
  </>))
export default function App(){return <AuthProvider><RouterProvider router={router}/></AuthProvider>}
