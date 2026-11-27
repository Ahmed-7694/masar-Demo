import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Briefcase,
  Building2,
  Compass,
  GraduationCap,
  Layers,
  LayoutDashboard,
  ShieldCheck,
  Smartphone,
  Wrench,
} from 'lucide-react';
import { CAREERS_DATA } from '../../data/mockData';
import { usePreferences } from '../../context/PreferencesContext';
import { AppView, AudienceSegment, RiasecKey, RiasecScores } from '../../types/platform';
import {
  getTargetAudienceGroup,
  METHODOLOGY_STEPS,
  resolveDefaultTargetGroupForSegment,
  TARGET_AUDIENCE_GROUPS,
  TargetGroupId,
} from '../../utils/landing';
import { calculateCareerMatch, RIASEC_LABELS } from '../../utils/riasec';
import { AffinityRing } from '../AffinityRing';
import { FaqSection } from '../FaqSection';

interface LandingViewProps {
  audience: AudienceSegment;
  onAudienceChange: (seg: AudienceSegment) => void;
  onNavigate: (view: AppView) => void;
  onSelectCareerFromLanding: (careerId: string) => void;
  riasecScores: RiasecScores;
  hollandCode: string;
}

const TARGET_GROUP_ICONS: Record<TargetGroupId, React.ReactNode> = {
  students: <BookOpen className="w-5 h-5" />,
  job_seekers: <Briefcase className="w-5 h-5" />,
  university_students: <GraduationCap className="w-5 h-5" />,
  vocational_students: <Wrench className="w-5 h-5" />,
  military_transition: <ShieldCheck className="w-5 h-5" />,
};

const CAREER_EN_PREVIEW: Record<string, { title: string; meta: string }> = {
  'career-ai-eng': { title: 'AI & Data Engineer', meta: 'Technology & AI · Very High Demand' },
  'career-cyber-soc': { title: 'Cybersecurity & SOC Analyst', meta: 'Technology & AI · Very High Demand' },
  'career-supply-chain': { title: 'Supply Chain Operations Manager', meta: 'Logistics & Mobility · Very High Demand' },
  'career-industrial-safety': { title: 'Industrial Safety & Risk Lead', meta: 'Energy & Industry · Growing' },
  'career-product-ux': { title: 'Digital Product & UX Designer', meta: 'Digital Media & Tech · Growing' },
  'career-health-info': { title: 'Health Informatics Specialist', meta: 'Healthcare · Growing' },
  'career-renewable-eng': { title: 'Renewable Energy Engineer', meta: 'Energy & Sustainability · Very High Demand' },
  'career-fin-analyst': { title: 'Financial & Investment Analyst', meta: 'Finance & FinTech · Growing' },
  'career-career-advisor': { title: 'Career Guidance & Talent Specialist', meta: 'Human Capital · Growing' },
};

