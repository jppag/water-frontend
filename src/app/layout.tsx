import type { Metadata, Viewport } from 'next';
import { Fredoka, Lexend, Quicksand } from 'next/font/google';
import './globals.css';

const fredoka = Fredoka({
  subsets: ['latin'],
  weight: ['700'],
  variable: '--font-fredoka',
  display: 'swap',
});

const lexend = Lexend({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-lexend',
  display: 'swap',
});

const quicksand = Quicksand({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-quicksand',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Daily Water',
  description: 'Track your daily hydration with Daily Water — a bioluminescent hydration tracker.',
  manifest: '/manifest.json',
};

export const viewport: Viewport = {
  themeColor: '#090c15',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${fredoka.variable} ${lexend.variable} ${quicksand.variable}`}>
      <body style={{ background: '#090c15' }}>
        {children}
      </body>
    </html>
  );
}
