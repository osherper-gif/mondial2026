import React from 'react';

interface ButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  disabled?: boolean;
  loading?: boolean;
  icon?: string;
  type?: 'button' | 'submit';
  style?: React.CSSProperties;
}

export const Button: React.FC<ButtonProps> = ({
  children, onClick, variant = 'primary', size = 'md',
  fullWidth, disabled, loading, icon, type = 'button', style,
}) => {
  const sizeStyles: Record<string, React.CSSProperties> = {
    sm: { padding: '8px 16px', fontSize: 'var(--font-size-sm)', borderRadius: 'var(--radius-sm)' },
    md: { padding: '12px 24px', fontSize: 'var(--font-size-md)', borderRadius: 'var(--radius-md)' },
    lg: { padding: '16px 32px', fontSize: 'var(--font-size-lg)', borderRadius: 'var(--radius-lg)' },
  };

  const variantStyles: Record<string, React.CSSProperties> = {
    primary: {
      background: 'var(--gradient-button)',
      color: 'var(--color-text-inverse)',
      boxShadow: 'var(--shadow-button)',
      fontWeight: 'var(--font-weight-bold)' as any,
    },
    secondary: {
      background: 'transparent',
      color: 'var(--color-green-primary)',
      border: '1.5px solid var(--color-green-primary)',
      fontWeight: 'var(--font-weight-semibold)' as any,
    },
    ghost: {
      background: 'rgba(0,200,81,0.08)',
      color: 'var(--color-green-primary)',
      fontWeight: 'var(--font-weight-medium)' as any,
    },
    danger: {
      background: 'rgba(255,68,68,0.15)',
      color: 'var(--color-error)',
      border: '1px solid rgba(255,68,68,0.3)',
      fontWeight: 'var(--font-weight-medium)' as any,
    },
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 'var(--space-2)',
        width: fullWidth ? '100%' : undefined,
        cursor: disabled || loading ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.5 : 1,
        transition: 'all var(--transition-fast)',
        border: 'none',
        outline: 'none',
        letterSpacing: '0.3px',
        ...sizeStyles[size],
        ...variantStyles[variant],
        ...style,
      }}
      onMouseEnter={e => {
        if (!disabled && !loading) {
          const el = e.currentTarget;
          el.style.transform = 'translateY(-1px)';
          el.style.filter = 'brightness(1.1)';
        }
      }}
      onMouseLeave={e => {
        const el = e.currentTarget;
        el.style.transform = 'translateY(0)';
        el.style.filter = 'brightness(1)';
      }}
    >
      {loading && (
        <span style={{
          width: '16px', height: '16px',
          border: '2px solid currentColor',
          borderTopColor: 'transparent',
          borderRadius: '50%',
          animation: 'spin 0.8s linear infinite',
          display: 'inline-block',
        }} />
      )}
      {icon && !loading && <span>{icon}</span>}
      {children}
    </button>
  );
};