export const LandingView: React.FC<LandingViewProps> = ({
  audience,
  onAudienceChange,
  onNavigate,
  onSelectCareerFromLanding,
  riasecScores,
  hollandCode,
}) => {
  const { language, t } = usePreferences();
  const [selectedGroupId, setSelectedGroupId] = useState<TargetGroupId>(() =>
    resolveDefaultTargetGroupForSegment(audience),
  );

  const activeGroup = useMemo(
    () => getTargetAudienceGroup(selectedGroupId, language),
    [selectedGroupId, language],
  );

  // Top matched career and top 3 RIASEC bars for the live Web + Mobile preview showcase
  const { topCareer, topMatch, topDimensions } = useMemo(() => {
    const ranked = [...CAREERS_DATA]
      .map((career) => ({
        career,
        match: calculateCareerMatch(career, riasecScores),
      }))
      .sort((a, b) => b.match - a.match);

    const dims = (Object.keys(riasecScores) as RiasecKey[])
      .map((key) => ({ key, score: riasecScores[key] }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);

    return {
      topCareer: ranked[0].career,
      topMatch: ranked[0].match,
      topDimensions: dims,
    };
  }, [riasecScores]);

  const handleSelectTargetGroup = (groupId: TargetGroupId, mappedSegment: AudienceSegment) => {
    setSelectedGroupId(groupId);
    onAudienceChange(mappedSegment);
  };

  const credibilityMetrics = useMemo(
    () =>
      language === 'ar'
        ? [
            { value: '142,000+', label: 'مستفيد في التوجيه المهني', note: 'مقياس هولاند وإرشاد فردي' },
            { value: '185', label: 'مساراً مهنياً وأكاديمياً', note: 'مرتبطة ببيانات الطلب الوطني' },
            { value: '84%', label: 'نسبة المواءمة الوظيفية', note: 'خلال 90 يوماً من التأهيل' },
            { value: '5', label: 'فئات مستهدفة رئيسية', note: 'تغطية شاملة من التعليم للتوظيف' },
          ]
        : [
            { value: '142,000+', label: 'Beneficiaries Guided', note: 'RIASEC & 1-on-1 Advisory' },
            { value: '185', label: 'Classified Pathways', note: 'Mapped to live labor demand' },
            { value: '84%', label: 'Pathway Alignment Rate', note: 'Within 90 days of training' },
            { value: '5', label: 'Core Target Audiences', note: 'School through transition' },
          ],
    [language],
  );

  const placeholderModules: {
    id: string;
    stepLabel: string;
    title: string;
    desc: string;
    icon: React.ReactNode;
    primaryView: AppView;
    primaryAction: string;
    secondaryLinks?: { label: string; view: AppView }[];
  }[] =
    language === 'ar'
      ? [
          {
            id: 'engine',
            stepLabel: 'الوحدة 01 · محرك التقييم',
            title: 'محرك الاختبارات والمحاكي المهني الشامل',
            desc: 'بيئة التقييم التفاعلية الكاملة لمقياس هولاند (RIASEC)، تحليل الميول والقيم والقدرات، وإصدار التقارير.',
            icon: <Compass className="w-5 h-5 text-[#0d9488] dark:text-[#2dd4bf]" />,
            primaryView: 'assessments',
            primaryAction: 'فتح مساحة المحاكي',
          },
          {
            id: 'directory',
            stepLabel: 'الوحدة 02 · الدليل والتدريب',
            title: 'دليل المهن وتقارير العرض والطلب',
            desc: 'قاعدة بيانات المهن المصنفة، نطاقات الرواتب، معدلات النمو، وبرامج التدريب والمصادر المعرفية المرتبطة بها.',
            icon: <Layers className="w-5 h-5 text-[#0d9488] dark:text-[#2dd4bf]" />,
            primaryView: 'careers',
            primaryAction: 'فتح دليل المهن',
            secondaryLinks: [
              { label: 'برامج التدريب', view: 'training' },
              { label: 'المصادر المعرفية', view: 'resources' },
            ],
          },
          {
            id: 'portals',
            stepLabel: 'الوحدة 03 · بوابات الأدوار الأربعة',
            title: 'بوابات المستفيدين والمرشدين والأهل والشركاء',
            desc: 'بوابات متخصصة لإدارة خطة التطوير الفردية، حجز جلسات الإرشاد، متابعة أولياء الأمور، وطرح فرص الشركاء.',
            icon: <Building2 className="w-5 h-5 text-[#0d9488] dark:text-[#2dd4bf]" />,
            primaryView: 'dashboard',
            primaryAction: 'فتح لوحة المستفيد',
            secondaryLinks: [
              { label: 'المرشدون', view: 'counselors' },
              { label: 'أولياء الأمور', view: 'parents' },
              { label: 'الشركاء', view: 'partners' },
            ],
          },
        ]
      : [
          {
            id: 'engine',
            stepLabel: 'Module 01 · Assessment Engine',
            title: 'Full RIASEC Assessment & Simulator',
            desc: 'Interactive Holland inclination engine analyzing interests, work values, capabilities, and match scores.',
            icon: <Compass className="w-5 h-5 text-[#0d9488] dark:text-[#2dd4bf]" />,
            primaryView: 'assessments',
            primaryAction: 'Open Simulator View',
          },
          {
            id: 'directory',
            stepLabel: 'Module 02 · Directory & Training',
            title: 'Career Directory & Market Reports',
            desc: 'Searchable occupation taxonomy, salary benchmarks, growth forecasts, and linked qualification tracks.',
            icon: <Layers className="w-5 h-5 text-[#0d9488] dark:text-[#2dd4bf]" />,
            primaryView: 'careers',
            primaryAction: 'Open Directory View',
            secondaryLinks: [
              { label: 'Training', view: 'training' },
              { label: 'Knowledge Hub', view: 'resources' },
            ],
          },
          {
            id: 'portals',
            stepLabel: 'Module 03 · 4 Role Portals',
            title: 'Beneficiary, Counselor, Family & B2B Portals',
            desc: 'Dedicated workspaces for individual development plans, counselor sessions, parents, and employer cohorts.',
            icon: <Building2 className="w-5 h-5 text-[#0d9488] dark:text-[#2dd4bf]" />,
            primaryView: 'dashboard',
            primaryAction: 'Open Beneficiary Hub',
            secondaryLinks: [
              { label: 'Counselors', view: 'counselors' },
              { label: 'Parents', view: 'parents' },
              { label: 'Partners', view: 'partners' },
            ],
          },
        ];

  return (
    <div className="space-y-16 md:space-y-20 pb-16">
      {/* 1. HERO SECTION */}
      <section className="relative hero-navy-surface text-white overflow-hidden border-b border-[#0f2942]">
        {/* Subtle ambient lighting backdrop */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              'radial-gradient(circle at 78% 24%, rgba(13, 148, 136, 0.24), transparent 46%), radial-gradient(circle at 18% 82%, rgba(217, 119, 6, 0.14), transparent 42%)',
          }}
        />

        <div className="relative max-w-[1360px] mx-auto px-4 md:px-10 pt-12 pb-20 md:pt-16 md:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Hero Narrative & Primary / Secondary CTAs */}
            <div className="lg:col-span-6 space-y-6">
              <p className="text-xs md:text-sm font-semibold text-[#89f5e7] tracking-wide">
                {t.sections.landing.heroKicker}
              </p>

              <h1 className="text-3xl sm:text-4xl lg:text-[44px] font-bold leading-[1.28] text-white text-balance">
                {t.sections.landing.heroTitle}
              </h1>

              <p className="text-base md:text-lg text-[#d3e3f5] leading-relaxed max-w-[65ch]">
                {t.sections.landing.heroSubtitle}
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate('assessments')}
                  className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-xl bg-[#d97706] hover:bg-[#b45309] text-white font-bold text-base transition-colors shadow-[0_6px_22px_rgba(217,119,6,0.34)] whitespace-nowrap shrink-0"
                >
                  <span>{t.sections.landing.primaryCta}</span>
                  <ArrowLeft className="w-4 h-4 ltr:rotate-180" />
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('careers')}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl border border-white/25 bg-white/5 hover:bg-white/15 text-white font-semibold text-base transition-colors whitespace-nowrap shrink-0"
                >
                  <span>{t.sections.landing.secondaryCta}</span>
                </button>
              </div>

              <p className="pt-2 text-xs md:text-sm text-[#a8bdd6]">
                {t.sections.landing.heroTrustLine}
              </p>
            </div>

            {/* Clean Web + Mobile Preview Showcase with Subtle Ambient Lighting */}
            <div className="lg:col-span-6 relative">
              {/* Soft ambient halo behind dual device frame */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-4 rounded-3xl opacity-80 blur-2xl"
                style={{
                  background:
                    'radial-gradient(circle at 65% 35%, rgba(13, 148, 136, 0.30), transparent 58%), radial-gradient(circle at 25% 75%, rgba(217, 119, 6, 0.16), transparent 55%)',
                }}
              />

              <div className="relative grid grid-cols-1 sm:grid-cols-12 gap-4 items-end">
                {/* Desktop / Web Preview Window */}
                <div className="sm:col-span-8 rounded-2xl border border-white/15 bg-[#081a2d]/95 backdrop-blur-md shadow-[0_24px_48px_-16px_rgba(0,0,0,0.6)] overflow-hidden">
                  {/* Browser Chrome */}
                  <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 bg-[#051322]">
                    <div className="flex items-center gap-1.5" aria-hidden="true">
                      <span className="w-2.5 h-2.5 rounded-full bg-white/20" />
                      <span className="w-2.5 h-2.5 rounded-full bg-white/20" />
                      <span className="w-2.5 h-2.5 rounded-full bg-white/20" />
                    </div>
                    <span dir="ltr" className="text-[11px] font-medium text-[#9bb5d4] tabular-nums">
                      masar.gov.sa
                    </span>
                    <span className="text-[11px] font-semibold text-[#89f5e7]">
                      {t.sections.landing.showcaseWebTitle}
                    </span>
                  </div>

                  {/* Web Screen Body */}
                  <div className="p-5 space-y-5">
                    <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-4">
                      <div className="min-w-0">
                        <div className="text-xs text-[#9bb5d4]">
                          {language === 'ar'
                            ? 'المسار الأكثر توافقاً مع بصمتك'
                            : 'Highest Matched Career Track'}
                        </div>
                        <div className="text-base font-bold text-white mt-0.5 leading-snug">
                          {language === 'en'
                            ? (CAREER_EN_PREVIEW[topCareer.id]?.title ?? topCareer.title)
                            : topCareer.title}
                        </div>
                        <div className="text-xs text-[#a8bdd6] mt-1">
                          {language === 'en'
                            ? (CAREER_EN_PREVIEW[topCareer.id]?.meta ??
                              `${topCareer.sector} · ${topCareer.demandLevel}`)
                            : `${topCareer.sector} · ${topCareer.demandLevel}`}
                        </div>
                      </div>
                      <div className="shrink-0 flex items-center gap-2.5">
                        <div className="text-end">
                          <div className="text-[11px] text-[#9bb5d4]">
                            {language === 'ar' ? 'رمز هولاند' : 'Holland Code'}
                          </div>
                          <div dir="ltr" className="text-sm font-bold text-[#ffb77d] tabular-nums">
                            {hollandCode}
                          </div>
                        </div>
                        <AffinityRing percentage={topMatch} size={56} />
                      </div>
                    </div>

                    {/* Top 3 RIASEC Bars */}
                    <div className="space-y-2.5">
                      {topDimensions.map((dim) => (
                        <div key={dim.key} className="space-y-1">
                          <div className="flex items-center justify-between text-xs gap-2">
                            <span className="text-[#d3e3f5] font-medium truncate">
                              {language === 'ar'
                                ? RIASEC_LABELS[dim.key].ar
                                : RIASEC_LABELS[dim.key].en}
                            </span>
                            <span dir="ltr" className="font-bold text-[#89f5e7] tabular-nums shrink-0">
                              {dim.score}%
                            </span>
                          </div>
                          <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-gradient-to-l from-[#0d9488] to-[#5eead4]"
                              style={{ width: `${dim.score}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="pt-2 flex flex-wrap items-center justify-between gap-2 border-t border-white/10">
                      <button
                        type="button"
                        onClick={() => onSelectCareerFromLanding(topCareer.id)}
                        className="text-xs font-semibold text-[#d3e3f5] hover:text-white transition-colors"
                      >
                        {language === 'ar' ? 'تفاصيل المسار' : 'Career Details'}
                      </button>
                      <button
                        type="button"
                        onClick={() => onNavigate('dashboard')}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#89f5e7] hover:text-white transition-colors"
                      >
                        <LayoutDashboard className="w-3.5 h-3.5" />
                        <span>{t.sections.landing.showcaseAction}</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Mobile Companion Preview Frame */}
                <div className="sm:col-span-4 rounded-2xl border border-white/20 bg-[#051220]/95 backdrop-blur-md p-4 shadow-[0_20px_42px_rgba(0,0,0,0.6)] space-y-3.5">
                  <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                      <Smartphone className="w-3.5 h-3.5 text-[#5eead4]" />
                      <span>{t.sections.landing.showcaseMobileTitle}</span>
                    </div>
                    <span dir="ltr" className="text-[11px] font-bold text-[#ffb77d] tabular-nums">
                      84%
                    </span>
                  </div>

                  <div className="space-y-1">
                    <div className="text-[11px] text-[#9bb5d4]">
                      {t.sections.landing.showcaseMobileSub}
                    </div>
                    <div className="text-xs font-semibold text-white leading-snug">
                      {language === 'ar'
                        ? 'جلسة الإرشاد القادمة · اليوم 4:30 م'
                        : 'Counselor Session · 4:30 PM'}
                    </div>
                  </div>

                  <div className="pt-1 border-t border-white/10 space-y-2.5">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-[#9bb5d4]">
                        {language === 'ar' ? 'خطة التطوير' : 'IDP Progress'}
                      </span>
                      <span dir="ltr" className="font-bold text-[#5eead4] tabular-nums">
                        3 / 4
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onNavigate('assessments')}
                      className="w-full py-2 px-3 rounded-lg bg-[#0d9488] hover:bg-[#006a61] text-white text-xs font-bold transition-colors text-center"
                    >
                      {language === 'ar' ? 'متابعة التقييم' : 'Continue Quiz'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. TARGET AUDIENCES & CREDIBILITY STRIP */}
      <section className="max-w-[1360px] mx-auto px-4 md:px-10 space-y-10">
        {/* Credibility Key Metrics Strip */}
        <div className="card-elevated rounded-2xl p-6 md:p-7 -mt-12 relative z-10">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-0 lg:divide-x lg:divide-x-reverse divide-[#dce4ee] dark:divide-[#1e3550]">
            {credibilityMetrics.map((metric, idx) => (
              <div
                key={metric.label}
                className={idx === 0 ? 'lg:pe-6' : 'lg:px-6'}
              >
                <div
                  dir="ltr"
                  className="inline-block text-2xl md:text-3xl font-bold text-[#0f2942] dark:text-white tabular-nums"
                >
                  {metric.value}
                </div>
                <div className="text-sm font-bold text-[#006a61] dark:text-[#5eead4] mt-1">
                  {metric.label}
                </div>
                <div className="text-xs text-[#43474d] dark:text-[#a8bdd6] mt-0.5">
                  {metric.note}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 5 Target Audiences Strip */}
        <div className="space-y-6">
          <div className="space-y-2">
            <p className="text-xs font-bold text-[#006a61] dark:text-[#5eead4]">
              {t.sections.landing.audiencesKicker}
            </p>
            <h2 className="text-2xl md:text-3xl font-bold text-[#001428] dark:text-white text-balance">
              {t.sections.landing.audiencesTitle}
            </h2>
            <p className="text-base text-[#43474d] dark:text-[#a8bdd6] max-w-[65ch]">
              {t.sections.landing.audiencesSubtitle}
            </p>
          </div>

          <div
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4"
            role="group"
            aria-label={t.sections.landing.audiencesKicker}
          >
            {TARGET_AUDIENCE_GROUPS.map((group) => {
              const isSelected = group.id === selectedGroupId;
              const copy = group[language];
              return (
                <button
                  key={group.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => handleSelectTargetGroup(group.id, group.mappedSegment)}
                  className={`text-start rounded-2xl p-5 flex flex-col justify-between gap-4 border transition-all duration-150 ${
                    isSelected
                      ? 'bg-[#0f2942] text-white border-[#0f2942] dark:bg-[#133252] dark:border-[#2dd4bf]/60 shadow-[0_10px_24px_-8px_rgba(15,41,66,0.32)]'
                      : 'card-elevated card-interactive text-[#001428] dark:text-white'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`w-9 h-9 rounded-lg flex items-center justify-center ${
                          isSelected
                            ? 'bg-white/10 text-[#5eead4]'
                            : 'bg-[#0d9488]/10 dark:bg-[#0d9488]/20 text-[#0d9488] dark:text-[#5eead4]'
                        }`}
                      >
                        {TARGET_GROUP_ICONS[group.id]}
                      </span>
                      <span
                        dir="ltr"
                        className={`text-sm font-bold tabular-nums ${
                          isSelected ? 'text-[#ffb77d]' : 'text-[#006a61] dark:text-[#5eead4]'
                        }`}
                      >
                        {group.metricValue}
                      </span>
                    </div>

                    <h3 className="text-base font-bold leading-snug">{copy.label}</h3>
                  </div>

                  <div
                    className={`text-xs leading-relaxed ${
                      isSelected ? 'text-[#c7daf0]' : 'text-[#43474d] dark:text-[#a8bdd6]'
                    }`}
                  >
                    {copy.metricLabel}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Selected Target Group Outcome Detail Bar */}
          <div className="card-elevated rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-1.5 max-w-[65ch]">
              <div className="text-xs font-semibold text-[#006a61] dark:text-[#5eead4]">
                {t.sections.landing.recommendedPathLabel} {activeGroup.localized.label}
              </div>
              <div className="text-lg font-bold text-[#001428] dark:text-white">
                {activeGroup.localized.recommendedPath}
              </div>
              <p className="text-sm text-[#43474d] dark:text-[#a8bdd6] leading-relaxed">
                {activeGroup.localized.summary}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onNavigate(activeGroup.recommendedView)}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#0f2942] dark:bg-[#0d9488] hover:bg-[#1b3b5d] dark:hover:bg-[#006a61] text-white text-sm font-bold transition-colors whitespace-nowrap shrink-0"
            >
              <span>{activeGroup.localized.ctaLabel}</span>
              <ArrowLeft className="w-4 h-4 ltr:rotate-180" />
            </button>
          </div>
        </div>
      </section>

      {/* 3. 4-STEP METHODOLOGY ("كيف تعمل المنصة") */}
      <section className="bg-[#eef2f6]/80 dark:bg-[#0b1b2e] border-y border-[#dce4ee] dark:border-[#1e3550] py-16 md:py-20 transition-colors duration-200">
        <div className="max-w-[1360px] mx-auto px-4 md:px-10 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2">
              <p className="text-xs font-bold text-[#006a61] dark:text-[#5eead4]">
                {t.sections.landing.methodologyKicker}
              </p>
              <h2 className="text-2xl md:text-3xl font-bold text-[#001428] dark:text-white text-balance">
                {t.sections.landing.methodologyTitle}
              </h2>
              <p className="text-base text-[#43474d] dark:text-[#a8bdd6] max-w-[65ch]">
                {t.sections.landing.methodologySubtitle}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('assessments')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#d97706] hover:bg-[#b45309] text-white text-sm font-bold transition-colors whitespace-nowrap shrink-0 self-start md:self-auto"
            >
              <span>{t.sections.landing.primaryCta}</span>
              <ArrowLeft className="w-4 h-4 ltr:rotate-180" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {METHODOLOGY_STEPS.map((step, index) => {
              const copy = step[language];
              const isLast = index === METHODOLOGY_STEPS.length - 1;
              return (
                <div key={step.number} className="relative flex flex-col">
                  <div className="card-elevated rounded-2xl p-6 md:p-7 flex-1 flex flex-col justify-between space-y-5">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-2xl font-bold text-[#0d9488] dark:text-[#5eead4] tabular-nums">
                          {step.number}
                        </span>
                        {!isLast && (
                          <span
                            aria-hidden="true"
                            className="hidden lg:inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#f4f7fa] dark:bg-[#071321] border border-[#dce4ee] dark:border-[#1e3550] text-[#0f2942] dark:text-[#a8bdd6]"
                          >
                            <ArrowLeft className="w-4 h-4 ltr:rotate-180" />
                          </span>
                        )}
                      </div>

                      <h3 className="text-lg font-bold text-[#001428] dark:text-white leading-snug">
                        {copy.title}
                      </h3>

                      <p className="text-sm text-[#43474d] dark:text-[#a8bdd6] leading-relaxed max-w-[65ch]">
                        {copy.description}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-[#eef2f6] dark:border-[#1e3550]">
                      <button
                        type="button"
                        onClick={() => onNavigate(step.targetView)}
                        className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0f2942] dark:text-[#e2e8f0] hover:text-[#0d9488] dark:hover:text-[#5eead4] transition-colors"
                      >
                        <span>{copy.actionLabel}</span>
                        <ArrowLeft className="w-4 h-4 ltr:rotate-180" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. STRUCTURED PLACEHOLDERS FOR UPCOMING STEPS (ASSESSMENT ENGINE, DIRECTORY & ROLE PORTALS) */}
      <section className="max-w-[1360px] mx-auto px-4 md:px-10 space-y-8">
        <div className="space-y-2 border-b border-[#dce4ee] dark:border-[#1e3550] pb-6">
          <p className="text-xs font-bold text-[#006a61] dark:text-[#5eead4]">
            {t.sections.landing.placeholdersKicker}
          </p>
          <h2 className="text-2xl md:text-3xl font-bold text-[#001428] dark:text-white text-balance">
            {t.sections.landing.placeholdersTitle}
          </h2>
          <p className="text-base text-[#43474d] dark:text-[#a8bdd6] max-w-[65ch]">
            {t.sections.landing.placeholdersSubtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {placeholderModules.map((mod) => (
            <div
              key={mod.id}
              className="card-elevated rounded-2xl p-6 md:p-7 flex flex-col justify-between space-y-5"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs font-semibold text-[#43474d] dark:text-[#a8bdd6]">
                    {mod.stepLabel}
                  </span>
                  <div className="w-10 h-10 rounded-xl bg-[#0d9488]/10 dark:bg-[#0d9488]/20 flex items-center justify-center">
                    {mod.icon}
                  </div>
                </div>

                <h3 className="text-lg font-bold text-[#001428] dark:text-white leading-snug">
                  {mod.title}
                </h3>

                <p className="text-sm text-[#43474d] dark:text-[#a8bdd6] leading-relaxed max-w-[65ch]">
                  {mod.desc}
                </p>
              </div>

              <div className="pt-4 border-t border-[#eef2f6] dark:border-[#1e3550] flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate(mod.primaryView)}
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-[#006a61] dark:text-[#5eead4] hover:text-[#0f2942] dark:hover:text-white transition-colors"
                >
                  <span>{mod.primaryAction}</span>
                  <ArrowLeft className="w-4 h-4 ltr:rotate-180" />
                </button>

                {mod.secondaryLinks && (
                  <div className="flex flex-wrap items-center gap-3">
                    {mod.secondaryLinks.map((sub) => (
                      <button
                        key={sub.view}
                        type="button"
                        onClick={() => onNavigate(sub.view)}
                        className="text-xs font-semibold text-[#43474d] dark:text-[#a8bdd6] hover:text-[#0d9488] dark:hover:text-[#5eead4] transition-colors"
                      >
                        {sub.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. INTERACTIVE FAQ ACCORDION */}
      <FaqSection onNavigate={onNavigate} />
    </div>
  );
};
