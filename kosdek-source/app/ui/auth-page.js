import Link from 'next/link';
import { ArrowLeft, ArrowRight, GraduationCap, ShieldCheck, SlidersHorizontal } from 'lucide-react';
import { demoEnabled } from '@/lib/auth';
import { login, register } from '@/app/actions/account';
import { ActionForm, SubmitButton } from '@/app/ui/form';

export default function AuthPage({ registration = false, next = '', unavailable = false }) {
  const other = (registration ? '/login' : '/register') + (next ? '?next=' + encodeURIComponent(next) : '');
  return <main className="shell auth-page">
    <Link href="/" className="back-link"><ArrowLeft size={17} /> Explore kos</Link>
    <div className="auth-layout">
      <div className="auth-art"><img src="/images/batam-kos.webp" alt="Tropical boarding house courtyard" /><div><strong>Find your next<br />kos near campus.</strong></div></div>
      <div className="auth-card">
        <h1>{registration ? 'Create a student account' : 'Log in to Kosdek'}</h1>
        <p>{registration ? 'Make a shortlist of your favorite kos.' : 'Log in to save your favorite kos or access your dashboard.'}</p>
        <ActionForm action={registration ? register : login}>
          <input type="hidden" name="next" value={next} />
          {registration && <label>Name<input name="Name" autoComplete="name" required maxLength={100} /></label>}
          <label>Email<input name="Email" type="email" autoComplete="email" placeholder="you@example.com" required maxLength={254} /></label>
          <label>Password<input name="Password" type="password" autoComplete={registration ? 'new-password' : 'current-password'} required minLength={registration ? 8 : undefined} maxLength={128} /></label>
          <SubmitButton pendingLabel="Please wait…">{registration ? 'Create account' : 'Log in'} <ArrowRight size={17} /></SubmitButton>
        </ActionForm>
        <p className="auth-switch">{registration ? 'Already have an account?' : 'New to Kosdek?'} <Link href={other}>{registration ? 'Log in' : 'Create a student account'}</Link></p>
        {!registration && demoEnabled && <section className="demo-options">
          <h2>Try a demo account</h2>
          {unavailable && <p className="form-error">That demo account is disabled.</p>}
          <div>{[
            ['student-demo', 'Student', GraduationCap],
            ['admin-demo', 'Admin', ShieldCheck],
            ['system-demo', 'System team', SlidersHorizontal],
          ].map(([id, role, Icon]) => <form action="/api/auth/demo" method="post" key={id}>
            <input type="hidden" name="demo" value={id} />
            {id === 'student-demo' && <input type="hidden" name="next" value={next} />}
            <button className="button outline"><Icon size={17} /> {role}</button>
          </form>)}</div>
        </section>}
      </div>
    </div>
  </main>;
}
