import Link from 'next/link';
import { notFound } from 'next/navigation';
import { localPages, productInformation } from '@/config/local-pages';
import { printingInspirations } from '@/features/homepage/config/printing-inspirations';
import { InquiryForm } from '@/features/storefront/inquiry-form';
import { apiOrigin } from '@/lib/api/server-origin';
import styles from '@/features/storefront/local-pages.module.css';
export const dynamic = 'force-dynamic';
export default async function Page({ params }: { params: Promise<{ slug: string[] }> }) {
  const path = (await params).slug.join('/');
  if (path === 'compare') return <main id="main-content" className={styles.page}><p className={styles.eyebrow}>FIND YOUR NEXT PRINTER</p><h1>Compare models</h1><p className={styles.lead}>Explore the range. Current prices and ordering availability are shown on each product page.</p><div className={styles.scroll}><table className={styles.table}><thead><tr><th scope="col">Model</th><th scope="col">Designed for</th><th scope="col">Details</th></tr></thead><tbody>{Object.entries(productInformation).filter(([slug]) => slug !== 'p1s').map(([slug, product]) => <tr key={slug}><th scope="row">{product.name}</th><td>{product.description}</td><td><Link href={'/products/' + slug}>View product</Link></td></tr>)}</tbody></table></div></main>;
  if (path === 'explore') return <main id="main-content" className={styles.page}><p className={styles.eyebrow}>WHAT COULD WE DO?</p><h1>Make room for ideas.</h1><p className={styles.lead}>Find inspiration for your next project.</p><div className={styles.grid}>{printingInspirations.map(item => <Link className={styles.card} key={item.id} href={item.href}><img src={item.image.src} alt={item.image.alt}/><h2>{item.title}</h2><p>{item.description}</p></Link>)}</div></main>;
  const inspiration = printingInspirations.find(item => item.href === '/' + path);
  if (inspiration) return <main id="main-content" className={styles.page}><div className={styles.hero}><div><p className={styles.eyebrow}>PRINTING INSPIRATION</p><h1>{inspiration.title}</h1><p className={styles.lead}>{inspiration.description}</p></div><img src={inspiration.image.src} alt={inspiration.image.alt}/></div><div className={styles.body}><p>Start with a small prototype. Choose a compatible material, check dimensions in your slicer, and test your print before committing to the finished design.</p><p>Share your project requirements with our team if you need help choosing a printer or material.</p></div><div className={styles.actions}><Link className={styles.button} href="/products">Explore printers</Link><Link className={styles.button} href="/filament-guide">Choose a material</Link><Link className={styles.button} href="/support">Project help</Link></div></main>;
  if (path === 'status') {
    let ready = false;
    try { const result = await fetch(apiOrigin + '/health/ready', { cache: 'no-store', signal: AbortSignal.timeout(5000) }); ready = result.ok; } catch {}
    return <main id="main-content" className={styles.page}><h1>Store status</h1><section className={styles.panel}><h2>{ready ? 'Store services are available' : 'Store services are temporarily unavailable'}</h2><p>{ready ? 'The API is responding and its database connection is ready.' : 'We could not confirm a healthy API and database connection. Please try again shortly.'}</p><div className={styles.actions}><Link className={styles.button} href="/status">Refresh status</Link><Link className={styles.button} href="/">Return home</Link></div></section></main>;
  }
  const page = localPages[path];
  if (!page) notFound();
  return <main id="main-content" className={styles.page}><div className={page.image ? styles.hero : undefined}><div><p className={styles.eyebrow}>BAMBU LAB</p><h1>{page.title}</h1><p className={styles.lead}>{page.description}</p></div>{page.image && <img src={page.image} alt=""/>}</div><div className={styles.body}>{page.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}</div>{page.links && <nav className={styles.actions} aria-label={page.title + ' resources'}>{page.links.map(link => <Link className={styles.button} key={link.href} href={link.href}>{link.label}</Link>)}</nav>}{page.inquiry && <InquiryForm topic={path}/>}</main>;
}
