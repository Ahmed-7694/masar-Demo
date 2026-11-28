import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, Globe, Menu, Moon, Sun, X } from 'lucide-react';
import { usePreferences } from '../context/PreferencesContext';
import { AppView } from '../types/platform';
import { isSecondaryPortalView, SECONDARY_PORTAL_VIEWS } from '../utils/preferences';

interface NavbarProps {
  currentView: AppView;
  onNavigate: (view: AppView) => void;
}

const PRIMARY_NAV_VIEWS: AppView[] = ['landing', 'assessments', 'careers', 'training', 'resources'];

const PRIMARY_MOBILE_VIEWS: AppView[] = [
  'landing',
  'assessments',
  'careers',
  'training',
  'resources',
];

const PORTAL_MOBILE_VIEWS: AppView[] = ['parents', 'counselors', 'partners'];

export const Navbar: React.FC<NavbarProps> = ({ currentView, onNavigate }) => {
  const { language, theme, t, toggleLanguage, toggleTheme } = usePreferences();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const isSecondaryActive = isSecondaryPortalView(currentView);

  const handleNav = (view: AppView) => {
    onNavigate(view);
    setMobileOpen(false);
    setDropdownOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDropdownOpen(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, []);

  return (
    <header className="sticky top-0 z-40 bg-white/95 dark:bg-[#0b1b2e]/95 backdrop-blur-md border-b border-[#dce4ee] dark:border-[#1e3550] shadow-[0_1px_4px_rgba(15,41,66,0.04)] transition-colors duration-200">
      <div className="max-w-[1360px] mx-auto px-4 md:px-10 h-[72px] flex items-center justify-between gap-3 xl:gap-6">
        {/* Zone 1: Brand wordmark */}
        <button
          type="button"
          onClick={() => handleNav('landing')}
          className="flex items-center gap-3 text-[#001428] dark:text-white font-bold text-lg sm:text-xl tracking-tight whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#0d9488] rounded-lg py-1"
        >
          <svg
            width="32"
            height="32"
            viewBox="0 0 28 28"
            fill="none"
            aria-hidden="true"
            className="shrink-0 shadow-xs rounded-lg"
          >
            <rect width="28" height="28" rx="6" fill="#0F2942" />
            <path d="M8 19L14 9L20 19H16.6L14 14.4L11.4 19H8Z" fill="#0D9488" />
            <circle cx="14" cy="8.5" r="2" fill="#D97706" />
          </svg>
          <span>{t.brand}</span>
        </button>

        {/* Zone 2: Primary navigation + Role Portals dropdown */}
        <nav aria-label={language === 'ar' ? 'التنقل الرئيسي' : 'Main Navigation'} className="hidden lg:flex items-center gap-4 xl:gap-6">
          {PRIMARY_NAV_VIEWS.map((viewId) => {
            const active = currentView === viewId;
            return (
              <button
                key={viewId}
                type="button"
                onClick={() => handleNav(viewId)}
                aria-current={active ? 'page' : undefined}
                className={`relative py-2.5 text-sm whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[#0d9488] rounded ${
                  active
                    ? 'text-[#001428] dark:text-white font-bold'
                    : 'text-[#43474d] dark:text-[#a8bdd6] font-medium hover:text-[#0d9488] dark:hover:text-[#2dd4bf]'
                }`}
              >
                {t.nav[viewId]}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[14px] h-[3px] rounded-t-full bg-[#0d9488]"
                  />
                )}
              </button>
            );
          })}

          {/* Secondary Portals Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setDropdownOpen((o) => !o)}
              aria-haspopup="menu"
              aria-expanded={dropdownOpen}
              className={`relative py-2.5 px-2 text-sm whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[#0d9488] rounded ${
                isSecondaryActive
                  ? 'text-[#001428] dark:text-white font-bold'
                  : 'text-[#43474d] dark:text-[#a8bdd6] font-medium hover:text-[#0d9488] dark:hover:text-[#2dd4bf]'
              }`}
            >
              <span>{t.morePortals}</span>
              <ChevronDown
                className={`w-4 h-4 transition-transform duration-150 ${dropdownOpen ? 'rotate-180' : ''}`}
              />
              {isSecondaryActive && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 -bottom-[14px] h-[3px] rounded-t-full bg-[#0d9488]"
                />
              )}
            </button>

            {dropdownOpen && (
              <div
                role="menu"
                aria-label={t.morePortals}
                className="absolute top-full mt-3 start-0 w-60 rounded-xl bg-white dark:bg-[#10243b] border border-[#dce4ee] dark:border-[#1e3550] shadow-[0_14px_30px_-8px_rgba(0,20,40,0.22)] p-2 z-50 space-y-1"
              >
                {SECONDARY_PORTAL_VIEWS.map((viewId) => {
                  const active = currentView === viewId;
                  return (
                    <button
                      key={viewId}
                      type="button"
                      role="menuitem"
                      onClick={() => handleNav(viewId)}
                      className={`w-full text-start px-3.5 py-2.5 rounded-lg text-sm transition-colors flex items-center justify-between ${
                        active
                          ? 'bg-[#0f2942] dark:bg-[#0d9488] text-white font-bold'
                          : 'text-[#181c1e] dark:text-[#e2e8f0] font-medium hover:bg-[#f4f7fa] dark:hover:bg-[#173252]'
                      }`}
                    >
                      <span>{t.nav[viewId]}</span>
                      {active && (
                        <span className="text-[11px] font-bold text-[#ffb77d] dark:text-white">
                          ●
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </nav>

        {/* Zone 3: Language toggle, Theme toggle, Primary Dashboard CTA & Mobile menu */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          <button
            type="button"
            onClick={toggleLanguage}
            aria-label={t.languageSwitchAria}
            className="hidden sm:inline-flex items-center gap-1.5 h-10 px-3 rounded-lg border border-[#dce4ee] dark:border-[#1e3550] bg-[#f4f7fa] dark:bg-[#10243b] text-xs font-bold text-[#0f2942] dark:text-[#e2e8f0] hover:border-[#0d9488] transition-colors whitespace-nowrap shrink-0"
          >
            <Globe className="w-3.5 h-3.5 text-[#0d9488]" />
            <span>{t.languageSwitchLabel}</span>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'light' ? t.themeToDark : t.themeToLight}
            title={theme === 'light' ? t.themeToDark : t.themeToLight}
            className="hidden sm:inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#dce4ee] dark:border-[#1e3550] bg-[#f4f7fa] dark:bg-[#10243b] text-[#0f2942] dark:text-[#ffb77d] hover:border-[#0d9488] transition-colors shrink-0"
          >
            {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={() => handleNav('dashboard')}
            className={`px-4 sm:px-5 h-10 rounded-lg text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d97706] ${
              currentView === 'dashboard'
                ? 'bg-[#0f2942] dark:bg-[#0d9488] text-white shadow-[0_2px_10px_rgba(15,41,66,0.18)]'
                : 'bg-[#d97706] text-white hover:bg-[#b45309] shadow-[0_3px_12px_rgba(217,119,6,0.28)]'
            }`}
          >
            {t.dashboardCta}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? t.closeMenuAria : t.openMenuAria}
            className="lg:hidden p-2.5 rounded-lg border border-[#dce4ee] dark:border-[#1e3550] text-[#0f2942] dark:text-[#e2e8f0] hover:bg-[#f4f7fa] dark:hover:bg-[#10243b] transition-colors"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav
          aria-label={language === 'ar' ? 'قائمة الجوال' : 'Mobile Navigation'}
          className="lg:hidden border-t border-[#dce4ee] dark:border-[#1e3550] bg-white dark:bg-[#0b1b2e] px-4 py-4 space-y-2 max-h-[80vh] overflow-y-auto"
        >
          {/* Utility Controls Row inside Mobile Drawer */}
          <div className="grid grid-cols-2 gap-2 pb-3 mb-2 border-b border-[#ebeef1] dark:border-[#1e3550]">
            <button
              type="button"
              onClick={toggleLanguage}
              className="h-11 px-3 rounded-lg border border-[#dce4ee] dark:border-[#1e3550] bg-[#f4f7fa] dark:bg-[#10243b] text-xs font-bold text-[#0f2942] dark:text-white flex items-center justify-center gap-2"
            >
              <Globe className="w-4 h-4 text-[#0d9488]" />
              <span>{language === 'ar' ? 'English (LTR)' : 'العربية (RTL)'}</span>
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              className="h-11 px-3 rounded-lg border border-[#dce4ee] dark:border-[#1e3550] bg-[#f4f7fa] dark:bg-[#10243b] text-xs font-bold text-[#0f2942] dark:text-white flex items-center justify-center gap-2"
            >
              {theme === 'light' ? (
                <>
                  <Moon className="w-4 h-4 text-[#0f2942]" />
                  <span>{t.themeToDark}</span>
                </>
              ) : (
                <>
                  <Sun className="w-4 h-4 text-[#ffb77d]" />
                  <span>{t.themeToLight}</span>
                </>
              )}
            </button>
          </div>

          {PRIMARY_MOBILE_VIEWS.map((viewId) => {
            const active = currentView === viewId;
            return (
              <button
                key={viewId}
                type="button"
                onClick={() => handleNav(viewId)}
                aria-current={active ? 'page' : undefined}
                className={`w-full text-start px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                  active
                    ? 'bg-[#0f2942] dark:bg-[#0d9488] text-white font-semibold'
                    : 'text-[#181c1e] dark:text-[#e2e8f0] hover:bg-[#f1f4f7] dark:hover:bg-[#10243b]'
                }`}
              >
                {t.nav[viewId]}
              </button>
            );
          })}

          <div className="pt-2 mt-2 border-t border-[#ebeef1] dark:border-[#1e3550] space-y-1">
            <div className="px-4 py-1 text-[11px] font-bold text-[#43474d] dark:text-[#a8bdd6]">
              {t.morePortals}
            </div>
            {PORTAL_MOBILE_VIEWS.map((viewId) => {
              const active = currentView === viewId;
              return (
                <button
                  key={viewId}
                  type="button"
                  onClick={() => handleNav(viewId)}
                  aria-current={active ? 'page' : undefined}
                  className={`w-full text-start px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                    active
                      ? 'bg-[#0f2942] dark:bg-[#0d9488] text-white font-semibold'
                      : 'text-[#181c1e] dark:text-[#e2e8f0] hover:bg-[#f1f4f7] dark:hover:bg-[#10243b]'
                  }`}
                >
                  {t.nav[viewId]}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={() => handleNav('dashboard')}
            className={`w-full text-start px-4 py-3 rounded-lg text-sm font-bold transition-colors ${
              currentView === 'dashboard'
                ? 'bg-[#0d9488] text-white'
                : 'bg-[#d97706]/12 text-[#b45309] dark:text-[#ffb77d]'
            }`}
          >
            {t.dashboardMobileCta}
          </button>
        </nav>
      )}
    </header>
  );
};
