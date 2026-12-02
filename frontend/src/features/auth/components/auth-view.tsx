'use client';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { useAuth } from '../hooks/use-auth';
import { api } from '@/lib/api/account-client';
import type { AccountUser } from '@/features/account/types/account.types';
import { useMutation } from '@/features/account/hooks/use-resource';
import { Feedback } from '@/features/account/components/account-ui';
import { AccountIcon } from '@/features/account/components/account-icon';
import styles from './auth.module.css';
import { safeReturnPath } from '@/lib/auth/return-path';
export function AuthView({ mode }: { mode: 'login' | 'register' | 'recover' }) {
  const router = useRouter(), search = useSearchParams(), auth = useAuth(), action = useMutation();
  const [showPassword, setShowPassword] = useState(false);
  const register = mode === 'register', recover = mode === 'recover';
  const destination = search.get('next');
  const next = safeReturnPath(destination);
  const continuation = destination ? '?next=' + encodeURIComponent(next) : '';
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const password = String(form.get('password') || '');
    if ((register || recover) && password !== form.get('confirmPassword')) { action.setError('The passwords do not match.'); return; }
    await action.run(async () => {
      if (recover) {
        const response = await api<{ message: string }>('/auth/recover', { method: 'POST', body: { email: form.get('email'), recoveryCode: String(form.get('recoveryCode')).trim(), newPassword: password } });
        auth.accept({ user: null, csrfToken: null });
        action.setSuccess(response.message); return;
      }
      const body = register ? { name: form.get('name'), email: form.get('email'), password, terms: form.get('terms') === 'on' } : { email: form.get('email'), password };
      const response = await api<{ user: AccountUser; csrfToken: string; recoveryCode?: string }>('/auth/' + (register ? 'register' : 'login'), { method: 'POST', body });
      auth.accept(response); router.replace(next); router.refresh();
    });
  }
  return <div className={styles.page}>
    <section className={styles.visual} aria-label="Make it happen">
      <div className={styles.visualCopy}><p className={styles.eyebrow}>MAKE IT HAPPEN.</p><h1>Your ideas.<br/>Your next chapter.</h1><p>A place for everything you make. Keep your orders, projects and account together.</p></div>
      {/* This image is decorative product artwork supplied with the project. */}
      <img className={styles.product} src="/images/navigation/p3c.webp" alt=""/>
      <p className={styles.visualFoot}>Built for makers. Made for you.</p>
    </section>
    <section className={styles.formPanel}>
      <div className={styles.formWrap}>
        <Link className={styles.back} href="/">Back to store</Link>
        <p className={styles.eyebrow}>BAMBU LAB ACCOUNT</p>
        <h2>{register ? 'Start making more.' : recover ? 'Get back to creating.' : 'Welcome back.'}</h2>
        <p className={styles.subtitle}>{register ? 'Create your account. Your next idea is waiting.' : recover ? 'Reset your password using your saved recovery code.' : 'Sign in to your account and pick up where you left off.'}</p>
        <Feedback error={action.error} success={action.success}/>
        <form onSubmit={submit} className={styles.form}>
          {register && <label>Full name<input name="name" autoComplete="name" required minLength={2} maxLength={80} placeholder="Your full name"/></label>}
          <label>Email address<input name="email" type="email" autoComplete="email" required maxLength={254} placeholder="you@example.com"/></label>
          {recover && <label>Recovery code<input name="recoveryCode" autoComplete="off" required pattern="[a-fA-F0-9]{32}" minLength={32} maxLength={32} placeholder="Your 32-character recovery code"/><small>Use the code saved when you registered or generated in settings. Each code works once.</small></label>}
          <label>{recover ? 'New password' : 'Password'}<span className={styles.passwordField}><input name="password" type={showPassword ? 'text' : 'password'} autoComplete={register || recover ? 'new-password' : 'current-password'} required minLength={register || recover ? 15 : 1} maxLength={128} placeholder={register || recover ? 'At least 15 characters' : 'Enter your password'}/><button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword(!showPassword)}>{showPassword ? 'Hide' : 'Show'}</button></span>{(register || recover) && <small>A long, unique passphrase works best. Spaces are welcome.</small>}</label>
          {(register || recover) && <label>Confirm password<input name="confirmPassword" type={showPassword ? 'text' : 'password'} autoComplete="new-password" required minLength={15} maxLength={128} placeholder="Enter the password again"/></label>}
          {register && <label className={styles.checkbox}><input name="terms" type="checkbox" required/><span>I agree to the <a href="/policies/terms" target="_blank" rel="noreferrer">Terms of Use</a> and acknowledge the <a href="/policies/privacy" target="_blank" rel="noreferrer">Privacy Notice</a>.</span></label>}
          {!register && !recover && <Link className={styles.forgot} href="/forgot-password">Forgot your password?</Link>}
          <button className={styles.submit} type="submit" disabled={action.busy}>{action.busy ? 'Please wait...' : register ? 'Create account' : recover ? 'Reset password' : 'Sign in'}<AccountIcon name="arrow" size={18}/></button>
        </form>
        <p className={styles.switch}>{register ? 'Already part of the community?' : recover ? 'Remember your password?' : 'New to Bambu Lab?'} <Link href={(register || recover ? '/login' : '/register') + continuation}>{register || recover ? 'Sign in' : 'Create an account'}</Link></p>
        <p className={styles.secure}><AccountIcon name="lock" size={15}/>Your account, protected with secure sessions.</p>
      </div>
    </section>
  </div>;
}
