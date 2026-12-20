'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { IoCloseOutline, IoMenuOutline, IoArrowForwardOutline } from 'react-icons/io5';
import Logo from '@/components/ui/Logo';
import LanguageToggle from '@/components/ui/LanguageToggle';
import { useLanguage } from '@/i18n/LanguageProvider';

const links = [
  { href: '#solution', key: 'nav.solution' },
  { href: '#innovation', key: 'nav.innovation' },
  { href: '#marche', key: 'nav.market' },
  { href: '/developpeurs', key: 'nav.developers' },
];

export default function SiteHeader({
  landing = false,
}: {
  landing?: boolean;
}) {
  const { t, tr } = useLanguage();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!landing) return;
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [landing]);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  const anchor = (href: string) => {
    if (!href.startsWith('#')) return href;
    return landing ? href : `/${href}`;
  };

  return (
    <header
      className={`${landing ? 'fixed' : 'sticky'} inset-x-0 top-0 z-50 border-b border-white/10 bg-[#061A28] ${
        landing && scrolled ? 'shadow-[0_1px_0_rgba(255,255,255,0.06)]' : ''
      }`}
    >
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-5 md:px-8">
        <Link href="/" aria-label={tr('Faucon — accueil', 'Faucon — home')} className="shrink-0">
          <Logo tone="white" size={28} />
        </Link>

        <nav
          className="hidden items-center gap-7 lg:flex"
          aria-label={tr('Navigation principale', 'Main navigation')}
        >
          {links.map((link) =>
            link.href.startsWith('/') ? (
              <Link
                key={link.href}
                href={link.href}
                className="text-[13px] font-medium text-white/70 transition-colors hover:text-white"
              >
                {t(link.key)}
              </Link>
            ) : (
              <a
                key={link.href}
                href={anchor(link.href)}
                className="text-[13px] font-medium text-white/70 transition-colors hover:text-white"
              >
                {t(link.key)}
              </a>
            )
          )}
        </nav>

        <div className="hidden items-center gap-4 lg:flex">
          <LanguageToggle tone="dark" />
          <Link
            href="/login"
            className="text-[13px] font-medium text-white/80 transition-colors hover:text-white"
          >
            {t('nav.client')}
          </Link>
          <a
            href={anchor('#contact')}
            className="group inline-flex items-center gap-2 rounded-[2px] bg-gold-400 px-4 py-2.5 text-[13px] font-semibold text-primary-900 transition-colors hover:bg-gold-300"
          >
            {t('nav.demo')}
            <IoArrowForwardOutline className="transition-transform group-hover:translate-x-0.5" />
          </a>
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? t('nav.close') : t('nav.open')}
          aria-expanded={open}
          className="inline-flex h-11 w-11 items-center justify-center rounded-[2px] border border-white/15 text-white transition-colors hover:bg-white/10 lg:hidden"
        >
          {open ? <IoCloseOutline size={22} /> : <IoMenuOutline size={22} />}
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
            className="border-t border-white/10 bg-[#061A28] px-5 pb-6 pt-2 lg:hidden"
          >
            <nav className="flex flex-col" aria-label={tr('Navigation mobile', 'Mobile navigation')}>
              {links.map((link) =>
                link.href.startsWith('/') ? (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className="border-b border-white/10 py-4 text-base font-medium text-white"
                  >
                    {t(link.key)}
                  </Link>
                ) : (
                  <a
                    key={link.href}
                    href={anchor(link.href)}
                    onClick={() => setOpen(false)}
                    className="border-b border-white/10 py-4 text-base font-medium text-white"
                  >
                    {t(link.key)}
                  </a>
                )
              )}
              <Link
                href="/login"
                onClick={() => setOpen(false)}
                className="border-b border-white/10 py-4 text-base font-medium text-white"
              >
                {t('nav.client')}
              </Link>
              <a
                href={anchor('#contact')}
                onClick={() => setOpen(false)}
                className="mt-4 inline-flex items-center justify-center gap-2 rounded-[2px] bg-gold-400 px-5 py-3.5 text-sm font-semibold text-primary-900"
              >
                {t('nav.demo')}
                <IoArrowForwardOutline />
              </a>
              <div className="pt-5">
                <LanguageToggle tone="dark" />
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
