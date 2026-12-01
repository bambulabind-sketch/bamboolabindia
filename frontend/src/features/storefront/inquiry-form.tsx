'use client';
import { useState, type FormEvent } from 'react';
import { api } from '@/lib/api/account-client';
import { useMutation } from '@/features/account/hooks/use-resource';
import { Feedback } from '@/features/account/components/account-ui';
import styles from './local-pages.module.css';
export function InquiryForm({ topic }: { topic: string }) {
  const action = useMutation();
  const [reference, setReference] = useState('');
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    await action.run(async () => {
      const result = await api<{ reference: string }>('/storefront/inquiries', { method: 'POST', body: { name: form.get('name'), email: form.get('email'), message: form.get('message'), topic } });
      setReference(result.reference);
    });
  }
  if (reference) return <section className={styles.panel} role="status"><h2>Request received.</h2><p>Your request has been saved. Keep reference <strong>{reference}</strong> for your records.</p><button className={styles.button} onClick={() => setReference('')}>Send another request</button></section>;
  return <section className={styles.panel}><h2>Send an inquiry</h2><Feedback error={action.error}/><form className={styles.form} onSubmit={submit}><label>Your name<input name="name" autoComplete="name" required minLength={2} maxLength={80}/></label><label>Email address<input name="email" type="email" autoComplete="email" required maxLength={254}/></label><label className={styles.wide}>How can we help?<textarea name="message" required minLength={10} maxLength={4000} rows={5}/></label><p className={styles.wide}>Please avoid passwords, recovery codes, or payment details. Read our <a href="/policies/privacy">Privacy Notice</a>.</p><button className={styles.button} disabled={action.busy}>{action.busy ? 'Sending…' : 'Submit request'}</button></form></section>;
}
