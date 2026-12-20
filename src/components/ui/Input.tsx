import { InputHTMLAttributes, forwardRef } from 'react';
import { ReactNode } from 'react';

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}

const Input = forwardRef<HTMLInputElement, Props>(
  ({ label, error, leftIcon, rightIcon, className = '', ...props }, ref) => {
    return (
      <div className="flex flex-col gap-1.5 w-full">
        {label && (
          <label className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-neutral-600">
            {label}
          </label>
        )}
        <div className="relative flex items-center">
          {leftIcon && (
            <span className="absolute left-3 text-neutral-500 text-base pointer-events-none flex items-center">
              {leftIcon}
            </span>
          )}
          <input
            ref={ref}
            {...props}
            className={`
              w-full bg-white border border-neutral-200 rounded-[2px]
              py-2.5 text-sm text-neutral-900 placeholder:text-neutral-400
              focus:outline-none focus:border-primary-600 focus:ring-1 focus:ring-primary-600
              transition-colors duration-150
              ${leftIcon ? 'pl-10' : 'pl-3.5'}
              ${rightIcon ? 'pr-10' : 'pr-3.5'}
              ${error ? 'border-danger focus:border-danger focus:ring-danger' : ''}
              ${className}
            `}
          />
          {rightIcon && (
            <span className="absolute right-3 text-neutral-500 text-base flex items-center">
              {rightIcon}
            </span>
          )}
        </div>
        {error && (
          <p className="text-xs text-danger-strong">{error}</p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';
export default Input;
