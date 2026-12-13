import type { Metadata, Viewport } from 'next';
import { Inter, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { AuthProvider } from '@/context/AuthContext';
import { AppShell } from '@/components/AppShell';
import { Analytics } from '@vercel/analytics/next';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-jakarta',
  weight: ['600', '700', '800'],
  display: 'swap',
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

export const metadata: Metadata = {
  title: 'VaryTrail - Turn every change into approved income',
  description:
    'AI-powered scope-change and revenue-protection platform for small Indian construction and renovation contractors. Turn verbal or WhatsApp extra work into priced, client-approved, evidence-backed claims.',
  openGraph: {
    title: 'VaryTrail - Turn every change into approved income',
    description:
      'Verbal ya WhatsApp pe aaye extra kaam ko priced, client-approved aur evidence-backed claim banao.',
    type: 'website',
    locale: 'en_IN',
    siteName: 'VaryTrail',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${jakarta.variable}`}>
      <body className="bg-slate-50 text-slate-900 font-sans antialiased min-h-screen flex flex-col selection:bg-brand-500 selection:text-white">
        <AuthProvider>
          <AppShell>{children}</AppShell>
        </AuthProvider>
        <Analytics />
      </body>
    </html>
  );
}
