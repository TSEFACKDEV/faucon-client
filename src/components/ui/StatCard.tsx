import { IconType } from 'react-icons';

interface Props {
  label: string;
  value: string | number;
  icon: IconType;
  tone?: 'primary' | 'success' | 'warning' | 'danger';
}

const toneStyles = {
  primary: 'bg-primary-50 text-primary-700',
  success: 'bg-success-tint text-success-strong',
  warning: 'bg-warning-tint text-warning-strong',
  danger:  'bg-danger-tint text-danger-strong',
};

export default function StatCard({ label, value, icon: Icon, tone = 'primary' }: Props) {
  return (
    <div className="card-hover bg-white rounded-[4px] border border-neutral-100 p-5 flex items-center gap-4">
      <div className={`w-10 h-10 rounded-[2px] ${toneStyles[tone]} flex items-center justify-center shrink-0`}>
        <Icon size={19} aria-hidden="true" />
      </div>
      <div className="min-w-0">
        <p className="font-mono text-2xl font-medium text-neutral-900 leading-none tracking-[-0.03em] tabular-nums">{value}</p>
        <p className="text-xs text-neutral-600 mt-1.5 truncate">{label}</p>
      </div>
    </div>
  );
}
