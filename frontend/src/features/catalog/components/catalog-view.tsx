'use client';
import Link from 'next/link';
import { useResource } from '@/features/account/hooks/use-resource';
import type { Product } from '@/features/account/types/account.types';
import { money } from '@/features/account/types/account.types';
import { Heading,Loading,LoadError,EmptyState } from '@/features/account/components/account-ui';
import { ProductCard,ProductActions } from './product-card';
import styles from '@/features/account/components/account.module.css';
import pageStyles from '@/features/storefront/local-pages.module.css';
import { categoryNames } from '@/config/local-pages';
export function CatalogView({ category, query = '' }: { category?: string; query?: string }){
  const resource=useResource<Product[]>('/catalog/products');
  const products = resource.data?.filter(product => (!category || (product.category || '3d-printer') === category) && (!query || (product.name + ' ' + product.description).toLowerCase().includes(query.toLowerCase())));
  return <main id="main-content" className={styles.catalogShell}><Heading eyebrow="TOOLS FOR MAKERS" title={category ? categoryNames[category] || 'Products' : query ? 'Search results' : 'Make your next idea real.'} description={query ? 'Results for “' + query + '”' : 'Explore the products available from our store.'} action={<Link className={styles.secondary} href="/account/cart">My cart </Link>}/><form action="/search" className={pageStyles.search} role="search"><input type="search" name="q" aria-label="Search products" defaultValue={query} maxLength={100} placeholder="Search products"/><button className={pageStyles.button} type="submit">Search</button></form><nav className={pageStyles.categories} aria-label="Product categories"><Link href="/products">All products</Link>{Object.entries(categoryNames).map(([slug,name])=><Link key={slug} href={'/categories/'+slug} aria-current={slug===category?'page':undefined}>{name}</Link>)}</nav>{resource.loading?<Loading/>:resource.error?<LoadError error={resource.error} retry={()=>void resource.reload()}/>:products?.length?<div className={styles.productGrid}>{products.map(product=><ProductCard key={product.id} product={product}/>)}</div>:<EmptyState icon="orders" title={query?'No matching products':'More possibilities are on the way'} description={query?'Try a different search or browse all available products.':'There are no products available in this category yet.'} href="/products" label="Browse all products"/>}</main>;
}
export function ProductDetailView({product}:{product:Product}){
  return <main id="main-content" className={styles.catalogShell}><div className={styles.breadcrumb}><Link href="/products">Products</Link> / {product.name}</div><div className={styles.productDetail}><div className={styles.productImage}><img src={product.image} alt={product.name}/></div><section className={styles.card}><p className={styles.eyebrow}>BAMBU LAB</p><h1>{product.name}</h1><p>{product.description}</p><p className={styles.price}>{money(product.price)}</p><p className={styles.muted}>{product.stock===null?'Availability is confirmed after you place your order.':product.stock>0?product.stock+' units available.':'Currently unavailable.'}</p><ProductActions product={product}/><p className={styles.muted} style={{marginTop:28,borderTop:'1px solid #e1e9e3',paddingTop:20}}>Cash on delivery ? No online payment collected<br/>Your order is confirmed before dispatch.</p></section></div></main>;
}
