import { notFound } from 'next/navigation';
import { CatalogView } from '@/features/catalog/components/catalog-view';
import { categoryNames } from '@/config/local-pages';
export default async function Page({ params }: { params: Promise<{ slug: string }> }) { const { slug } = await params; if (!categoryNames[slug]) notFound(); return <CatalogView category={slug}/>; }
