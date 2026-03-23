import type { Metadata } from 'next';
import './globals.css';
import Providers from '@/components/providers';
import Header from '@/components/layout/header';
import Footer from '@/components/layout/footer';

export const metadata: Metadata = {
  title: 'Accommodation - Enterprise Hospitality Platform',
  description:
    'A comprehensive SaaS platform for managing properties and bookings in the hospitality industry',
  keywords: ['accommodation', 'hospitality', 'booking', 'property management'],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Providers>
          <Header />
          <main className="min-h-screen bg-gray-50">{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
