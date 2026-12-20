import type { Metadata } from 'next';
import LandingExperience from '@/components/landing/LandingExperience';

export const metadata: Metadata = {
  title: {
    absolute: 'Faucon — Suivi de conteneurs en temps réel',
  },
  description:
    'Suivez vos conteneurs du port au dépôt : position temps réel, alerte d’arrachement du traceur, historique et reprise hors réseau. La plateforme de télématique pensée pour le Cameroun et l’Afrique centrale.',
  robots: { index: true, follow: true },
  alternates: { canonical: '/' },
};

export default function HomePage() {
  return <LandingExperience />;
}
