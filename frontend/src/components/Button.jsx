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
    focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] focus-visible:ring-offset-2 focus-visible:ring-offset-[#060911]
  `;

  const sizes = {
    sm: 'text-[12px] px-3.5 py-2 gap-1.5 leading-none',
    md: 'text-[13.5px] px-5 py-2.5 gap-2 leading-none',
    lg: 'text-[15px] px-6 py-3.5 gap-2.5 font-bold leading-none',
  };

  const variants = {
    primary: `
      bg-[#2563EB] text-white border border-white/10
      hover:bg-[#1D4ED8]
      shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_4px_16px_rgba(37,99,235,0.28)]
      hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_6px_22px_rgba(37,99,235,0.4)]
    `,
    secondary: `
      bg-white/[0.06] text-white border border-white/[0.1]
      hover:bg-white/[0.1] hover:border-white/[0.2]
    `,
    outline: `
      bg-transparent text-slate-200 border border-white/15
      hover:border-white/30 hover:text-white hover:bg-white/[0.04]
    `,
    ghost: `
      bg-transparent text-slate-400 hover:text-white hover:bg-white/[0.06]
    `,
    success: `
      bg-[#10B981] text-[#060911] font-bold hover:bg-[#059669] hover:text-white
      shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_4px_16px_rgba(16,185,129,0.25)]
    `,
    gold: `
      bg-[#F59E0B] text-[#060911] font-bold
      hover:bg-[#D97706] hover:text-white
      shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_4px_16px_rgba(245,158,11,0.22)]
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
