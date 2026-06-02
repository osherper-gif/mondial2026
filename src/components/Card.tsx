import React from 'react';

interface CardProps {
  children: React.ReactNode;
  style?: React.CSSProperties;
  onClick?: () => void;
  glow?: boolean;
  variant?: 'default' | 'elevated' | 'outlined';
  className?: string;
}

export const Card: React.FC<CardProps> = ({ children, style, onClick, glow, variant = 'default', className }) => {
  const baseStyle: React.CSSProperties = {
    background: variant === 'elevated'
      ? 'var(--gradient-card)'
      : variant === 'outlined'
      ? 'transparent'
      : 'var(--color-surface-card)',
    border: variant === 'outlined'
      ? '1px solid var(--color-border-bright)'
      : '1px solid var(--color-border)',
    borderRadius: 'var(--radius-lg)',
    padding: 'var(--space-4)',
    boxShadow: glow ? 'var(--shadow-glow)' : 'var(--shadow-card)',
    transition: 'all var(--transition-normal)',
    cursor: onClick ? 'pointer' : 'default',
    animation: 'fadeIn 0.3s ease forwards',
    ...style,
  };

  return (
    <div
      className={className}
      style={baseStyle}
      onClick={onClick}
      onMouseEnter={onClick ? (e) => {
        (e.currentTarget as HTMLDivElement).style.boxShadow = 'var(--shadow-card-hover)';
        (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-2px)';
      } : undefined}
      onMouseLeave={onClick ? (e) => {
        (e.currentTarget as HTMLDivElement).style.boxShadow = glow ? 'var(--shadow-glow)' : 'var(--shadow-card)';
        (e.currentTarget as HTMLDivElement).style.transform = 'translateY(0)';
      } : undefined}
    >
      {children}
    </div>
  );
};
