// Cellule d'information : un libellé en capitals au-dessus d'une valeur.
export default function InfoCell({
  label,
  value,
  mono,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="rounded-[2px] border border-neutral-200 bg-neutral-0/60 px-3 py-2">
      <div className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-neutral-500">
        {label}
      </div>
      <div className={`text-sm font-semibold text-neutral-900 ${mono ? 'font-mono tabular-nums' : ''}`}>
        {value}
      </div>
    </div>
  );
}
