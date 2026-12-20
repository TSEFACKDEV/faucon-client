'use client';

import { useState } from 'react';
import { IoCheckmarkOutline, IoCopyOutline } from 'react-icons/io5';
import { useLanguage } from '@/i18n/LanguageProvider';

export default function CodeBlock({
  code,
  language,
  title,
}: {
  code: string;
  language: string;
  title?: string;
}) {
  const { tr } = useLanguage();
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Le presse-papiers peut être refusé par le navigateur ; le code reste
      // sélectionnable manuellement.
    }
  }

  return (
    <div className="overflow-hidden rounded-[4px] border border-primary-800 bg-[#061A28]">
      <div className="flex items-center justify-between border-b border-white/10 px-3.5 py-2">
        <div className="flex items-center gap-2">
          <span className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-white/50">
            {language}
          </span>
          {title && (
            <span className="text-[10px] text-white/35">· {title}</span>
          )}
        </div>
        <button
          type="button"
          onClick={copy}
          className="inline-flex items-center gap-1.5 rounded-[2px] px-2 py-1 text-[10px] font-semibold text-white/60 transition-colors hover:bg-white/10 hover:text-white"
          aria-label={tr('Copier le code', 'Copy code')}
        >
          {copied ? <IoCheckmarkOutline /> : <IoCopyOutline />}
          {copied ? tr('Copié', 'Copied') : tr('Copier', 'Copy')}
        </button>
      </div>
      <pre className="max-h-[560px] overflow-auto p-4 font-mono text-[11px] leading-relaxed text-white/85">
        <code>{code}</code>
      </pre>
    </div>
  );
}
