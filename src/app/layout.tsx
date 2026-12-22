import type { Metadata, Viewport } from 'next';
import './globals.css';
import { LanguageProvider } from '@/i18n/LanguageProvider';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: '#061A28',
};

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? 'https://faucon.duckdns.org'
  ),
  title: {
    template: '%s | Faucon',
    default: 'Faucon — Suivi de conteneurs en temps réel',
  },
  description:
    'Du port de Douala au dépôt : position en direct, alerte d’arrachement du traceur, historique des trajets et reprise hors réseau. La télématique pensée pour le Cameroun et l’Afrique centrale.',
  applicationName: 'Faucon',
  keywords: [
    'géolocalisation véhicule',
    'traceur GPS',
    'gestion de flotte',
    'Cameroun',
    'Afrique',
    'télémétrie',
    'alertes',
  ],
  openGraph: {
    title: 'Faucon — Suivi de conteneurs en temps réel',
    description:
      'Du port de Douala au dépôt : position en direct, alerte d’arrachement, historique des trajets et reprise hors réseau.',
    type: 'website',
    locale: 'fr_CM',
    siteName: 'Faucon',
    url: '/',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        type: 'image/png',
        alt: 'Faucon — du port au dépôt, chaque conteneur reste en vue',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Faucon — Suivi de conteneurs en temps réel',
    description:
      'Du port de Douala au dépôt : position en direct, alerte d’arrachement, historique et reprise hors réseau.',
    images: [
      {
        url: '/og-image.png',
        alt: 'Faucon — du port au dépôt, chaque conteneur reste en vue',
      },
    ],
  },
  icons: {
    icon: [
      { url: '/icon.png', sizes: 'any', type: 'image/png' },
    ],
    apple: [
      { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" className="scroll-smooth">
      <body className="antialiased">
        <LanguageProvider>
          <div id="main-content">
            {children}
          </div>
        </LanguageProvider>
      </body>
    </html>
  );
}
