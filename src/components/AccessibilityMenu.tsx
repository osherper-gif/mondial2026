import React, { useEffect, useRef, useState } from 'react';

interface AccessibilitySettings {
  textScale: number;
  highContrast: boolean;
  highlightLinks: boolean;
  reduceMotion: boolean;
}

const STORAGE_KEY = 'mondial-accessibility-settings';
const DEFAULT_SETTINGS: AccessibilitySettings = {
  textScale: 1,
  highContrast: false,
  highlightLinks: false,
  reduceMotion: false,
};

const readSettings = (): AccessibilitySettings => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? { ...DEFAULT_SETTINGS, ...JSON.parse(saved) } : DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
};

const applySettings = (settings: AccessibilitySettings) => {
  const root = document.documentElement;
  root.style.setProperty('--accessibility-font-scale', String(settings.textScale));
  root.classList.toggle('a11y-high-contrast', settings.highContrast);
  root.classList.toggle('a11y-highlight-links', settings.highlightLinks);
  root.classList.toggle('a11y-reduce-motion', settings.reduceMotion);
};

export const AccessibilityMenu: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [settings, setSettings] = useState<AccessibilitySettings>(DEFAULT_SETTINGS);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const nextSettings = readSettings();
    setSettings(nextSettings);
    applySettings(nextSettings);
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    applySettings(settings);
  }, [settings]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const updateSettings = (changes: Partial<AccessibilitySettings>) => {
    setSettings((current) => ({ ...current, ...changes }));
  };

  const resetSettings = () => {
    setSettings(DEFAULT_SETTINGS);
  };

  return (
    <div className="accessibility-menu" ref={menuRef}>
      <button
        type="button"
        className="accessibility-menu__toggle"
        aria-label="פתח תפריט נגישות"
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen((value) => !value)}
      >
        נגישות
      </button>

      {open && (
        <div className="accessibility-menu__panel" role="menu" aria-label="אפשרויות נגישות">
          <button type="button" role="menuitem" onClick={() => updateSettings({ textScale: Math.min(settings.textScale + 0.1, 1.4) })}>
            הגדלת טקסט
          </button>
          <button type="button" role="menuitem" onClick={() => updateSettings({ textScale: Math.max(settings.textScale - 0.1, 0.9) })}>
            הקטנת טקסט
          </button>
          <button type="button" role="menuitem" onClick={() => updateSettings({ highContrast: !settings.highContrast })}>
            {settings.highContrast ? 'ביטול ניגודיות גבוהה' : 'ניגודיות גבוהה'}
          </button>
          <button type="button" role="menuitem" onClick={() => updateSettings({ highlightLinks: !settings.highlightLinks })}>
            {settings.highlightLinks ? 'ביטול הדגשת קישורים' : 'הדגשת קישורים'}
          </button>
          <button type="button" role="menuitem" onClick={() => updateSettings({ reduceMotion: !settings.reduceMotion })}>
            {settings.reduceMotion ? 'הפעלת אנימציות' : 'ביטול אנימציות'}
          </button>
          <button type="button" role="menuitem" onClick={resetSettings}>
            איפוס הגדרות
          </button>
        </div>
      )}
    </div>
  );
};
