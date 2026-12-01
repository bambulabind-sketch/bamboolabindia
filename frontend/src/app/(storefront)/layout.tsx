import { SiteHeader } from '@/components/layout/site-header';
import { SiteFooter } from '@/components/layout/site-footer';
import { SupportWidget } from '@/features/homepage/components/support-widget';
import { getHomepage } from '@/features/homepage/services/homepage.server';
export default async function StorefrontLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const content = await getHomepage();
  return (
    <>
      <SiteHeader items={content.navigation} />
      {children}
      <SiteFooter />
      <SupportWidget />
    </>
  );
}
