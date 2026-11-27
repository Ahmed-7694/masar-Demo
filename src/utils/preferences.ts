import { AppView } from '../types/platform';

export type AppLanguage = 'ar' | 'en';
export type AppTheme = 'light' | 'dark';

export const SECONDARY_PORTAL_VIEWS: AppView[] = [
  'resources',
  'parents',
  'counselors',
  'partners',
];

export function getDirectionForLanguage(lang: AppLanguage): 'rtl' | 'ltr' {
  return lang === 'ar' ? 'rtl' : 'ltr';
}

export function normalizeLanguage(raw: string | null | undefined): AppLanguage {
  return raw === 'en' ? 'en' : 'ar';
}

export function normalizeTheme(raw: string | null | undefined): AppTheme {
  return raw === 'dark' ? 'dark' : 'light';
}

export function isSecondaryPortalView(view: AppView): boolean {
  return SECONDARY_PORTAL_VIEWS.includes(view);
}
