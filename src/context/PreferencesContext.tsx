import React, { createContext, useContext, useEffect, useState } from 'react';
import { ShellTranslations, TRANSLATIONS } from '../data/translations';
import {
  AppLanguage,
  AppTheme,
  getDirectionForLanguage,
  normalizeLanguage,
  normalizeTheme,
} from '../utils/preferences';

interface PreferencesContextValue {
  language: AppLanguage;
  direction: 'rtl' | 'ltr';
  theme: AppTheme;
  t: ShellTranslations;
  toggleLanguage: () => void;
  setLanguage: (lang: AppLanguage) => void;
  toggleTheme: () => void;
  setTheme: (theme: AppTheme) => void;
}

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

const LANG_STORAGE_KEY = 'masar-lang';
const THEME_STORAGE_KEY = 'masar-theme';

export const PreferencesProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<AppLanguage>(() => {
    if (typeof window === 'undefined') return 'ar';
    return normalizeLanguage(window.localStorage.getItem(LANG_STORAGE_KEY));
  });

  const [theme, setThemeState] = useState<AppTheme>(() => {
    if (typeof window === 'undefined') return 'light';
    return normalizeTheme(window.localStorage.getItem(THEME_STORAGE_KEY));
  });

  const direction = getDirectionForLanguage(language);

  useEffect(() => {
    const root = document.documentElement;
    root.lang = language;
    root.dir = direction;
    document.title =
      language === 'ar'
        ? 'مسار المهني | المنظومة الوطنية للتوجيه والإرشاد المهني'
        : 'Masar Career | National Career Guidance & Training Platform';
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, language);
    } catch {
      // Ignore storage failures in restricted frames
    }
  }, [language, direction]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage failures in restricted frames
    }
  }, [theme]);

  const toggleLanguage = () => setLanguageState((prev) => (prev === 'ar' ? 'en' : 'ar'));
  const toggleTheme = () => setThemeState((prev) => (prev === 'light' ? 'dark' : 'light'));

  return (
    <PreferencesContext.Provider
      value={{
        language,
        direction,
        theme,
        t: TRANSLATIONS[language],
        toggleLanguage,
        setLanguage: setLanguageState,
        toggleTheme,
        setTheme: setThemeState,
      }}
    >
      {children}
    </PreferencesContext.Provider>
  );
};

export function usePreferences(): PreferencesContextValue {
  const ctx = useContext(PreferencesContext);
  if (!ctx) {
    throw new Error('usePreferences must be used within a PreferencesProvider');
  }
  return ctx;
}
