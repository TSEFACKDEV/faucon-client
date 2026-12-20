'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { IoArrowForwardOutline } from 'react-icons/io5';
import ContainerJourneyScene, { journeyTelemetry } from './three/ContainerJourneyScene';
import { SectionLabel } from './Reveal';
import { useLanguage } from '@/i18n/LanguageProvider';

type TelemetryState = ReturnType<typeof journeyTelemetry>['state'];

const CHAPTERS = [
  {
    tag: ['Départ terminal', 'Terminal departure'],
    title: ['Le conteneur quitte le port, la position suit.', 'The container leaves the port, its position follows.'],
    body: [
      'Chaque mouvement est horodaté et remonté en temps réel : position, cap et état du boîtier arrivent dans votre tour de contrôle.',
      'Every movement is timestamped and reported in real time: position, heading and device health arrive in your control tower.',
    ],
  },
  {
    tag: ['Corridor intérieur', 'Inland corridor'],
    title: ['Sur la route, le suivi ne lâche rien.', 'On the road, tracking never lets go.'],
    body: [
      'Le conteneur traverse le corridor sous surveillance continue. Les zones de sécurité signalent chaque sortie de périmètre.',
      'The container crosses the corridor under continuous watch. Safety zones flag every perimeter exit.',
    ],
  },
  {
    tag: ['Zone blanche', 'White zone'],
    title: ['Réseau coupé. Le suivi continue.', 'Network down. Tracking continues.'],
    body: [
      'Hors couverture, le traceur garde le cap : il enregistre les positions en local et les republiera dès la reconnexion.',
      'Out of coverage, the tracker keeps its course: positions are logged locally and republished as soon as the network returns.',
    ],
  },
  {
    tag: ['Retour du signal', 'Signal restored'],
    title: ['Tout l’historique remonte, sans trou.', 'The whole history comes back, with no gap.'],
    body: [
      'À la reconnexion, les positions en attente sont synchronisées. Les alertes, dont l’arrachement du traceur, sont acquittées et archivées.',
      'On reconnection, pending positions are synchronised. Alerts, including tracker removal, are acknowledged and archived.',
    ],
  },
] as const;

const STAGES = [
  ['Départ', 'Departure'],
  ['Corridor', 'Corridor'],
  ['Zone blanche', 'White zone'],
  ['Synchro', 'Sync'],
] as const;

const STATE_LABEL: Record<TelemetryState, [string, string]> = {
  live: ['Signal actif', 'Live signal'],
  moving: ['En mouvement', 'On the move'],
  offline: ['Hors réseau · journal local', 'Offline · local log'],
  syncing: ['Synchronisation…', 'Syncing…'],
  synced: ['Synchronisé', 'Synchronised'],
};

const DEVICE_LABEL: Record<TelemetryState, [string, string]> = {
  live: ['En ligne', 'Online'],
  moving: ['En ligne', 'Online'],
  offline: ['Hors réseau', 'Offline'],
  syncing: ['Rattrapage', 'Catching up'],
  synced: ['À jour', 'Up to date'],
};

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

