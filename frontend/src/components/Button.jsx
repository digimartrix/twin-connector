// Button — Enterprise UI button component with clean micro-interactions
import React from 'react';

export default function Button({
  children,
  variant = 'primary', // primary, secondary, outline, ghost, danger, success, gold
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
    inline-flex items-center justify-center font-ui font-semibold rounded-xl
    transition-all duration-200 cursor-pointer select-none active:scale-[0.98]
    disabled:opacity-40 disabled:cursor-not-allowed disabled:pointer-events-none
  `;

  const sizes = {
    sm: 'text-[12px] px-3.5 py-2 gap-1.5 leading-none',
    md: 'text-[13.5px] px-5 py-2.5 gap-2 leading-none',
    lg: 'text-[15px] px-6 py-3.5 gap-2.5 font-bold leading-none',
  };

  const variants = {
    primary: `
      bg-gradient-to-r from-[#2563EB] to-[#4F46E5] text-white
      hover:from-[#1D4ED8] hover:to-[#4338CA]
      shadow-[0_4px_20px_rgba(37,99,235,0.35)] hover:shadow-[0_6px_24px_rgba(37,99,235,0.5)]
    `,
    secondary: `
      bg-white/[0.06] text-white border border-white/[0.1]
      hover:bg-white/[0.1] hover:border-white/[0.2]
    `,
    outline: `
      bg-transparent text-slate-200 border border-slate-700
      hover:border-slate-500 hover:text-white hover:bg-white/[0.04]
    `,
    ghost: `
      bg-transparent text-slate-400 hover:text-white hover:bg-white/[0.06]
    `,
    success: `
      bg-emerald-600 text-white hover:bg-emerald-500
      shadow-[0_4px_16px_rgba(16,185,129,0.3)]
    `,
    gold: `
      bg-gradient-to-r from-[#F59E0B] to-[#D97706] text-slate-950 font-bold
      hover:from-[#D97706] hover:to-[#B45309] hover:text-white
      shadow-[0_4px_16px_rgba(245,158,11,0.3)]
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
