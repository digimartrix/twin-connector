// Button — Solid flat colors with soft pill shapes (NO GRADIENTS)
import React from 'react';

export default function Button({
  children,
  variant = 'primary', // primary (solid Cobalt Blue), gold (solid Amber Gold), teal (solid Emerald Teal), secondary (solid Navy), ghost, danger
  size = 'md',
  disabled = false,
  loading = false,
  icon,
  onClick,
  type = 'button',
  className = '',
  as: Component = 'button',
  ...props
}) {
  const base = `
    inline-flex items-center justify-center font-ui font-semibold rounded-full
    transition-all duration-150 cursor-pointer select-none
    disabled:opacity-40 disabled:cursor-not-allowed disabled:pointer-events-none
  `;

  const sizes = {
    sm: 'text-[12px] px-4 py-1.5 gap-1.5',
    md: 'text-[13.5px] px-5 py-2.5 gap-2',
    lg: 'text-[15px] px-7 py-3.5 gap-2.5 font-bold',
  };

  const variants = {
    primary: `
      bg-[#0052FF] text-white hover:bg-[#0042D1] active:scale-[0.98]
    `,
    teal: `
      bg-[#00C49F] text-[#050A18] font-bold hover:bg-[#00A888] active:scale-[0.98]
    `,
    gold: `
      bg-[#FF9F1C] text-[#050A18] font-bold hover:bg-[#E08A10] active:scale-[0.98]
    `,
    secondary: `
      bg-[#0B1530] text-slate-200 border border-[#00C49F]/30
      hover:bg-[#12224A] hover:border-[#00C49F]/60 hover:text-white
      active:scale-[0.98]
    `,
    ghost: `
      bg-transparent text-slate-300 hover:text-[#00C49F] hover:bg-white/5
    `,
    danger: `
      bg-red-500/15 text-red-400 border border-red-500/30 hover:bg-red-500/25
    `,
  };

  return (
    <Component
      type={Component === 'button' ? type : undefined}
      disabled={disabled || loading}
      onClick={onClick}
      className={`${base} ${sizes[size] || sizes.md} ${variants[variant] || variants.primary} ${className}`}
      {...props}
    >
      {loading ? (
        <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
      ) : (
        <>
          {icon && <span className="flex-shrink-0">{icon}</span>}
          <span>{children}</span>
        </>
      )}
    </Component>
  );
}
