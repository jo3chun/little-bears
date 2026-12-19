import type { ButtonHTMLAttributes, ReactNode } from 'react';

type Variant = 'primary' | 'secondary' | 'ghost' | 'soft' | 'danger';
type Size = 'md' | 'lg' | 'xl';

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  icon?: ReactNode;
  full?: boolean;
}

const variants: Record<Variant, string> = {
  primary: 'bg-charcoal text-cream hover:bg-[#2a2f2b] shadow-soft',
  secondary: 'bg-white text-charcoal border-2 border-line hover:border-sage shadow-soft',
  soft: 'bg-sage-soft text-charcoal hover:bg-[#e3eadd]',
  ghost: 'bg-transparent text-charcoal hover:bg-cream-deep',
  danger: 'bg-terracotta-soft text-terracotta-deep border-2 border-terracotta/50 hover:bg-[#f2dbd1]',
};

const sizes: Record<Size, string> = {
  md: 'min-h-12 px-5 text-base rounded-2xl gap-2',
  lg: 'min-h-14 px-6 text-lg rounded-2xl gap-2.5',
  xl: 'min-h-16 px-8 text-xl sm:text-2xl rounded-3xl gap-3',
};

export function Button({ variant = 'primary', size = 'md', icon, full, className = '', children, ...rest }: Props) {
  return (
    <button
      type="button"
      className={`inline-flex items-center justify-center font-bold transition-[background-color,transform,border-color] duration-150 active:scale-[0.98] disabled:opacity-50 ${variants[variant]} ${sizes[size]} ${full ? 'w-full' : ''} ${className}`}
      {...rest}
    >
      {icon}
      {children}
    </button>
  );
}

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  children: ReactNode;
  tone?: 'plain' | 'white';
}

export function IconButton({ label, children, tone = 'white', className = '', ...rest }: IconButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={`inline-flex h-11 w-11 shrink-0 sm:h-12 sm:w-12 items-center justify-center rounded-2xl transition-colors active:scale-95 ${
        tone === 'white' ? 'bg-white border-2 border-line hover:border-sage shadow-soft' : 'hover:bg-cream-deep'
      } ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}
