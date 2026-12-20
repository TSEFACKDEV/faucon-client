'use client';

import { motion, useReducedMotion } from 'framer-motion';
import {
  IoArrowForwardOutline,
  IoCubeOutline,
  IoRadioOutline,
  IoShieldCheckmarkOutline,
} from 'react-icons/io5';
import { easeOut } from './Reveal';
import { useLanguage } from '@/i18n/LanguageProvider';
import ContainerHeroScene from './three/ContainerHeroScene';

export default function Hero() {
  const { t, tr } = useLanguage();
  const reduce = useReducedMotion();
  const assurances = [
    t('hero.assurance1'),
    t('hero.assurance2'),
    t('hero.assurance3'),
    t('hero.assurance4'),
  ];

  return (
    <section className="relative isolate flex min-h-[100svh] items-center overflow-hidden bg-[#04101f]">
      {/* Scène 3D : port de nuit, porte-conteneurs, conteneur suivi */}
      <div className="absolute inset-0">
        <ContainerHeroScene />
      </div>

      {/* Voiles de lisibilité localisés */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#04101f]/95 via-[#04101f]/70 to-[#04101f]/15 md:via-[#04101f]/45 md:to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#04101f] to-transparent" />

      <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-col justify-center px-5 pb-20 pt-32 md:px-8 md:pb-24 md:pt-36">
        <motion.p
          initial={reduce ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: easeOut }}
          className="flex items-center gap-3 font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-accent-200"
        >
          <span className="h-px w-8 bg-accent-300/80" aria-hidden="true" />
          {t('hero.badge')}
        </motion.p>

        <motion.h1
          initial={reduce ? false : { opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.06, ease: easeOut }}
          className="mt-7 max-w-4xl font-display text-[2.75rem] font-extrabold leading-[0.98] tracking-[-0.035em] text-white sm:text-6xl xl:text-[4.75rem]"
        >
          {t('hero.title1')}
          <span className="block text-accent-200">{t('hero.title2')}</span>
          <span className="block">{t('hero.title3')}</span>
        </motion.h1>

        <motion.p
          initial={reduce ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.14, ease: easeOut }}
          className="mt-7 max-w-xl text-base leading-relaxed text-white/70 md:text-lg"
        >
          {t('hero.body')}
        </motion.p>

        <motion.div
          initial={reduce ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.22, ease: easeOut }}
          className="mt-9 flex flex-col gap-3 sm:flex-row"
        >
          <a
            href="#contact"
            id="demo"
            className="group inline-flex items-center justify-center gap-2 rounded-[2px] bg-gold-400 px-6 py-4 text-sm font-semibold text-primary-900 transition-colors hover:bg-gold-300"
          >
            {t('hero.demo')}
            <IoArrowForwardOutline className="transition-transform group-hover:translate-x-0.5" />
          </a>
          <a
            href="#dynamique"
            className="inline-flex items-center justify-center gap-2 rounded-[2px] border border-white/30 px-6 py-4 text-sm font-medium text-white transition-colors hover:border-white hover:bg-white/5"
          >
            {t('hero.discover')}
          </a>
        </motion.div>

        <motion.ul
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.34 }}
          className="mt-12 grid max-w-2xl grid-cols-2 border-t border-white/15 sm:grid-cols-4"
        >
          {assurances.map((item) => (
            <li
              key={item}
              className="border-b border-white/10 py-3 pr-4 font-mono text-[10px] uppercase tracking-[0.12em] text-white/55 sm:border-b-0"
            >
              {item}
            </li>
          ))}
        </motion.ul>

        {/* Bandeau de lecture de la scène 3D */}
        <motion.div
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.7, delay: 0.48 }}
          className="mt-8 hidden items-center gap-6 font-mono text-[10px] uppercase tracking-[0.14em] text-white/45 md:flex"
        >
          <span className="inline-flex items-center gap-2">
            <IoCubeOutline className="text-accent-200" /> {tr('Conteneur suivi · balise active', 'Tracked container · active beacon')}
          </span>
          <span className="inline-flex items-center gap-2">
            <IoRadioOutline className="text-accent-200" /> {tr('Position temps réel', 'Real-time position')}
          </span>
          <span className="inline-flex items-center gap-2">
            <IoShieldCheckmarkOutline className="text-accent-200" /> {tr('Reprise hors réseau', 'Offline recovery')}
          </span>
          <span className="ml-auto text-white/30">
            {tr('Scène 3D · démonstration', '3D scene · demo')}
          </span>
        </motion.div>
      </div>
    </section>
  );
}
