import type { Metadata } from 'next';
import { Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import Providers from '@/components/providers';
import Header from '@/components/layout/header';
import Footer from '@/components/layout/footer';

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-plus-jakarta',
});

export const metadata: Metadata = {
  title: 'Accommodation - Enterprise Hospitality Platform',
  description:
    'A comprehensive SaaS platform for managing properties and bookings in the hospitality industry',
  keywords: ['accommodation', 'hospitality', 'booking', 'property management'],
  themeColor: '#0f172a',
  colorScheme: 'dark light',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" dir="ltr" data-theme="dark" className={plusJakartaSans.variable}>
      <head>
        <meta name="theme-color" content="#0f172a" media="(prefers-color-scheme: dark)" />
        <meta name="theme-color" content="#eff6ff" media="(prefers-color-scheme: light)" />
      </head>
      <body className="font-sans">
        <Providers>
          <Header />
          <main className="min-h-screen bg-slate-950 text-slate-50">{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
