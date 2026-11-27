import React from 'react';
import { Clock, Mail, Phone } from 'lucide-react';
import { usePreferences } from '../context/PreferencesContext';
import { AppView } from '../types/platform';

interface FooterProps {
  onNavigate: (view: AppView) => void;
  onOpenFaq: () => void;
}

const QUICK_NAV_LINKS: AppView[] = [
  'landing',
  'assessments',
  'careers',
  'training',
  'resources',
];

const ROLE_PORTAL_LINKS: AppView[] = [
  'dashboard',
  'counselors',
  'parents',
  'partners',
];

export const Footer: React.FC<FooterProps> = ({ onNavigate, onOpenFaq }) => {
  const { t } = usePreferences();

  const go = (view: AppView) => {
    onNavigate(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#001428] dark:bg-[#040c16] text-[#eef1f4] border-t border-[#0f2942] dark:border-[#1e3550] mt-16 transition-colors duration-200">
      <div className="max-w-[1360px] mx-auto px-4 md:px-10 py-12 md:py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-10 pb-10 border-b border-white/10">
          {/* Brand & Ecosystem Overview */}
          <div className="md:col-span-4 space-y-4">
            <div className="flex items-center gap-2.5 text-white font-bold text-xl">
              <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
                <rect width="28" height="28" rx="6" fill="#0F2942" />
                <path d="M8 19L14 9L20 19H16.6L14 14.4L11.4 19H8Z" fill="#0D9488" />
                <circle cx="14" cy="8.5" r="2" fill="#D97706" />
              </svg>
              <span>{t.brand}</span>
            </div>
            <p className="text-sm text-[#b0c9e8] leading-relaxed max-w-[65ch]">
              {t.footer.summary}
            </p>
            <div className="pt-1">
              <button
                type="button"
                onClick={() => go('assessments')}
                className="inline-flex items-center justify-center px-4 py-2 rounded-lg bg-[#d97706] hover:bg-[#b45309] text-white text-xs sm:text-sm font-bold transition-colors whitespace-nowrap"
              >
                {t.footer.primaryCta}
              </button>
            </div>
          </div>

          {/* Quick Navigation */}
          <div className="md:col-span-2 space-y-3">
            <h3 className="text-sm font-bold text-white">{t.footer.quickNavTitle}</h3>
            <ul className="space-y-2 text-sm text-[#b0c9e8]">
              {QUICK_NAV_LINKS.map((viewId) => (
                <li key={viewId}>
                  <button
                    type="button"
                    onClick={() => go(viewId)}
                    className="hover:text-white transition-colors text-start"
                  >
                    {t.nav[viewId]}
                  </button>
                </li>
              ))}
              <li>
                <button
                  type="button"
                  onClick={onOpenFaq}
                  className="hover:text-[#5eead4] transition-colors text-start font-semibold text-[#89f5e7]"
                >
                  {t.footer.faqLink}
                </button>
              </li>
            </ul>
          </div>

          {/* Role Shortcuts */}
          <div className="md:col-span-3 space-y-3">
            <h3 className="text-sm font-bold text-white">{t.footer.portalsTitle}</h3>
            <ul className="space-y-2 text-sm text-[#b0c9e8]">
              {ROLE_PORTAL_LINKS.map((viewId) => (
                <li key={viewId}>
                  <button
                    type="button"
                    onClick={() => go(viewId)}
                    className="hover:text-white transition-colors text-start"
                  >
                    {t.nav[viewId]}
                  </button>
                </li>
              ))}
            </ul>
            <p className="text-xs text-[#8ea9cb] leading-relaxed pt-1 max-w-[40ch]">
              {t.footer.partnersDesc}
            </p>
          </div>

          {/* Support & Contact Info */}
          <div className="md:col-span-3 space-y-3.5">
            <h3 className="text-sm font-bold text-white">{t.footer.supportTitle}</h3>
            <ul className="space-y-2.5 text-sm text-[#b0c9e8]">
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#5eead4] shrink-0" />
                <span>{t.footer.supportPhoneLabel}</span>
                <span dir="ltr" className="font-bold text-white tabular-nums">
                  {t.footer.supportPhoneValue}
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#5eead4] shrink-0" />
                <span className="sr-only">{t.footer.supportEmailLabel}</span>
                <span dir="ltr" className="font-medium text-white truncate">
                  {t.footer.supportEmailValue}
                </span>
              </li>
              <li className="flex items-center gap-2.5 text-xs text-[#9bb5d4]">
                <Clock className="w-4 h-4 text-[#ffb77d] shrink-0" />
                <span className="tabular-nums">{t.footer.supportHours}</span>
              </li>
            </ul>
            <div className="pt-1 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => go('counselors')}
                className="inline-flex items-center justify-center px-3.5 py-2 rounded-lg bg-[#0d9488] hover:bg-[#006a61] text-white text-xs font-bold transition-colors whitespace-nowrap"
              >
                {t.footer.supportCta}
              </button>
              <button
                type="button"
                onClick={() => go('partners')}
                className="inline-flex items-center justify-center px-3.5 py-2 rounded-lg border border-white/20 hover:bg-white/10 text-white text-xs font-semibold transition-colors whitespace-nowrap"
              >
                {t.footer.partnersCta}
              </button>
            </div>
          </div>
        </div>

        {/* Legal & Proposal Metadata */}
        <div className="pt-6 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-3 text-xs text-[#8ea9cb]">
          <p>{t.footer.copyright}</p>
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
            <span>{t.footer.privacyNote}</span>
            <span aria-hidden="true" className="hidden sm:inline text-white/20">
              ·
            </span>
            <span>{t.footer.editionNote}</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
