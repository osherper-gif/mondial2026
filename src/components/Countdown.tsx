import React, { useState, useEffect } from 'react';

interface CountdownProps {
  targetDate: Date;
}

interface TimeLeft { days: number; hours: number; minutes: number; seconds: number; }

export const Countdown: React.FC<CountdownProps> = ({ targetDate }) => {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(calc(targetDate));

  useEffect(() => {
    const t = setInterval(() => setTimeLeft(calc(targetDate)), 1000);
    return () => clearInterval(t);
  }, [targetDate]);

  const units = [
    { label: 'ימים',    value: timeLeft.days },
    { label: 'שעות',   value: timeLeft.hours },
    { label: 'דקות',   value: timeLeft.minutes },
    { label: 'שניות',  value: timeLeft.seconds },
  ];

  return (
    <div style={{
      display: 'flex',
      gap: 'var(--space-3)',
      justifyContent: 'center',
      direction: 'rtl',
    }}>
      {units.map(({ label, value }) => (
        <div key={label} style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          background: 'rgba(0,200,81,0.08)',
          border: '1px solid var(--color-border)',
          borderRadius: 'var(--radius-md)',
          padding: 'var(--space-3) var(--space-4)',
          minWidth: 64,
          animation: 'countdownPulse 1s ease-in-out infinite',
        }}>
          <span style={{
            fontWeight: 800,
            fontSize: 'var(--font-size-2xl)',
            background: 'var(--gradient-green)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            lineHeight: 1,
            fontVariantNumeric: 'tabular-nums',
          }}>{String(value).padStart(2,'0')}</span>
          <span style={{
            fontSize: 'var(--font-size-xs)',
            color: 'var(--color-text-muted)',
            marginTop: 4,
          }}>{label}</span>
        </div>
      ))}
    </div>
  );
};

function calc(target: Date): TimeLeft {
  const diff = Math.max(0, target.getTime() - Date.now());
  return {
    days:    Math.floor(diff / 86400000),
    hours:   Math.floor((diff % 86400000) / 3600000),
    minutes: Math.floor((diff % 3600000)  / 60000),
    seconds: Math.floor((diff % 60000)    / 1000),
  };
}
