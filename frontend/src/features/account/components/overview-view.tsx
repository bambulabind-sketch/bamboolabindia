'use client';
import Link from 'next/link';
import { useAuth } from '@/features/auth/hooks/use-auth';
import { useResource } from '../hooks/use-resource';
import type { OrderData } from '../types/account.types';
import { money, dateLabel } from '../types/account.types';
import { Heading, Loading, LoadError, Status } from './account-ui';
import { AccountIcon } from './account-icon';
import styles from './account.module.css';
interface Summary { orders: number; wishlist: number; addresses: number; unreadNotifications: number; recentOrders: OrderData[] }
export function OverviewView() {
  const { data, loading, error, reload }=useResource<Summary>('/account/summary'), auth=useAuth();
  if(loading)return <Loading/>; if(error||!data)return <LoadError error={error} retry={()=>void reload()}/>;
  return <><Heading title={'Hello, '+(auth.user?.name.split(' ')[0]||'maker')+'.'} description="Everything you need for your next great creation, all in one place."/>
    {auth.recoveryCode&&<section className={styles.recovery}><h2>Keep your recovery code safe</h2><p>This code lets you reset your password if you lose access. Save it somewhere private. It is shown only once and works once.</p><code>{auth.recoveryCode}</code><button className={styles.secondary} onClick={auth.dismissRecovery}>I have saved my code</button></section>}
    <section className={styles.hero}><div><p className={styles.eyebrow}>MADE FOR WHAT'S NEXT</p><h2>Your next idea starts<br/>with a little possibility.</h2><p>Discover the tools to turn a spark of inspiration into something you can hold.</p><Link className={styles.primary} href="/products">Explore products <AccountIcon name="arrow" size={16}/></Link></div><img src="/images/navigation/p3c.webp" alt=""/></section>
    <div className={styles.stats}>{[[data.orders,'Orders','orders'],[data.wishlist,'Saved products','wishlist'],[data.addresses,'Saved addresses','addresses']].map(([count,label,icon])=><Link key={String(icon)} className={styles.stat} href={'/account/'+icon}><span><AccountIcon name={String(icon)}/></span><div><strong>{count}</strong><small>{label}</small></div></Link>)}</div>
    <section className={styles.card}><div className={styles.sectionTop}><h2>Recent orders</h2><Link className={styles.textButton} href="/account/orders">View all <AccountIcon name="arrow" size={14}/></Link></div>
      {data.recentOrders.length?data.recentOrders.map(order=><Link className={styles.quickLink} key={order.id} href={'/account/orders/'+order.id}><span><AccountIcon name="orders"/><span>{order.number}<small className={styles.muted}> ? {dateLabel(order.createdAt)}</small></span></span><span>{money(order.total)} <Status value={order.status}/></span></Link>):<p className={styles.muted}>Your first order is the beginning of something great. When you place an order, its progress will appear here.</p>}
    </section>
    <div className={styles.twoColumns}><section className={styles.card}><h2>Make yourself at home</h2>{[['My profile','profile'],['Delivery addresses','addresses'],['Account security','settings']].map(([label,path])=><Link className={styles.quickLink} key={path} href={'/account/'+path}><span><AccountIcon name={path!}/>{label}</span><AccountIcon name="arrow" size={16}/></Link>)}</section><section className={styles.card}><h2>You're in the loop</h2><p className={styles.muted}>{data.unreadNotifications?data.unreadNotifications+' unread account updates are waiting for you.':'All caught up. New order and account updates will appear in your notifications.'}</p><Link className={styles.textButton} href="/account/notifications" style={{marginTop:18}}>Open notifications <AccountIcon name="arrow" size={14}/></Link></section></div>
  </>;
}
