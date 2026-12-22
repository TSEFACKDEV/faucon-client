import type { Metadata } from 'next';
import LandingExperience from '@/components/landing/LandingExperience';

export const metadata: Metadata = {
  title: {
    absolute: 'Faucon — Suivi de conteneurs en temps réel',
  },
  description:
    'Suivez vos conteneurs du port au dépôt : position temps réel, alerte d’arrachement du traceur, historique et reprise hors réseau. La plateforme de télématique pensée pour le Cameroun et l’Afrique centrale.',
  openGraph: {
    title: 'Faucon — Suivi de conteneurs en temps réel',
    description:
      'Du port de Douala au dépôt : position en direct, alerte d’arrachement, historique des trajets et reprise hors réseau.',
    url: '/',
    siteName: 'Faucon',
    locale: 'fr_CM',
    type: 'website',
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
  robots: { index: true, follow: true },
  alternates: { canonical: '/' },
};

export default function HomePage() {
  return <LandingExperience />;
}
