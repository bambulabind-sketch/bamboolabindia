'use client';
import { useRef, useState, type FormEvent } from 'react';
import { api } from '@/lib/api/account-client';
import { useAuth } from '@/features/auth/hooks/use-auth';
import { useResource, useMutation } from '../hooks/use-resource';
import type { AccountUser } from '../types/account.types';
import { Heading, Loading, LoadError, Feedback } from './account-ui';
import styles from './account.module.css';
async function prepareImage(file: File) {
  if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>5*1024*1024)throw new Error('Choose a PNG, JPEG or WebP image smaller than 5 MB.');
  const url=URL.createObjectURL(file);
  try{return await new Promise<string>((resolve,reject)=>{const image=new Image();image.onload=()=>{const canvas=document.createElement('canvas');canvas.width=256;canvas.height=256;const ctx=canvas.getContext('2d');if(!ctx){reject(new Error('Image processing is unavailable in this browser.'));return;}const size=Math.min(image.width,image.height);ctx.drawImage(image,(image.width-size)/2,(image.height-size)/2,size,size,0,0,256,256);resolve(canvas.toDataURL('image/webp',.85));};image.onerror=()=>reject(new Error('This image could not be read.'));image.src=url;});}finally{URL.revokeObjectURL(url);}
}
function ProfileForm({ user, saved }: {user:AccountUser;saved:()=>Promise<unknown>}) {
  const [email,setEmail]=useState(user.email),action=useMutation();
  const submit=(event:FormEvent<HTMLFormElement>)=>{event.preventDefault();const form=new FormData(event.currentTarget);void action.run(async()=>{await api('/account/profile',{method:'PATCH',body:{name:form.get('name'),email,phone:form.get('phone'),...(email!==user.email?{currentPassword:form.get('currentPassword')}:{})}});await saved();},'Your profile has been updated.');};
  return <section className={styles.card}><h2>Personal information</h2><p className={styles.muted}>Keep your details up to date so everything runs smoothly.</p><form className={styles.form} style={{marginTop:25}} onSubmit={submit}><Feedback error={action.error} success={action.success}/><div className={styles.formGrid}><label>Full name<input name="name" autoComplete="name" defaultValue={user.name} required minLength={2} maxLength={80}/></label><label>Phone number<input name="phone" autoComplete="tel" type="tel" defaultValue={user.phone} maxLength={25}/></label></div><label>Email address<input name="email" type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} required maxLength={254}/><small>This is the address you use to sign in.</small></label>{email!==user.email&&<label>Current password<input name="currentPassword" type="password" autoComplete="current-password" required maxLength={128}/><small>For your security, changing your email requires your password.</small></label>}<div className={styles.formFooter}><button className={styles.primary} disabled={action.busy}>{action.busy?'Saving...':'Save changes'}</button></div></form></section>;
}
export function ProfileView() {
  const resource=useResource<AccountUser>('/account/profile'),auth=useAuth(),action=useMutation(),input=useRef<HTMLInputElement>(null);
  const saved=async()=>{await resource.reload();await auth.refresh();};
  if(resource.loading)return <Loading/>;if(resource.error||!resource.data)return <LoadError error={resource.error} retry={()=>void resource.reload()}/>;
  const user=resource.data;
  const changePhoto=(file?:File)=>{if(!file)return;void action.run(async()=>{const image=await prepareImage(file);await api('/account/avatar',{method:'PUT',body:{image}});if(input.current)input.current.value='';await saved();},'Profile picture updated.');};
  return <><Heading title="My profile" description="A few details to make your account feel more like you."/><section className={styles.card}><Feedback error={action.error} success={action.success}/><div className={styles.profilePhoto} style={{border:0,padding:0,margin:0}}>{user.avatarUrl?<img className={styles.largeAvatar} src={user.avatarUrl} alt="Your current profile picture"/>:<span className={styles.largeAvatar}>{user.name[0]?.toUpperCase()}</span>}<div><h2>Profile picture</h2><p className={styles.muted}>PNG, JPEG or WebP. Maximum 5 MB.</p><div className={styles.rowActions}><label className={styles.secondary+' '+styles.upload}>{action.busy?'Uploading...':'Upload picture'}<input ref={input} type="file" accept="image/jpeg,image/png,image/webp" aria-label="Upload profile picture" disabled={action.busy} onChange={event=>changePhoto(event.target.files?.[0])}/></label>{user.avatarUrl&&<button className={styles.textButton} disabled={action.busy} onClick={()=>void action.run(async()=>{await api('/account/avatar',{method:'PUT',body:{image:null}});await saved();},'Profile picture removed.')}>Remove</button>}</div></div></div></section><ProfileForm key={user.email} user={user} saved={saved}/></>;
}
