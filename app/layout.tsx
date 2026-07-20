import type { Metadata } from 'next';
import { Outfit } from 'next/font/google';
import './globals.css';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

const outfit = Outfit({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700', '800', '900'],
  variable: '--font-sans',
});

export const metadata: Metadata = {
  title: {
    default: 'Tarom Private School Portal',
    template: '%s | Tarom Private School',
  },
  description: 'Official results management and online student portal for Tarom Private School, Oyo.',
  keywords: ['Tarom Private School', 'Oyo', 'School Portal', 'Check Results', 'Report Card'],
  authors: [{ name: 'Tarom Private School' }],
  icons: {
    icon: '/logo.png',
    shortcut: '/logo.png',
    apple: '/logo.png',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const primaryColor = process.env.NEXT_PUBLIC_PRIMARY_COLOR || '#006400';
  const secondaryColor = process.env.NEXT_PUBLIC_SECONDARY_COLOR || '#FFD700';

  return (
    <html lang="en" className="h-full scroll-smooth">
      <body
        className={`${outfit.variable} min-h-full flex flex-col bg-gray-50/50 text-gray-900`}
        style={{
          // @ts-ignore
          '--school-primary': primaryColor,
          '--school-secondary': secondaryColor,
        }}
      >
        <Navbar />
        <main className="flex-grow flex flex-col">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
