'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';
import { useAuth } from '@/features/auth/hooks/use-auth';
import type { AccountUser } from '../types/account.types';
import { AccountIcon } from './account-icon';
import { Feedback } from './account-ui';
import { useMutation } from '../hooks/use-resource';
import styles from './account.module.css';
const sections=[['','Overview','dashboard'],['/profile','My profile','profile'],['/addresses','My addresses','addresses'],['/orders','My orders','orders'],['/wishlist','My wishlist','wishlist'],['/cart','My cart','cart'],['/reviews','My reviews','reviews'],['/settings','Account settings','settings'],['/notifications','Notifications','notifications']] as const;
export function AccountShell({ initialUser, copyrightYear, children }: { initialUser: AccountUser; copyrightYear: number; children: ReactNode }) {
  const auth=useAuth(), pathname=usePathname(), router=useRouter(), action=useMutation();
  const [mobileOpen,setMobileOpen]=useState(false);
  const user=auth.user || initialUser;
  useEffect(()=>{if(!auth.loading&&!auth.user)router.replace('/login?next='+encodeURIComponent(pathname));},[auth.loading,auth.user,pathname,router]);
  const logout=()=>action.run(async()=>{await auth.logout();router.replace('/login');router.refresh();});
  return <div className={styles.app}>
    <header className={styles.topbar}><div><Link href="/" aria-label="Bambu Lab home"><img src="/images/navigation/brand.svg" alt="Bambu Lab" width="102" height="37"/></Link><span className={styles.topLabel}>MY ACCOUNT</span><Link className={styles.returnStore} href="/products">Explore the store <AccountIcon name="arrow" size={16}/></Link></div></header>
    <div className={styles.workspace}>
      <aside className={styles.sidebar}>
        <div className={styles.identity}>{user.avatarUrl?<img className={styles.avatar} src={user.avatarUrl} alt="Your profile"/>:<span className={styles.avatar}>{user.name.slice(0,1).toUpperCase()}</span>}<div><strong>{user.name}</strong><small>{user.email}</small></div></div>
        <button className={styles.mobileMenu} type="button" aria-expanded={mobileOpen} aria-controls="account-navigation" onClick={()=>setMobileOpen(!mobileOpen)}>Account navigation <span>{mobileOpen?'-':'+'}</span></button>
        <nav id="account-navigation" className={styles.sideNav+(mobileOpen?' '+styles.sideNavOpen:'')} aria-label="Account navigation">
          {sections.map(([path,label,icon])=>{const href='/account'+path;const selected=path?pathname.startsWith(href):pathname==='/account';return <Link className={selected?styles.activeNav:''} aria-current={selected?'page':undefined} href={href} key={path} onClick={()=>setMobileOpen(false)}><AccountIcon name={icon}/>{label}</Link>;})}
          <button type="button" onClick={logout} disabled={action.busy}><AccountIcon name="logout"/>{action.busy?'Signing out...':'Logout'}</button>
        </nav>
        <div className={styles.sidebarFoot}><AccountIcon name="lock" size={15}/>Your space. Secure by design.</div>
      </aside>
      <main key={user.id} id="main-content" className={styles.main}><Feedback error={action.error}/>{children}</main>
    </div>
    <footer className={styles.accountFooter}><span>&copy; {copyrightYear} Bambu Lab</span><Link href="/">Back to homepage</Link><a href="/support">Need a hand?</a></footer>
  </div>;
}
