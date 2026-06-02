import React from 'react';

interface ScoreInputProps {
  value: number | null;
  onChange: (v: number | null) => void;
  disabled?: boolean;
}

export const ScoreInput: React.FC<ScoreInputProps> = ({ value, onChange, disabled }) => (
  <input
    type="number"
    min={0}
    max={20}
    value={value === null ? '' : value}
    onChange={e => {
      const v = e.target.value;
      onChange(v === '' ? null : Math.max(0, Math.min(20, parseInt(v))));
    }}
    disabled={disabled}
    style={{
      width: 52,
      height: 52,
      textAlign: 'center',
      fontSize: 'var(--font-size-xl)',
      fontWeight: 700,
      background: disabled ? 'rgba(255,255,255,0.04)' : 'rgba(0,200,81,0.08)',
      border: `2px solid ${disabled ? 'var(--color-border)' : 'var(--color-green-muted)'}`,
      borderRadius: 'var(--radius-md)',
      color: disabled ? 'var(--color-text-muted)' : 'var(--color-text-primary)',
      outline: 'none',
      cursor: disabled ? 'not-allowed' : 'text',
      transition: 'border-color var(--transition-fast)',
      MozAppearance: 'textfield',
    }}
    onFocus={e => { if (!disabled) e.target.style.borderColor = 'var(--color-green-primary)'; }}
    onBlur={e => { if (!disabled) e.target.style.borderColor = 'var(--color-green-muted)'; }}
  />
);
