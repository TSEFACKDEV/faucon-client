'use client';

import { motion, useReducedMotion } from 'framer-motion';
import {
  IoArrowForwardOutline,
  IoCheckmarkCircle,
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

      {/* Scrims localisés pour la lisibilité du texte */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#030b17]/95 via-[#030b17]/75 to-[#030b17]/20 md:from-[#030b17]/92 md:via-[#030b17]/50 md:to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#030b17]/85 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#050D1C] to-transparent" />

      <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-col justify-center px-5 pb-20 pt-32 md:px-8 md:pb-28 md:pt-36">
        <div className="max-w-2xl">
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: easeOut }}
          >
            <span className="inline-flex items-center gap-2.5 rounded-full border border-accent-300/30 bg-accent-400/10 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-accent-200 backdrop-blur-md">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent-300 opacity-70" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-accent-300" />
              </span>
              {t('hero.badge')}
            </span>
          </motion.div>

          <motion.h1
            initial={reduce ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.08, ease: easeOut }}
            className="mt-6 text-[2.75rem] font-bold leading-[1.02] tracking-[-0.045em] text-white sm:text-6xl xl:text-[4.5rem]"
          >
            {t('hero.title1')}
            <span className="block text-accent-300">{t('hero.title2')}</span>
            <span className="block text-gold-300">{t('hero.title3')}</span>
          </motion.h1>

          <motion.p
            initial={reduce ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.18, ease: easeOut }}
            className="mt-6 max-w-xl text-base leading-relaxed text-primary-100/80 md:text-lg"
          >
            {t('hero.body')}
          </motion.p>

          <motion.div
            initial={reduce ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.26, ease: easeOut }}
            className="mt-9 flex flex-col gap-3 sm:flex-row"
          >
            <a
              href="#contact"
              id="demo"
              className="group inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-gold-400 to-gold-500 px-6 py-4 text-sm font-bold text-primary-900 shadow-[0_14px_40px_rgba(255,176,0,0.3)] transition-transform hover:-translate-y-0.5"
            >
              {t('hero.demo')}
              <IoArrowForwardOutline className="transition-transform group-hover:translate-x-1" />
            </a>
            <a
              href="#dynamique"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/[0.06] px-6 py-4 text-sm font-semibold text-white backdrop-blur transition-colors hover:border-accent-300/40 hover:bg-white/10"
            >
              {t('hero.discover')}
            </a>
          </motion.div>

          <motion.ul
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7, delay: 0.4 }}
            className="mt-9 flex flex-wrap gap-x-5 gap-y-2.5"
          >
            {assurances.map((item) => (
              <li key={item} className="flex items-center gap-2 text-xs font-medium text-primary-100/80">
                <IoCheckmarkCircle className="shrink-0 text-accent-300" size={15} />
                {item}
              </li>
            ))}
          </motion.ul>
        </div>

        {/* Bandeau de lecture de la scène 3D */}
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.5, ease: easeOut }}
          className="mt-12 hidden max-w-2xl flex-wrap items-center gap-2.5 sm:flex lg:mt-16"
        >
          {[
            { icon: <IoCubeOutline />, label: tr('Conteneur suivi · balise active', 'Tracked container · active beacon') },
            { icon: <IoRadioOutline />, label: tr('Position temps réel', 'Real-time position') },
            { icon: <IoShieldCheckmarkOutline />, label: tr('Reprise hors réseau', 'Offline recovery') },
          ].map((item) => (
            <span
              key={item.label}
              className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#04101f]/55 px-3.5 py-1.5 text-[11px] font-medium text-primary-100/75 backdrop-blur-md"
            >
              <span className="text-accent-300">{item.icon}</span>
              {item.label}
            </span>
          ))}
          <span className="text-[10px] uppercase tracking-[0.18em] text-primary-100/35">
            {tr('Scène 3D de démonstration', '3D demo scene')}
          </span>
        </motion.div>
      </div>
    </section>
  );
}
