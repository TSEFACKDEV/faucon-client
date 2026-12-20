'use client';
import { ReactNode, useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { AnimatePresence } from 'framer-motion';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { IoMenuOutline, IoCloudOfflineOutline } from 'react-icons/io5';
import Sidebar from './Sidebar';
import { authService } from '@/services/auth.service';
import { useAuthStore } from '@/store/auth.store';
import { useRealtimeStore } from '@/store/realtime.store';
import { reconnectRealtime } from '@/lib/realtime';
import { onAuthChangeFromOtherTab } from '@/lib/authBroadcast';
import Logo from '@/components/ui/Logo';
import { useLanguage } from '@/i18n/LanguageProvider';

interface Props {
  children: ReactNode;
}

export default function DashboardLayout({ children }: Props) {
  const { t, tr } = useLanguage();
  const router = useRouter();
  const pathname = usePathname();
  const { setUser, clearUser } = useAuthStore();
  const connexionRealtime = useRealtimeStore((s) => s.connexion);
  const [ready, setReady] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const init = async () => {
      if (!authService.isAuthenticated()) {
        router.push('/login');
        return;
      }
      try {
        const user = await authService.me();
        if (!(await authService.ensureAdmin(user))) {
          clearUser();
          router.push('/login');
          return;
        }
        setUser(user);
        setReady(true);
      } catch {
        // Session expirée, token invalide ou serveur injoignable : on renvoie
        // vers la page de connexion avec un message explicite (le toast est
        // ré-affiché par le conteneur de la page de connexion).
        toast.error(t('dashboard.sessionExpired'));
        router.push('/login');
      }
    };
    init();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Un login/logout dans un AUTRE onglet change les cookies (partagés par le
  // navigateur) sans que cet onglet-ci ne le sache — son store Zustand et sa
  // connexion Socket.IO restent sur l'ancienne identité. Un rechargement
  // complet est la façon la plus sûre de tout resynchroniser (état admin,
  // liste de véhicules visibles, souscriptions temps réel) plutôt que de
  // corriger chaque bout d'état en mémoire un par un.
  useEffect(() => {
    return onAuthChangeFromOtherTab(() => {
      window.location.reload();
    });
  }, []);

  // Note : le tiroir mobile se referme lui-même au clic sur un lien de
  // navigation (onClick=onClose dans Sidebar) et sur le voile du fond.

  if (!ready) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-neutral-0">
        <div className="w-9 h-9 rounded-full border-[3px] border-primary-100 border-t-primary-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-0">
      <AnimatePresence>{menuOpen && <Sidebar open onClose={() => setMenuOpen(false)} />}</AnimatePresence>
      <Sidebar />

      {/* Barre supérieure mobile : hamburger + marque */}
      <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-white/10 bg-[#061A28] px-4 py-3 lg:hidden">
        <button
          onClick={() => setMenuOpen(true)}
          className="p-1 text-white/80 transition-colors hover:text-white"
          aria-label={tr('Ouvrir le menu', 'Open menu')}
        >
          <IoMenuOutline size={24} />
        </button>
        <Logo tone="white" size={22} />
      </header>

      <main className="lg:pl-[248px]">
        {connexionRealtime === 'deconnecte' && (
          <div
            role="status"
            className="flex items-center gap-2 px-4 py-2.5 text-sm text-warning-strong bg-warning-tint border-b border-warning"
          >
            <IoCloudOfflineOutline size={18} className="shrink-0" />
            <span>
              {t('dashboard.realtimeLost')}
            </span>
          </div>
        )}
        {connexionRealtime === 'echec' && (
          <div
            role="status"
            className="flex items-center gap-2 px-4 py-2.5 text-sm text-danger-strong bg-danger-tint border-b border-danger"
          >
            <IoCloudOfflineOutline size={18} className="shrink-0" />
            <span className="flex-1">
              {t('dashboard.realtimeDown')}
            </span>
            <button
              onClick={() => reconnectRealtime()}
              className="shrink-0 font-semibold underline underline-offset-2 hover:no-underline"
            >
              {tr('Recharger', 'Reload')}
            </button>
          </div>
        )}
        <div key={pathname}>{children}</div>
      </main>
      <ToastContainer position="top-right" autoClose={4000} closeOnClick pauseOnHover theme="light" />
    </div>
  );
}
