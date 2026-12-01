'use client';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { AccountIcon } from './account-icon';
import styles from './account.module.css';
export function Heading({ eyebrow = 'YOUR ACCOUNT', title, description, action }: { eyebrow?: string; title: string; description: string; action?: ReactNode }) {
  return <div className={styles.heading}><div><p className={styles.eyebrow}>{eyebrow}</p><h1>{title}</h1><p>{description}</p></div>{action}</div>;
}
export function EmptyState({ icon, title, description, href, label }: { icon: string; title: string; description: string; href?: string; label?: string }) {
  return <div className={styles.empty}><span className={styles.emptyIcon}><AccountIcon name={icon} size={30}/></span><h2>{title}</h2><p>{description}</p>{href && label && <Link className={styles.primary} href={href}>{label}<AccountIcon name="arrow" size={17}/></Link>}</div>;
}
export function Feedback({ error, success }: { error?: string; success?: string }) {
  return <>{error && <p className={styles.error} role="alert">{error}</p>}{success && <p className={styles.success} role="status">{success}</p>}</>;
}
export function Loading() { return <div className={styles.loading} role="status"><span className={styles.spinner}/>Loading your account...</div>; }
export function LoadError({ error, retry }: { error: string; retry: () => void }) {
  return <div className={styles.card}><Feedback error={error}/><button className={styles.secondary} onClick={retry}>Try again</button></div>;
}
export function Status({ value }: { value: string }) { return <span className={styles.badge + ' ' + (value === 'cancelled' ? styles.cancelled : '')}>{value.replaceAll('-', ' ')}</span>; }
