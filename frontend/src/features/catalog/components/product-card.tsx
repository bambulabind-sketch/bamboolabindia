'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/features/auth/hooks/use-auth';
import { api } from '@/lib/api/account-client';
import { useMutation } from '@/features/account/hooks/use-resource';
import type { Product } from '@/features/account/types/account.types';
import { money } from '@/features/account/types/account.types';
import { Feedback } from '@/features/account/components/account-ui';
import styles from '@/features/account/components/account.module.css';
export function ProductActions({product,saved=false,onRemove}:{product:Product;saved?:boolean;onRemove?:()=>Promise<void>}){
  const auth=useAuth(),router=useRouter(),action=useMutation();
  const act=(kind:'cart'|'wishlist')=>void action.run(async()=>{
    if(!auth.user){router.push('/login?next='+encodeURIComponent('/products/'+product.slug));return;}
    await api('/account/'+kind,{method:'POST',body:kind==='cart'?{productId:product.id,quantity:1}:{productId:product.id}});
  },kind==='cart'?'Added to your cart.':'Saved to your wishlist.');
  return <><Feedback error={action.error} success={action.success}/><div className={styles.rowActions}><button className={styles.primary} disabled={action.busy||!product.available} onClick={()=>act('cart')}>{action.busy?'Please wait...':product.available?'Add to cart':'Unavailable'}</button>{saved&&onRemove?<button className={styles.secondary} disabled={action.busy} onClick={()=>void action.run(onRemove,'Removed from wishlist.')}>Remove</button>:<button className={styles.secondary} disabled={action.busy} onClick={()=>act('wishlist')}>Save to wishlist</button>}</div>{action.success?.includes('cart')&&<Link className={styles.textButton} href="/account/cart">View cart </Link>}</>;
}
export function ProductCard({product,saved=false,onRemove}:{product:Product;saved?:boolean;onRemove?:()=>Promise<void>}){
  return <article className={styles.productCard}><Link className={styles.productImage} href={'/products/'+product.slug}><img src={product.image} alt={product.name}/></Link><div className={styles.productInfo}><Link href={'/products/'+product.slug}><h2>{product.name}</h2></Link><p>{product.stock===null?'Availability on request':product.stock>0?'Available to order':'Currently unavailable'}</p><p className={styles.price}>{money(product.price)}</p><ProductActions product={product} saved={saved} {...onRemove?{onRemove}:{}}/></div></article>;
}
