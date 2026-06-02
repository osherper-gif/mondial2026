import React from 'react';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'success' | 'warning' | 'error' | 'info' | 'muted' | 'gold' | 'silver' | 'bronze';
}

export const Badge: React.FC<BadgeProps> = ({ children, variant = 'info' }) => {
  const colors: Record<string, { bg: string; color: string }> = {
    success: { bg: 'rgba(0,200,81,0.15)',   color: 'var(--color-success)' },
    warning: { bg: 'rgba(255,170,0,0.15)',  color: 'var(--color-warning)' },
    error:   { bg: 'rgba(255,68,68,0.15)',  color: 'var(--color-error)' },
    info:    { bg: 'rgba(79,195,247,0.15)', color: 'var(--color-info)' },
    muted:   { bg: 'rgba(107,143,107,0.2)', color: 'var(--color-text-muted)' },
    gold:    { bg: 'rgba(255,215,0,0.15)',  color: 'var(--color-gold)' },
    silver:  { bg: 'rgba(192,192,192,0.15)',color: 'var(--color-silver)' },
    bronze:  { bg: 'rgba(205,127,50,0.15)', color: 'var(--color-bronze)' },
  };

  const { bg, color } = colors[variant];

  return (
    <span style={{
      display: 'inline-flex',
      alignItems: 'center',
      padding: '3px 10px',
      borderRadius: 'var(--radius-full)',
      fontSize: 'var(--font-size-xs)',
      fontWeight: 600,
      background: bg,
      color,
      border: `1px solid ${color}33`,
      lineHeight: '1.4',
    }}>{children}</span>
  );
};