export default function ContainerJourney() {
  const { tr } = useLanguage();
  const reduce = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const progressRef = useRef(0);
  const barRef = useRef<HTMLSpanElement>(null);
  const [active, setActive] = useState(0);
  const [hud, setHud] = useState<{ transmitted: number; pending: number; state: TelemetryState }>({
    transmitted: 0,
    pending: 0,
    state: 'live',
  });
  const lastHud = useRef(hud);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    let raf = 0;
    const update = () => {
      raf = 0;
      const rect = section.getBoundingClientRect();
      const total = section.offsetHeight - window.innerHeight;
      const p = total > 0 ? clamp01(-rect.top / total) : 0;
      progressRef.current = p;
      if (barRef.current) barRef.current.style.transform = `scaleX(${Math.max(p, 0.01)})`;
      setActive(Math.min(CHAPTERS.length - 1, Math.floor(p * CHAPTERS.length)));
      const next = journeyTelemetry(p);
      const prev = lastHud.current;
      if (prev.transmitted !== next.transmitted || prev.pending !== next.pending || prev.state !== next.state) {
        lastHud.current = { transmitted: next.transmitted, pending: next.pending, state: next.state };
        setHud(lastHud.current);
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const goToChapter = useCallback(
    (index: number) => {
      const section = sectionRef.current;
      if (!section) return;
      const total = section.offsetHeight - window.innerHeight;
      const p = index / CHAPTERS.length + 0.02;
      const top = section.offsetTop + clamp01(p) * Math.max(total, 0);
      window.scrollTo({ top, behavior: reduce ? 'auto' : 'smooth' });
    },
    [reduce]
  );

  const chapter = CHAPTERS[active];
  const statusTone =
    hud.state === 'offline'
      ? 'border-warning/40 bg-warning/15 text-amber-200'
      : hud.state === 'syncing'
        ? 'border-accent-300/40 bg-accent-400/15 text-accent-200'
        : 'border-success/40 bg-success/15 text-emerald-200';

  return (
    <section
      id="dynamique"
      ref={sectionRef}
      className="relative h-[420vh] bg-[#04101f]"
      aria-labelledby="dynamique-title"
    >
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <div className="absolute inset-0">
          <ContainerJourneyScene progressRef={progressRef} reduced={Boolean(reduce)} />
        </div>

        {/* Scrims localisés : lisibilité du texte sans masquer la scène */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#04101f]/90 via-[#04101f]/25 to-transparent md:via-[#04101f]/15" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[#04101f]/90 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#04101f]/95 to-transparent" />

        <div className="relative z-10 mx-auto flex h-full w-full max-w-7xl flex-col px-4 pb-3 pt-20 md:px-8 md:pb-10 md:pt-28">
          {/* En-tête du parcours */}
          <div className="flex items-start justify-between gap-4">
            <div>
              <SectionLabel tone="white">{tr('La dynamique du produit', 'The product in motion')}</SectionLabel>
              <p className="mt-2 hidden max-w-sm text-xs leading-relaxed text-primary-100/60 md:block">
                {tr(
                  'Faites défiler : suivez un conteneur du port jusqu’à la livraison, même quand le réseau disparaît.',
                  'Scroll to follow a container from port to delivery, even when the network disappears.'
                )}
              </p>
            </div>

            <nav
              className="hidden items-center gap-1 rounded-full border border-white/10 bg-[#04101f]/60 p-1 backdrop-blur-xl md:flex"
              aria-label={tr('Étapes du parcours', 'Journey stages')}
            >
              {STAGES.map((stage, index) => (
                <button
                  key={stage[0]}
                  type="button"
                  onClick={() => goToChapter(index)}
                  aria-current={active === index ? 'step' : undefined}
                  className={`rounded-full px-3 py-1.5 text-[11px] font-semibold transition-colors ${
                    active === index
                      ? 'bg-accent-400/20 text-accent-200'
                      : 'text-primary-100/50 hover:text-white'
                  }`}
                >
                  {tr(stage[0], stage[1])}
                </button>
              ))}
            </nav>
          </div>

          {/* Chapitre actif */}
          <div className="flex flex-1 items-center py-2 md:py-4">
            <div className="w-full max-w-xl">
              <AnimatePresence mode="wait">
                <motion.div
                  key={active}
                  initial={reduce ? false : { opacity: 0, y: 22 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduce ? undefined : { opacity: 0, y: -14 }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  className="rounded-2xl border border-white/10 bg-[#04101f]/60 p-4 backdrop-blur-xl md:rounded-3xl md:p-8"
                >
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-accent-300 md:text-[11px] md:tracking-[0.22em]">
                    {tr(chapter.tag[0], chapter.tag[1])}
                  </p>
                  <h2
                    id={active === 0 ? 'dynamique-title' : undefined}
                    className="mt-2 text-xl font-bold leading-snug tracking-[-0.03em] text-white md:mt-3 md:text-4xl md:leading-tight"
                  >
                    {tr(chapter.title[0], chapter.title[1])}
                  </h2>
                  <p className="mt-2.5 text-xs leading-relaxed text-primary-100/75 md:mt-4 md:text-base">
                    {tr(chapter.body[0], chapter.body[1])}
                  </p>
                  {active === CHAPTERS.length - 1 && (
                    <a
                      href="#contact"
                      className="group mt-3 inline-flex items-center gap-2 text-xs font-bold text-gold-300 transition-colors hover:text-gold-200 md:mt-5 md:text-sm"
                    >
                      {tr('Mettre ma flotte sous contrôle', 'Bring my fleet under control')}
                      <IoArrowForwardOutline className="transition-transform group-hover:translate-x-1" />
                    </a>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          {/* HUD télémétrie */}
          <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <div className="hidden items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-primary-100/40 md:flex">
              <span className="h-px w-8 bg-white/20" />
              {tr('Démonstration interactive · faites défiler', 'Interactive demo · scroll to play')}
            </div>

            <div className="w-full rounded-2xl border border-white/10 bg-[#04101f]/80 p-3 backdrop-blur-xl md:max-w-xl md:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-primary-100/45 md:text-[10px] md:tracking-[0.18em]">
                  {tr('Démo · conteneur suivi', 'Demo · tracked container')}
                </p>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-bold transition-colors ${statusTone}`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      hud.state === 'offline' ? 'bg-warning' : 'bg-success'
                    }`}
                  />
                  {tr(STATE_LABEL[hud.state][0], STATE_LABEL[hud.state][1])}
                </span>
              </div>

              <dl className="mt-3 grid grid-cols-3 gap-2 md:mt-4 md:gap-3">
                <div>
                  <dt className="text-[9px] font-medium text-primary-100/45 md:text-[10px]">
                    {tr('Positions transmises', 'Positions reported')}
                  </dt>
                  <dd className="mt-0.5 font-mono text-lg font-bold tabular-nums text-white md:mt-1 md:text-2xl">
                    {hud.transmitted}
                  </dd>
                </div>
                <div>
                  <dt className="text-[9px] font-medium text-primary-100/45 md:text-[10px]">
                    {tr('Journal local', 'Local log')}
                  </dt>
                  <dd
                    className={`mt-0.5 font-mono text-lg font-bold tabular-nums md:mt-1 md:text-2xl ${
                      hud.pending > 0 ? 'text-amber-300' : 'text-white'
                    }`}
                  >
                    {hud.pending}
                  </dd>
                </div>
                <div>
                  <dt className="text-[9px] font-medium text-primary-100/45 md:text-[10px]">
                    {tr('État du boîtier', 'Device status')}
                  </dt>
                  <dd className="mt-1 text-xs font-bold text-white md:mt-1.5 md:text-base">
                    {tr(DEVICE_LABEL[hud.state][0], DEVICE_LABEL[hud.state][1])}
                  </dd>
                </div>
              </dl>

              <div className="mt-3 h-1 overflow-hidden rounded-full bg-white/10 md:mt-4">
                <span
                  ref={barRef}
                  className="block h-full w-full origin-left rounded-full bg-gradient-to-r from-accent-400 to-gold-400"
                  style={{ transform: 'scaleX(0.01)' }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
