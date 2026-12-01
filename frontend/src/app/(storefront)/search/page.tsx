import { CatalogView } from '@/features/catalog/components/catalog-view';
export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) { const { q } = await searchParams; return <CatalogView query={typeof q === 'string' ? q.trim().slice(0,100) : ''}/>; }
