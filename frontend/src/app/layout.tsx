import type { Metadata } from 'next';
import '@/styles/globals.css';
import { AuthProvider } from '@/features/auth/hooks/use-auth';
export const metadata: Metadata = {
  title: 'Bambu Lab | Make it happen',
  description:
    'Discover Bambu Lab 3D printers, filaments, and tools for your next creation.',
};
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <a className="skip-link" href="#main-content">
          Skip to content
        </a>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
