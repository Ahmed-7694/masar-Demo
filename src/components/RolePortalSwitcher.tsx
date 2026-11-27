import React from 'react';
import { Building2, Compass, GraduationCap, Users } from 'lucide-react';
import { usePreferences } from '../context/PreferencesContext';
import { AppView } from '../types/platform';

interface RolePortalSwitcherProps {
  currentView: AppView;
  onNavigate: (view: AppView) => void;
}

const ROLE_PORTALS: {
  view: Extract<AppView, 'dashboard' | 'counselors' | 'parents' | 'partners'>;
  arLabel: string;
  arRole: string;
  enLabel: string;
  enRole: string;
  icon: React.ReactNode;
}[] = [
  {
    view: 'dashboard',
    arLabel: 'بوابة المستفيد',
    arRole: 'طالب · باحث · منتقل',
    enLabel: 'Beneficiary Portal',
    enRole: 'Student · Seeker · Switcher',
    icon: <GraduationCap className="w-4 h-4 shrink-0" />,
  },
  {
    view: 'counselors',
    arLabel: 'بوابة المرشد المهني',
    arRole: 'متابعة · جلسات · توصيات',
    enLabel: 'Career Counselor',
    enRole: 'Cases · Sessions · Notes',
    icon: <Compass className="w-4 h-4 shrink-0" />,
  },
  {
    view: 'parents',
    arLabel: 'بوابة أولياء الأمور',
    arRole: 'إرشاد أسري · متابعة · استشارة',
    enLabel: 'Parents & Guardians',
    enRole: 'Guides · Progress · Request',
    icon: <Users className="w-4 h-4 shrink-0" />,
  },
  {
    view: 'partners',
    arLabel: 'بوابة الشركاء والجهات',
    arRole: 'توظيف · تدريب · تمويل',
    enLabel: 'Employers & Providers',
    enRole: 'Jobs · Training · Funding',
    icon: <Building2 className="w-4 h-4 shrink-0" />,
  },
];

export const RolePortalSwitcher: React.FC<RolePortalSwitcherProps> = ({
  currentView,
  onNavigate,
}) => {
  const { language } = usePreferences();

  return (
    <section
      aria-label={language === 'en' ? 'Role Portals Switcher' : 'التبديل بين بوابات الأدوار الأربعة'}
      className="bg-white dark:bg-[#0b1b2e] border border-[#dce4ee] dark:border-[#1e3550] rounded-2xl p-2 sm:p-2.5"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-2 pb-2 sm:pb-1.5">
        <span className="text-xs font-bold text-[#0f2942] dark:text-[#cbd5e1]">
          {language === 'en'
            ? 'Switch Active Role Portal'
            : 'التبديل الفوري بين بوابات الأدوار الأربعة'}
        </span>
        <span className="text-xs text-[#43474d] dark:text-[#a8bdd6]">
          {language === 'en'
            ? 'Shared live state across assessments, recommendations, consultations & opportunities'
            : 'تحديث فوري مشترك بين التقييمات والتوصيات والاستشارات والفرص'}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
        {ROLE_PORTALS.map((item) => {
          const active = currentView === item.view;
          return (
            <button
              key={item.view}
              type="button"
              onClick={() => onNavigate(item.view)}
              aria-current={active ? 'page' : undefined}
              className={`px-3.5 py-2.5 rounded-xl text-start transition-colors flex items-center gap-3 min-h-[48px] ${
                active
                  ? 'bg-[#0f2942] dark:bg-[#0d9488] text-white'
                  : 'bg-[#f4f7fa] dark:bg-[#10243b] text-[#0f2942] dark:text-[#e2e8f0] hover:bg-[#e6ecf2] dark:hover:bg-[#173252]'
              }`}
            >
              <span
                className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                  active
                    ? 'bg-white/15 text-white'
                    : 'bg-white dark:bg-[#0b1b2e] text-[#0d9488] dark:text-[#5eead4] border border-[#dce4ee] dark:border-[#1e3550]'
                }`}
              >
                {item.icon}
              </span>
              <span className="min-w-0">
                <span className="block text-xs sm:text-sm font-bold whitespace-nowrap truncate">
                  {language === 'en' ? item.enLabel : item.arLabel}
                </span>
                <span
                  className={`block text-[11px] whitespace-nowrap truncate ${
                    active ? 'text-[#c7daf0] dark:text-white/85' : 'text-[#43474d] dark:text-[#a8bdd6]'
                  }`}
                >
                  {language === 'en' ? item.enRole : item.arRole}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
};
