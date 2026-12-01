'use client';
import { useState, type FormEvent } from 'react';
import { requestNewsletterSubscription } from '../services/newsletter.api';
import styles from '@/components/layout/site-footer.module.css';

export function NewsletterSignup() {
  const [email, setEmail] = useState('');
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [failed, setFailed] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setMessage('');
    setFailed(false);
    if (!consent) {
      setFailed(true);
      setMessage('Please agree to receive marketing emails.');
      return;
    }
    setBusy(true);
    try {
      const result = await requestNewsletterSubscription(email.trim(), consent);
      setMessage(result);
      setEmail('');
      setConsent(false);
    } catch (error) {
      setFailed(true);
      setMessage(
        error instanceof Error && error.name !== 'TimeoutError'
          ? error.message
          : 'The request timed out. Please try again.',
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <form
      onSubmit={submit}
      className={styles.signup}
      aria-label="Newsletter signup"
      aria-busy={busy}
    >
      <div className={styles.signupRow}>
        <label className="sr-only" htmlFor="newsletter-email">
          Email address
        </label>
        <input
          id="newsletter-email"
          type="email"
          name="email"
          autoComplete="email"
          placeholder="Enter Your Email"
          maxLength={254}
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          disabled={busy}
          aria-describedby="newsletter-status"
        />
        <button type="submit" disabled={busy}>
          {busy ? 'Signing up…' : 'Sign Up'}
        </button>
      </div>
      <label className={styles.consent}>
        <input
          type="checkbox"
          name="consent"
          checked={consent}
          required
          onChange={(event) => setConsent(event.target.checked)}
          disabled={busy}
        />
        <span>
          I consent to receive marketing emails about Bambu Lab &amp;
          MakerWorld’s products, services and more. To understand our privacy
          practice, see{' '}
          <a
            href="/policies/privacy"
            target="_blank"
            rel="noopener noreferrer"
          >
            Privacy Notice
          </a>
          .
        </span>
      </label>
      <p
        id="newsletter-status"
        className={styles.signupStatus}
        role={failed ? 'alert' : 'status'}
      >
        {message}
      </p>
    </form>
  );
}
