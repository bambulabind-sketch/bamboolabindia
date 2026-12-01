'use client';
import { api } from '@/lib/api/account-client';
import { ProductCard } from '@/features/catalog/components/product-card';
import { useResource } from '../hooks/use-resource';
import type { Product } from '../types/account.types';
import { Heading,Loading,LoadError,EmptyState } from './account-ui';
import styles from './account.module.css';
export function WishlistView(){
  const resource=useResource<Product[]>('/account/wishlist');
  if(resource.loading)return <Loading/>;if(resource.error||!resource.data)return <LoadError error={resource.error} retry={()=>void resource.reload()}/>;
  return <><Heading title="My wishlist" description="Good ideas deserve a place to wait. Keep your favourites close."/>{resource.data.length?<div className={styles.productGrid}>{resource.data.map(product=><ProductCard key={product.id} product={product} saved onRemove={async()=>{await api('/account/wishlist/'+product.id,{method:'DELETE'});await resource.reload();}}/>)}</div>:<EmptyState icon="wishlist" title="A little inspiration goes a long way" description="Save products you love while exploring the store. They will be waiting for you here." href="/products" label="Find your favourites"/>}</>;
}
