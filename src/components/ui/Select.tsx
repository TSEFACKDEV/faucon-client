import { SelectHTMLAttributes } from 'react';

interface Props extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
}

export default function Select({ label, error, className = '', children, ...props }: Props) {
  return (
    <div className="flex flex-col gap-1.5 w-full">
      {label && (
        <label className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-neutral-600">
          {label}
        </label>
      )}
      <select
        {...props}
        className={`
          w-full bg-white border border-neutral-200 rounded-[2px]
          py-2.5 px-3 text-sm text-neutral-900
          focus:outline-none focus:border-primary-600 focus:ring-1 focus:ring-primary-600
          transition-colors duration-150 cursor-pointer
          ${error ? 'border-danger focus:border-danger focus:ring-danger' : ''}
          ${className}
        `}
      >
        {children}
      </select>
      {error && <p className="text-xs text-danger-strong">{error}</p>}
    </div>
  );
}
