'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  IoGridOutline, IoPeopleOutline, IoHardwareChipOutline,
  IoWarningOutline, IoSettingsOutline, IoAddCircleOutline, IoCloseOutline,
  IoLogOutOutline,
} from 'react-icons/io5';
import { useAuthStore } from '@/store/auth.store';
import { useLogout } from '@/hooks/useLogout';
import Logo from '@/components/ui/Logo';
import LanguageToggle from '@/components/ui/LanguageToggle';
import { useLanguage } from '@/i18n/LanguageProvider';

const NAV = [
  { href: '/dashboard',                    key: 'sidebar.dashboard',  icon: IoGridOutline },
  { href: '/dashboard/utilisateurs',        key: 'sidebar.users',      icon: IoPeopleOutline },
  { href: '/dashboard/traceurs',            key: 'sidebar.trackers',   icon: IoHardwareChipOutline },
  { href: '/dashboard/traceurs/provisionner', key: 'sidebar.provision', icon: IoAddCircleOutline },
  { href: '/dashboard/alertes',             key: 'sidebar.alerts',     icon: IoWarningOutline },
  { href: '/dashboard/parametres',          key: 'sidebar.settings',   icon: IoSettingsOutline },
];

interface Props {
  open?: boolean;
  onClose?: () => void;
}

export default function Sidebar({ open = false, onClose }: Props) {
  const { t, tr } = useLanguage();
  const pathname = usePathname();
  const { user } = useAuthStore();
  const { handleLogout } = useLogout();

  const initials = user?.userName
    ?.split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2) ?? 'FA';

  const content = (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-white/10 px-6 pb-6 pt-7">
        <Logo tone="white" size={26} />
        <button
          onClick={onClose}
          className="p-1 text-white/60 transition-colors hover:text-white lg:hidden"
          aria-label={tr('Fermer le menu', 'Close menu')}
        >
          <IoCloseOutline size={22} />
        </button>
      </div>

      <nav className="flex flex-1 flex-col gap-0.5 overflow-y-auto px-3 py-5">
        <p className="px-4 pb-2 font-mono text-[9px] uppercase tracking-[0.18em] text-white/35">
          {tr('Navigation', 'Navigation')}
        </p>
        {NAV.map(({ href, key, icon: Icon }) => {
          const isActive = href === '/dashboard'
            ? pathname === '/dashboard'
            : pathname.startsWith(href);

          return (
            <Link
              key={href}
              href={href}
              onClick={onClose}
              aria-current={isActive ? 'page' : undefined}
              className={`
                relative flex items-center gap-3 rounded-[2px] border-l-2 px-3.5 py-2.5
                text-sm transition-colors duration-150
                ${isActive
                  ? 'border-gold-400 bg-white/[0.08] font-semibold text-white'
                  : 'border-transparent font-medium text-white/60 hover:bg-white/[0.04] hover:text-white'}
              `}
            >
              <Icon size={17} aria-hidden="true" />
              {t(key)}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-white/10 px-3 pb-4 pt-3">
        <div className="flex items-center justify-between px-2 pb-3">
          <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-white/40">
            {t('sidebar.language')}
          </span>
          <LanguageToggle tone="dark" />
        </div>
        <div className="flex items-center gap-3 rounded-[2px] border border-white/10 px-3 py-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[2px] bg-gold-400">
            <span className="font-mono text-xs font-medium text-primary-900">{initials}</span>
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-white">{user?.userName ?? 'Admin'}</p>
            <p className="text-xs text-white/50">{t('sidebar.admin')}</p>
          </div>
          <button
            onClick={handleLogout}
            title={t('sidebar.logout')}
            aria-label={t('sidebar.logout')}
            className="shrink-0 rounded-[2px] p-1.5 text-white/50 transition-colors hover:bg-white/10 hover:text-white"
          >
            <IoLogOutOutline size={18} />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="fixed left-0 top-0 z-20 hidden h-screen w-[248px] shrink-0 border-r border-white/10 bg-[#061A28] lg:flex">
        {content}
      </aside>

      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={onClose}
            aria-hidden
          />
          <motion.aside
            initial={{ x: -280 }}
            animate={{ x: 0 }}
            exit={{ x: -280 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="absolute left-0 top-0 h-full w-[268px] bg-[#061A28]"
          >
            {content}
          </motion.aside>
        </div>
      )}
    </>
  );
}
