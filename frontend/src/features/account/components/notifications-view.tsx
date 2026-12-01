'use client';
import Link from 'next/link';
import { api } from '@/lib/api/account-client';
import { useResource,useMutation } from '../hooks/use-resource';
import type { NotificationData,PageData } from '../types/account.types';
import { dateLabel } from '../types/account.types';
import { Heading,Loading,LoadError,EmptyState,Feedback } from './account-ui';
import { AccountIcon } from './account-icon';
import styles from './account.module.css';
export function NotificationsView(){
  const resource=useResource<PageData<NotificationData>>('/account/notifications'),action=useMutation();
  const mutate=(id:string,method:'PATCH'|'DELETE')=>void action.run(async()=>{await api('/account/notifications/'+id,{method});await resource.reload();});
  if(resource.loading)return <Loading/>;if(resource.error||!resource.data)return <LoadError error={resource.error} retry={()=>void resource.reload()}/>;
  return <><Heading title="Notifications" description="Order updates, account activity and the things that matter." action={resource.data.items.some(item=>!item.read)?<button className={styles.secondary} disabled={action.busy} onClick={()=>mutate('all','PATCH')}>Mark all as read</button>:null}/><Feedback error={action.error}/>{resource.data.items.length?<><div className={styles.noticeList}>{resource.data.items.map(item=><article key={item.id} className={styles.notice+(!item.read?' '+styles.noticeUnread:'')}><span><AccountIcon name="notifications" size={18}/></span><div><h2>{item.title}</h2><p>{item.message}</p><small>{dateLabel(item.createdAt)}{!item.read?' ? Unread':''}</small><div className={styles.rowActions}><Link className={styles.textButton} href={item.href}>View update </Link>{!item.read&&<button className={styles.textButton} disabled={action.busy} onClick={()=>mutate(item.id,'PATCH')}>Mark as read</button>}<button className={styles.textButton} disabled={action.busy} onClick={()=>mutate(item.id,'DELETE')}>Dismiss</button></div></div></article>)}</div>{resource.data.nextCursor&&<div className={styles.loadMore}><button className={styles.secondary} disabled={action.busy} onClick={()=>void action.run(async()=>{const page=await api<PageData<NotificationData>>('/account/notifications?cursor='+resource.data!.nextCursor);resource.setData(current=>({items:[...current!.items,...page.items],nextCursor:page.nextCursor}));})}>{action.busy?'Loading...':'Load earlier updates'}</button></div>}</>:<EmptyState icon="notifications" title="You're all caught up" description="New order and account updates will appear here."/>}</>;
}
