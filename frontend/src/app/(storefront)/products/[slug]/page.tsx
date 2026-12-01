import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ProductDetailView } from '@/features/catalog/components/catalog-view';
import type { Product } from '@/features/account/types/account.types';
export const dynamic='force-dynamic';
import { productInformation } from '@/config/local-pages';
import { apiOrigin } from '@/lib/api/server-origin';
import styles from '@/features/storefront/local-pages.module.css';
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const response = await fetch(apiOrigin + '/api/v1/catalog/products/' + encodeURIComponent(slug), { cache: 'no-store', signal: AbortSignal.timeout(10000) });
  if (response.ok) { const { data } = await response.json() as { data: Product }; return <ProductDetailView product={data}/>; }
  if (response.status !== 404) throw new Error('Product temporarily unavailable.');
  const information = productInformation[slug];
  if (!information) notFound();
  return <main id="main-content" className={styles.page}><div className={styles.hero}><div><p className={styles.eyebrow}>BAMBU LAB</p><h1>{information.name}</h1><p className={styles.lead}>{information.description}</p><p>This model is not currently offered in our store. Contact us about availability or explore the products available to order.</p><div className={styles.actions}><Link href="/support" className={styles.button}>Ask about availability</Link><Link href="/products" className={styles.button}>Browse available products</Link></div></div><img src={'/images/navigation/' + information.image} alt={information.name}/></div></main>;
}
