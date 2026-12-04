import type { Metadata } from 'next';
import { Fraunces, Instrument_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import Script from 'next/script';
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from '../lib/site';

const display = Fraunces({
  variable: '--font-display',
  subsets: ['latin'],
  axes: ['opsz', 'SOFT'],
  style: ['normal', 'italic'],
});

const body = Instrument_Sans({
  variable: '--font-body',
  subsets: ['latin'],
});

const mono = JetBrains_Mono({
  variable: '--font-mono',
  subsets: ['latin'],
  weight: ['400', '500'],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'European AI Atlas: 100+ European AI companies, models and tools',
    template: '%s · European AI Atlas',
  },
  description: SITE_DESCRIPTION,
  alternates: {
    canonical: '/',
    types: { 'text/plain': '/llms.txt', 'application/json': '/atlas.json' },
  },
  openGraph: {
    title: 'European AI Atlas',
    description: SITE_DESCRIPTION,
    url: '/',
    siteName: SITE_NAME,
    images: [
      {
        url: '/OG.jpg',
        width: 1200,
        height: 630,
        alt: 'European AI Atlas',
      },
    ],
    locale: 'en_GB',
    type: 'website',
  },
  twitter: { card: 'summary_large_image' },
  icons: { icon: [{ url: '/atlas-mark.svg' }] },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // Font variables live on <html> so the :root brand tokens can use them.
    <html
      lang="en"
      className={`${display.variable} ${body.variable} ${mono.variable}`}
    >
      <head />
      <body className="antialiased">
        {children}
        <Script
          data-goatcounter="https://aiatlas.goatcounter.com/count"
          async
          src="//gc.zgo.at/count.js"
        />
      </body>
    </html>
  );
}
