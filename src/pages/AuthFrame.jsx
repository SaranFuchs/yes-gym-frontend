import {Dumbbell} from 'lucide-react'
import styles from './LoginPage.module.css'
export function AuthFrame({children}) {
  return <main className={styles.page}>
    <section className={styles.pitch}>
      <div className={styles.brand}><span>YG</span><strong>YES GYM</strong></div>
      <div><h1>EVERY REP.<br/>EVERY GYM.<br/><span>YOUR PLAN.</span></h1><p>Track your own workouts, with a separate plan and history for each gym.</p></div>
      <div className={styles.stat}><Dumbbell size={28} aria-hidden="true"/><div><strong>Built for the gym floor</strong><span>Workout logging on any screen</span></div></div>
    </section>
    <section className={styles.formPanel}><div className={styles.form}>{children}</div></section>
  </main>
}
