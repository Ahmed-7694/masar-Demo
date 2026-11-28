import React, { useMemo, useState } from 'react';
import {
  Award,
  BarChart3,
  Bookmark,
  BookOpen,
  Briefcase,
  Check,
  CheckCircle2,
  Pause,
  Play,
  Plus,
  Search,
  Video,
  Wrench,
  X,
} from 'lucide-react';
import {
  KNOWLEDGE_RESOURCES_DATA,
  VOCATIONAL_QUALIFICATION_LEVELS,
} from '../../data/mockData';
import { getLocalizedResource, getLocalizedVocationalLevel } from '../../data/enCatalog';
import {
  AppView,
  DevelopmentStep,
  KnowledgeHubFilter,
  KnowledgeResourceItem,
  KnowledgeResourceTab,
} from '../../types/platform';
import { filterKnowledgeHub } from '../../utils/catalog';
import { usePreferences } from '../../context/PreferencesContext';

interface ResourcesViewProps {
  activeTab: KnowledgeResourceTab;
  onTabChange: (tab: KnowledgeResourceTab) => void;
  savedResourceIds: string[];
  onToggleSaveResource: (resourceId: string) => void;
  onAddIdpStep: (title: string, category: DevelopmentStep['category']) => void;
  onNavigate: (view: AppView) => void;
}

const RESOURCE_TABS: {
  id: KnowledgeHubFilter;
  ar: { label: string; subtitle: string };
  en: { label: string; subtitle: string };
  icon: React.ReactNode;
}[] = [
  {
    id: 'all',
    ar: { label: 'جميع المصادر', subtitle: 'بحث موحد في كل الأقسام' },
    en: { label: 'All Resources', subtitle: 'Unified cross-hub search' },
    icon: <BookOpen className="w-4 h-4" />,
  },
  {
    id: 'tvet',
    ar: { label: 'التدريب المهني والمستويات', subtitle: 'TVET والمستويات المهنية' },
    en: { label: 'TVET & Levels', subtitle: 'Vocational NQF Pathways' },
    icon: <Wrench className="w-4 h-4" />,
  },
  {
    id: 'video',
    ar: { label: 'مكتبة الفيديو', subtitle: 'شروحات ولقاءات الخبراء' },
    en: { label: 'Video Library', subtitle: 'Walkthroughs & Spotlights' },
    icon: <Video className="w-4 h-4" />,
  },
  {
    id: 'scholarships',
    ar: { label: 'المنح الدراسية', subtitle: 'شروط الأهلية والمواعيد' },
    en: { label: 'Scholarships', subtitle: 'Eligibility & Deadlines' },
    icon: <Award className="w-4 h-4" />,
  },
  {
    id: 'self_learning',
    ar: { label: 'مواد التعلم الذاتي', subtitle: 'وحدات مرنة وشهادات' },
    en: { label: 'Self-Learning', subtitle: 'Self-Paced & Certs' },
    icon: <BookOpen className="w-4 h-4" />,
  },
  {
    id: 'labor_stats',
    ar: { label: 'دراسات وإحصائيات السوق', subtitle: 'مؤشرات النمو والطلب' },
    en: { label: 'Market Studies', subtitle: 'Growth & Demand Stats' },
    icon: <BarChart3 className="w-4 h-4" />,
  },
];

const VOCATIONAL_LEVEL_FILTERS = ['الكل', 'NQF-3', 'NQF-4', 'NQF-5'];

export const ResourcesView: React.FC<ResourcesViewProps> = ({
  activeTab,
  onTabChange,
  savedResourceIds,
  onToggleSaveResource,
  onAddIdpStep,
  onNavigate,
}) => {
  const { t, language } = usePreferences();
  const [hubCategory, setHubCategory] = useState<KnowledgeHubFilter>(activeTab);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedVocLevel, setSelectedVocLevel] = useState('الكل');
  const [selectedResource, setSelectedResource] = useState<KnowledgeResourceItem | null>(null);
  const [activeChapterIdx, setActiveChapterIdx] = useState(0);
  const [isVideoPlaying, setIsVideoPlaying] = useState(true);
  const [completedModuleIds, setCompletedModuleIds] = useState<string[]>(['res-self-1']);
  const [bannerMessage, setBannerMessage] = useState<string | null>(null);

  // Sync external tab changes when navigated from Landing / Parents / Training / Careers
  const [lastPropTab, setLastPropTab] = useState<KnowledgeResourceTab>(activeTab);
  if (activeTab !== lastPropTab) {
    setLastPropTab(activeTab);
    setHubCategory(activeTab);
    setSelectedVocLevel('الكل');
  }

  const filteredItems = useMemo(
    () =>
      filterKnowledgeHub(KNOWLEDGE_RESOURCES_DATA, hubCategory, searchQuery, selectedVocLevel, language),
    [hubCategory, searchQuery, selectedVocLevel, language],
  );

  const currentTabMeta =
    RESOURCE_TABS.find((tab) => tab.id === hubCategory) ?? RESOURCE_TABS[0];

  const localizedSelectedResource = useMemo(
    () => (selectedResource ? getLocalizedResource(selectedResource, language) : null),
    [selectedResource, language],
  );

  const handleSelectCategory = (category: KnowledgeHubFilter) => {
    setHubCategory(category);
    setSelectedVocLevel('الكل');
    if (category !== 'all') {
      onTabChange(category);
    }
  };

  const handleAddToIdp = (item: KnowledgeResourceItem) => {
    const category: DevelopmentStep['category'] =
      item.tab === 'tvet' || item.tab === 'self_learning' ? 'تأهيل' : 'تقييم';
    const loc = getLocalizedResource(item, language);
    onAddIdpStep(
      language === 'en' ? `Review resource: ${loc.title}` : `متابعة المصدر المعرفي: ${loc.title}`,
      category,
    );
    setBannerMessage(
      language === 'en'
        ? `Added "${loc.title}" to your Individual Development Plan in the Beneficiary Hub.`
        : `تمت إضافة «${loc.title}» إلى خطة التطوير الفردية في لوحة المستفيد.`,
    );
  };

  const handleToggleModuleComplete = (moduleId: string) => {
    setCompletedModuleIds((prev) =>
      prev.includes(moduleId) ? prev.filter((id) => id !== moduleId) : [...prev, moduleId],
    );
  };

  return (
    <div className="max-w-[1360px] mx-auto px-4 md:px-10 py-12 space-y-10">
      {/* Page Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#dce4ee] dark:border-[#1e3550] pb-7">
        <div className="space-y-2">
          <div className="text-xs font-bold text-[#006a61] dark:text-[#5eead4]">
            {t.sections.resources.kicker}
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-[#001428] dark:text-white leading-tight text-balance">
            {t.sections.resources.title}
          </h1>
          <p className="text-base text-[#43474d] dark:text-[#a8bdd6] max-w-[65ch]">
            {t.sections.resources.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('careers')}
            className="inline-flex items-center gap-2 px-4 py-3 rounded-xl border border-[#dce4ee] dark:border-[#1e3550] bg-white dark:bg-[#10243b] text-xs font-bold text-[#0f2942] dark:text-[#e2e8f0] hover:border-[#0d9488] transition-colors whitespace-nowrap shrink-0"
          >
            <Briefcase className="w-4 h-4 text-[#0d9488] dark:text-[#2dd4bf]" />
            <span>
              {language === 'en' ? 'Careers & Majors Directory' : 'وصف المهن والتخصصات'}
            </span>
          </button>

          <div className="flex items-center gap-3 text-sm card-elevated rounded-xl px-5 py-3 shrink-0">
            <Bookmark className="w-4 h-4 text-[#d97706] dark:text-[#ffb77d]" />
            <span className="text-[#43474d] dark:text-[#a8bdd6]">
              {t.sections.resources.savedLabel}{' '}
              <strong className="text-[#001428] dark:text-white tabular-nums">
                {savedResourceIds.length}
              </strong>
            </span>
          </div>
        </div>
      </div>

      {/* Confirmation Banner */}
      {bannerMessage && (
        <div
          role="status"
          className="bg-[#059669]/10 dark:bg-[#059669]/20 border border-[#059669]/30 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
        >
          <div className="flex items-center gap-2.5 text-sm font-bold text-[#006a61] dark:text-[#5eead4]">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <span>{bannerMessage}</span>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="px-4 py-1.5 rounded-lg bg-[#006a61] text-white text-xs font-bold hover:bg-[#005049]"
            >
              {language === 'en' ? 'Open Beneficiary Hub' : 'فتح لوحة المستفيد'}
            </button>
            <button
              type="button"
              onClick={() => setBannerMessage(null)}
              aria-label={language === 'en' ? 'Dismiss alert' : 'إخفاء التنبيه'}
              className="text-[#43474d] dark:text-[#a8bdd6] hover:text-[#001428] dark:hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* 6 Knowledge Hub Category Tabs */}
      <div
        role="tablist"
        aria-label={language === 'en' ? 'Knowledge Hub categories' : 'تبويبات المصادر المعرفية'}
        className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3"
      >
        {RESOURCE_TABS.map((tab) => {
          const active = hubCategory === tab.id;
          const copy = tab[language];
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => handleSelectCategory(tab.id)}
              className={`rtl:text-right ltr:text-left p-3.5 rounded-2xl border transition-all flex items-start gap-2.5 ${
                active
                  ? 'bg-[#0f2942] dark:bg-[#0d9488] border-[#0f2942] dark:border-[#0d9488] text-white shadow-[0_8px_20px_-6px_rgba(15,41,66,0.28)]'
                  : 'bg-white dark:bg-[#10243b] border-[#dce4ee] dark:border-[#1e3550] text-[#001428] dark:text-white hover:border-[#0d9488]'
              }`}
            >
              <span
                className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                  active
                    ? 'bg-[#0d9488] dark:bg-[#001428]/35 text-white'
                    : 'bg-[#0d9488]/10 dark:bg-[#0d9488]/20 text-[#006a61] dark:text-[#5eead4]'
                }`}
              >
                {tab.icon}
              </span>
              <span className="min-w-0 space-y-0.5">
                <span className="block text-xs font-bold leading-snug">{copy.label}</span>
                <span
                  className={`block text-[11px] truncate ${
                    active
                      ? 'text-[#c7daf0] dark:text-[#e6fffb]'
                      : 'text-[#43474d] dark:text-[#a8bdd6]'
                  }`}
                >
                  {copy.subtitle}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {/* Search & Filter Toolbar */}
      <div className="card-elevated rounded-2xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          <div className="relative flex-1">
            <label htmlFor="resources-search" className="sr-only">
              {language === 'en'
                ? `Search in ${currentTabMeta.en.label}`
                : `ابحث في ${currentTabMeta.ar.label}`}
            </label>
            <input
              id="resources-search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                language === 'en'
                  ? `Search ${currentTabMeta.en.label} by title, provider, skill, or field...`
                  : `ابحث في ${currentTabMeta.ar.label} حسب العنوان، الجهة، المهارة، أو التخصص...`
              }
              className="w-full h-12 ps-4 pe-10 rounded-xl border border-[#dce4ee] dark:border-[#1e3550] bg-[#f4f7fa] dark:bg-[#0b1b2e] text-sm text-[#181c1e] dark:text-[#f1f5f9] placeholder:text-[#64748b] dark:placeholder:text-[#7a92ae] focus:outline-none focus:border-[#0d9488]"
            />
            <Search className="w-4 h-4 text-[#43474d] dark:text-[#a8bdd6] absolute end-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
          <div className="text-xs font-semibold text-[#43474d] dark:text-[#a8bdd6] shrink-0">
            {language === 'en' ? 'Showing: ' : 'النتائج المعروضة: '}
            <strong className="text-[#001428] dark:text-white tabular-nums">
              {filteredItems.length}
            </strong>
          </div>
        </div>

        {/* TVET Vocational Level Filter Bar */}
        {hubCategory === 'tvet' && (
          <div className="pt-3 border-t border-[#ebeef1] dark:border-[#1e3550] flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs font-semibold text-[#0f2942] dark:text-[#cbd5e1]">
              {language === 'en'
                ? 'Filter by National Qualification Level:'
                : 'تصفية حسب المستوى المهني الوطني:'}
            </span>
            <div className="flex flex-wrap gap-2">
              {VOCATIONAL_LEVEL_FILTERS.map((level) => {
                const active = selectedVocLevel === level;
                return (
                  <button
                    key={level}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedVocLevel(level)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                      active
                        ? 'bg-[#0d9488] text-white'
                        : 'bg-[#f4f7fa] dark:bg-[#0b1b2e] border border-[#dce4ee] dark:border-[#1e3550] text-[#0f2942] dark:text-[#cbd5e1] hover:border-[#0d9488]'
                    }`}
                  >
                    {level === 'الكل'
                      ? language === 'en'
                        ? 'All Levels'
                        : 'جميع المستويات'
                      : language === 'en'
                        ? `Level ${level}`
                        : `المستوى ${level}`}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* TVET Vocational Qualification Levels Framework (Visible in TVET tab) */}
      {hubCategory === 'tvet' && (
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <h2 className="text-xl font-bold text-[#001428] dark:text-white">
                {language === 'en'
                  ? 'National Technical & Vocational Qualification Framework (TVET)'
                  : 'سلم المستويات المهنية والتقنية المعتمدة (TVET)'}
              </h2>
              <p className="text-sm text-[#43474d] dark:text-[#a8bdd6]">
                {language === 'en'
                  ? 'Progression from foundational competency certificates through applied technical diplomas and leadership equivalency.'
                  : 'التدرج المهني من شهادة الكفاءة التأسيسية حتى الدبلوم التقني التطبيقي والمعادلة القيادية.'}
              </p>
            </div>
            <span className="md:hidden text-xs text-[#43474d] dark:text-[#a8bdd6]">
              {language === 'en' ? 'Swipe horizontally for levels' : 'اسحب أفقياً لاستعراض المستويات'}
            </span>
          </div>

          <div className="mobile-snap-row md:grid md:grid-cols-2 lg:grid-cols-4 md:gap-4">
            {VOCATIONAL_QUALIFICATION_LEVELS.map((rawLevel) => {
              const level = getLocalizedVocationalLevel(rawLevel, language);
              return (
                <article
                  key={level.id}
                  className="mobile-snap-card card-elevated rounded-2xl p-5 flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs font-bold text-[#006a61] dark:text-[#5eead4]">
                      <span className="tabular-nums">
                        {language === 'en' ? `Level ${level.levelNumber}` : `المستوى ${level.levelNumber}`}
                      </span>
                      <span className="tabular-nums text-[#0f2942] dark:text-[#cbd5e1]">{level.code}</span>
                    </div>
                    <h3 className="text-sm font-bold text-[#001428] dark:text-white leading-snug">
                      {level.title}
                    </h3>
                    <div className="text-xs text-[#43474d] dark:text-[#a8bdd6]">
                      {language === 'en' ? 'Duration: ' : 'المدة: '}
                      <strong className="text-[#001428] dark:text-white tabular-nums">{level.duration}</strong>
                    </div>
                    <div className="text-xs text-[#43474d] dark:text-[#a8bdd6]">
                      {language === 'en' ? 'Entry Requirement: ' : 'متطلب القبول: '}
                      {level.entryRequirement}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[#eef2f6] dark:border-[#1e3550] space-y-1.5 text-xs">
                    <div className="font-semibold text-[#0f2942] dark:text-[#e2e8f0]">
                      {language === 'en' ? 'Career Outcomes:' : 'المخرجات الوظيفية:'}
                    </div>
                    <div className="text-[#43474d] dark:text-[#a8bdd6] leading-relaxed">
                      {level.careerOutcomes.join(' · ')}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* Resource Cards Grid (with Mobile Horizontal Scroll-Snap) */}
      {filteredItems.length === 0 ? (
        <div className="card-elevated rounded-2xl p-12 text-center space-y-4">
          <p className="text-lg font-bold text-[#001428] dark:text-white">
            {language === 'en'
              ? `No resources matched your query inside "${currentTabMeta.en.label}"`
              : `لا توجد نتائج مطابقة لكلمة البحث داخل تبويب «${currentTabMeta.ar.label}»`}
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedVocLevel('الكل');
            }}
            className="px-5 py-2.5 rounded-xl bg-[#0d9488] text-white text-sm font-bold"
          >
            {language === 'en' ? 'Show All Tab Resources' : 'إظهار كافة المصادر في التبويب'}
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="md:hidden text-xs font-medium text-[#43474d] dark:text-[#a8bdd6]">
            {language === 'en'
              ? 'Swipe horizontally to browse resources'
              : 'اسحب أفقياً لاستعراض المصادر والبطاقات'}
          </div>
          <div className="mobile-snap-row md:grid md:grid-cols-2 lg:grid-cols-3 md:gap-6">
            {filteredItems.map((rawItem) => {
              const item = getLocalizedResource(rawItem, language);
              const isSaved = savedResourceIds.includes(item.id);
              const isVideo = item.tab === 'video';
              const isStat = item.tab === 'labor_stats';
              const isSelfLearning = item.tab === 'self_learning';
              const isModuleDone = completedModuleIds.includes(item.id);

              return (
                <article
                  key={item.id}
                  className="mobile-snap-card card-elevated card-interactive rounded-2xl overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    {/* Clean Navy Cover Banner for Video Items */}
                    {isVideo && (
                      <div className="relative h-40 hero-navy-surface p-5 flex flex-col justify-between text-white">
                        <div className="flex items-center justify-between text-[11px] font-bold">
                          <span className="text-[#89f5e7]">{item.levelOrFormat}</span>
                          <span className="tabular-nums text-[#ffb77d]">{item.durationOrDeadline}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setActiveChapterIdx(0);
                            setIsVideoPlaying(true);
                            setSelectedResource(rawItem);
                          }}
                          aria-label={
                            language === 'en' ? `Play video ${item.title}` : `تشغيل فيديو ${item.title}`
                          }
                          className="w-12 h-12 mx-auto rounded-full bg-[#d97706] hover:bg-[#b45309] text-white flex items-center justify-center shadow-lg transition-transform hover:scale-105"
                        >
                          <Play className="w-5 h-5 fill-current" />
                        </button>
                        <div className="text-[11px] text-[#c7daf0]">{item.provider}</div>
                      </div>
                    )}

                    <div className="p-6 space-y-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="text-xs font-bold text-[#006a61] dark:text-[#5eead4]">
                          {item.badge}
                          {item.vocationalLevelCode ? ` · ${item.vocationalLevelCode}` : ''}
                        </div>
                        <button
                          type="button"
                          onClick={() => onToggleSaveResource(item.id)}
                          aria-pressed={isSaved}
                          aria-label={
                            isSaved
                              ? language === 'en'
                                ? `Remove ${item.title} from saved`
                                : `إزالة ${item.title} من المحفوظات`
                              : language === 'en'
                                ? `Save ${item.title}`
                                : `حفظ ${item.title}`
                          }
                          className={`px-2.5 py-1 rounded-lg border text-xs font-bold transition-colors shrink-0 ${
                            isSaved
                              ? 'bg-[#d97706]/12 dark:bg-[#d97706]/25 border-[#d97706] text-[#b45309] dark:text-[#ffb77d]'
                              : 'border-[#dce4ee] dark:border-[#1e3550] text-[#43474d] dark:text-[#a8bdd6] hover:text-[#001428] dark:hover:text-white'
                          }`}
                        >
                          {isSaved
                            ? language === 'en'
                              ? 'Saved ✓'
                              : 'محفوظ ✓'
                            : language === 'en'
                              ? 'Save'
                              : 'حفظ'}
                        </button>
                      </div>

                      <div className="space-y-1.5">
                        {!isVideo && (
                          <div className="text-xs font-semibold text-[#0f2942] dark:text-[#8eb2d9]">
                            {item.provider}
                          </div>
                        )}
                        <h2 className="text-lg font-bold text-[#001428] dark:text-white leading-snug">
                          {item.title}
                        </h2>
                      </div>

                      <p className="text-sm text-[#43474d] dark:text-[#a8bdd6] leading-relaxed">
                        {item.summary}
                      </p>

                      {/* Inline Quantitative Bar Chart for Labor Market Stats */}
                      {isStat && item.chartData && (
                        <div className="p-3.5 rounded-xl bg-[#f4f7fa] dark:bg-[#0b1b2e] border border-[#dce4ee]/80 dark:border-[#1e3550] space-y-2.5">
                          <div className="flex items-center justify-between text-xs border-b border-[#dce4ee] dark:border-[#1e3550] pb-2">
                            <span className="text-[#43474d] dark:text-[#a8bdd6]">{item.keyStatLabel}</span>
                            <span className="text-base font-bold text-[#b45309] dark:text-[#ffb77d] tabular-nums">
                              {item.keyStatValue}
                            </span>
                          </div>
                          <div className="space-y-2">
                            {item.chartData.map((row) => (
                              <div key={row.label} className="space-y-1">
                                <div className="flex items-center justify-between text-[11px]">
                                  <span className="text-[#181c1e] dark:text-[#e2e8f0] font-medium">
                                    {row.label}
                                  </span>
                                  <span className="font-bold text-[#006a61] dark:text-[#5eead4] tabular-nums">
                                    {row.value}%
                                  </span>
                                </div>
                                <div className="h-1.5 rounded-full bg-[#dce4ee] dark:bg-[#1e3550] overflow-hidden">
                                  <div
                                    className="h-full rounded-full bg-[#0d9488]"
                                    style={{ width: `${Math.min(100, row.value)}%` }}
                                  />
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Standard Structured Metadata Grid */}
                      {!isStat && (
                        <div className="grid grid-cols-2 gap-3 p-3.5 rounded-xl bg-[#f4f7fa] dark:bg-[#0b1b2e] border border-[#dce4ee]/80 dark:border-[#1e3550] text-xs">
                          <div>
                            <div className="text-[#43474d] dark:text-[#a8bdd6]">
                              {language === 'en' ? 'Format / Level' : 'النمط / الدرجة'}
                            </div>
                            <div className="font-bold text-[#001428] dark:text-white mt-0.5">
                              {item.levelOrFormat}
                            </div>
                          </div>
                          <div>
                            <div className="text-[#43474d] dark:text-[#a8bdd6]">
                              {language === 'en' ? 'Coverage / Cost' : 'التغطية / التكلفة'}
                            </div>
                            <div className="font-bold text-[#006a61] dark:text-[#5eead4] mt-0.5 tabular-nums">
                              {item.coverageOrCost}
                            </div>
                          </div>
                          <div className="col-span-2 pt-1.5 border-t border-[#dce4ee]/60 dark:border-[#1e3550] flex items-center justify-between gap-2">
                            <span className="text-[#43474d] dark:text-[#a8bdd6]">
                              {language === 'en' ? 'Deadline / Duration:' : 'الموعد / المدة:'}
                            </span>
                            <span className="font-bold text-[#b45309] dark:text-[#ffb77d] tabular-nums">
                              {item.durationOrDeadline}
                            </span>
                          </div>
                          {item.eligibilitySummary && (
                            <div className="col-span-2 pt-1.5 border-t border-[#dce4ee]/60 dark:border-[#1e3550]">
                              <span className="font-semibold text-[#0f2942] dark:text-[#cbd5e1]">
                                {language === 'en' ? 'Eligibility: ' : 'الأهلية: '}
                              </span>
                              <span className="text-[#43474d] dark:text-[#a8bdd6]">
                                {item.eligibilitySummary}
                              </span>
                            </div>
                          )}
                        </div>
                      )}

                      <ul className="space-y-1.5 text-xs text-[#43474d] dark:text-[#a8bdd6]">
                        {item.highlights.map((h) => (
                          <li key={h} className="flex items-start gap-2">
                            <Check className="w-3.5 h-3.5 text-[#0d9488] dark:text-[#2dd4bf] shrink-0 mt-0.5" />
                            <span>{h}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="px-6 pb-6 pt-4 border-t border-[#eef2f6] dark:border-[#1e3550] flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveChapterIdx(0);
                        setIsVideoPlaying(true);
                        setSelectedResource(rawItem);
                      }}
                      className={`flex-1 py-2.5 px-3.5 rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-1.5 ${
                        isVideo
                          ? 'bg-[#d97706] hover:bg-[#b45309] text-white'
                          : 'bg-[#0f2942] dark:bg-[#0d9488] hover:bg-[#1b3b5d] dark:hover:bg-[#006a61] text-white'
                      }`}
                    >
                      {isVideo && <Play className="w-3.5 h-3.5" />}
                      <span>
                        {isVideo
                          ? language === 'en'
                            ? 'Watch Preview'
                            : 'معاينة الفيديو'
                          : isStat
                            ? language === 'en'
                              ? 'View Full Data'
                              : 'عرض البيانات الكاملة'
                            : language === 'en'
                              ? 'Details & Terms'
                              : 'التفاصيل والشروط'}
                      </span>
                    </button>

                    {isSelfLearning && (
                      <button
                        type="button"
                        onClick={() => handleToggleModuleComplete(item.id)}
                        aria-pressed={isModuleDone}
                        className={`py-2.5 px-3 rounded-xl border text-xs font-bold transition-colors shrink-0 ${
                          isModuleDone
                            ? 'bg-[#059669]/12 border-[#059669]/40 text-[#006a61] dark:text-[#5eead4]'
                            : 'border-[#dce4ee] dark:border-[#1e3550] text-[#0f2942] dark:text-[#e2e8f0] hover:border-[#0d9488]'
                        }`}
                      >
                        {isModuleDone
                          ? language === 'en'
                            ? 'Done ✓'
                            : 'مكتمل ✓'
                          : language === 'en'
                            ? 'Start'
                            : 'بدء الوحدة'}
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => handleAddToIdp(rawItem)}
                      aria-label={
                        language === 'en' ? `Add ${item.title} to my IDP` : `إضافة ${item.title} لخطتي`
                      }
                      className="py-2.5 px-3 rounded-xl border border-[#dce4ee] dark:border-[#1e3550] hover:border-[#0d9488] text-xs font-bold text-[#0f2942] dark:text-[#e2e8f0] inline-flex items-center gap-1 shrink-0"
                    >
                      <Plus className="w-3.5 h-3.5 text-[#0d9488] dark:text-[#2dd4bf]" />
                      <span>{language === 'en' ? 'To Plan' : 'لخطتي'}</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* Detail / Interactive Video Preview Modal */}
      {localizedSelectedResource && selectedResource && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="resource-modal-title"
          className="fixed inset-0 z-50 bg-[#001428]/60 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="bg-white dark:bg-[#10243b] border border-[#dce4ee] dark:border-[#1e3550] rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 md:p-8 space-y-5">
            <div className="flex items-start justify-between gap-4 border-b border-[#ebeef1] dark:border-[#1e3550] pb-4">
              <div>
                <div className="text-xs font-bold text-[#006a61] dark:text-[#5eead4]">
                  {localizedSelectedResource.badge} · {localizedSelectedResource.provider}
                </div>
                <h2
                  id="resource-modal-title"
                  className="text-xl font-bold text-[#001428] dark:text-white mt-1"
                >
                  {localizedSelectedResource.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedResource(null)}
                aria-label={language === 'en' ? 'Close resource modal' : 'إغلاق نافذة المصدر'}
                className="p-2 rounded-lg border border-[#dce4ee] dark:border-[#1e3550] text-[#43474d] dark:text-[#a8bdd6] hover:text-[#001428] dark:hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {localizedSelectedResource.tab === 'video' && localizedSelectedResource.videoChapters ? (
              <div className="space-y-4">
                <div className="hero-navy-surface text-white rounded-xl p-6 space-y-4">
                  <div className="flex items-center justify-between text-xs text-[#89f5e7]">
                    <span>
                      {isVideoPlaying
                        ? language === 'en'
                          ? 'Interactive Playback Active'
                          : 'قيد التشغيل التفاعلي'
                        : language === 'en'
                          ? 'Paused'
                          : 'متوقف مؤقتاً'}{' '}
                      · {localizedSelectedResource.durationOrDeadline}
                    </span>
                    <span className="tabular-nums">
                      {language === 'en' ? 'Chapter' : 'الفصل'} {activeChapterIdx + 1}/
                      {localizedSelectedResource.videoChapters.length} ·{' '}
                      {localizedSelectedResource.videoChapters[activeChapterIdx]?.time}
                    </span>
                  </div>

                  <div className="py-6 text-center space-y-3 border border-white/15 rounded-xl bg-[#001428]/50">
                    <button
                      type="button"
                      onClick={() => setIsVideoPlaying((prev) => !prev)}
                      aria-label={
                        isVideoPlaying
                          ? language === 'en'
                            ? 'Pause video'
                            : 'إيقاف الفيديو مؤقتاً'
                          : language === 'en'
                            ? 'Play video'
                            : 'تشغيل الفيديو'
                      }
                      className="w-14 h-14 mx-auto rounded-full bg-[#d97706] hover:bg-[#b45309] flex items-center justify-center transition-colors"
                    >
                      {isVideoPlaying ? (
                        <Pause className="w-6 h-6 text-white" />
                      ) : (
                        <Play className="w-6 h-6 fill-current text-white" />
                      )}
                    </button>
                    <div className="text-sm font-bold px-4">
                      {localizedSelectedResource.videoChapters[activeChapterIdx]?.label}
                    </div>
                  </div>

                  {/* Interactive Chapter Progress Scrubber */}
                  <div className="space-y-1.5">
                    <div className="h-1.5 rounded-full bg-white/15 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#2dd4bf] transition-all duration-300"
                        style={{
                          width: `${
                            ((activeChapterIdx + 1) / localizedSelectedResource.videoChapters.length) *
                            100
                          }%`,
                        }}
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="text-xs font-bold text-[#0f2942] dark:text-[#cbd5e1]">
                    {language === 'en' ? 'Interactive Video Chapters:' : 'فصول الفيديو التفاعلية:'}
                  </div>
                  <div className="space-y-2">
                    {localizedSelectedResource.videoChapters.map((chap, idx) => (
                      <button
                        key={chap.time}
                        type="button"
                        onClick={() => {
                          setActiveChapterIdx(idx);
                          setIsVideoPlaying(true);
                        }}
                        className={`w-full rtl:text-right ltr:text-left p-3 rounded-xl border text-xs font-semibold flex items-center justify-between transition-colors ${
                          activeChapterIdx === idx
                            ? 'bg-[#0d9488]/10 dark:bg-[#0d9488]/20 border-[#0d9488] text-[#006a61] dark:text-[#5eead4]'
                            : 'bg-[#f4f7fa] dark:bg-[#0b1b2e] border-[#dce4ee] dark:border-[#1e3550] text-[#181c1e] dark:text-[#e2e8f0]'
                        }`}
                      >
                        <span>{chap.label}</span>
                        <span className="tabular-nums font-bold">{chap.time}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-sm text-[#43474d] dark:text-[#a8bdd6] leading-relaxed">
                  {localizedSelectedResource.summary}
                </p>

                {localizedSelectedResource.chartData && (
                  <div className="bg-[#f4f7fa] dark:bg-[#0b1b2e] border border-[#dce4ee] dark:border-[#1e3550] rounded-xl p-4 space-y-3">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="text-[#001428] dark:text-white">
                        {localizedSelectedResource.keyStatLabel}
                      </span>
                      <span className="text-[#b45309] dark:text-[#ffb77d] tabular-nums">
                        {localizedSelectedResource.keyStatValue}
                      </span>
                    </div>
                    {localizedSelectedResource.chartData.map((row) => (
                      <div key={row.label} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-[#181c1e] dark:text-[#e2e8f0]">{row.label}</span>
                          <span className="font-bold text-[#006a61] dark:text-[#5eead4] tabular-nums">
                            {row.value}%
                          </span>
                        </div>
                        <div className="h-2 rounded-full bg-[#dce4ee] dark:bg-[#1e3550] overflow-hidden">
                          <div
                            className="h-full rounded-full bg-[#0d9488]"
                            style={{ width: `${Math.min(100, row.value)}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4 bg-[#f4f7fa] dark:bg-[#0b1b2e] border border-[#dce4ee] dark:border-[#1e3550] rounded-xl p-4 text-xs">
                  <div>
                    <div className="text-[#43474d] dark:text-[#a8bdd6]">
                      {language === 'en' ? 'Target Audience' : 'الفئة المستهدفة'}
                    </div>
                    <div className="font-bold text-[#001428] dark:text-white mt-1">
                      {localizedSelectedResource.targetAudience}
                    </div>
                  </div>
                  <div>
                    <div className="text-[#43474d] dark:text-[#a8bdd6]">
                      {language === 'en' ? 'Coverage & Benefits' : 'التغطية والمزايا'}
                    </div>
                    <div className="font-bold text-[#006a61] dark:text-[#5eead4] mt-1 tabular-nums">
                      {localizedSelectedResource.coverageOrCost}
                    </div>
                  </div>
                  {localizedSelectedResource.eligibilitySummary && (
                    <div className="col-span-2 pt-2 border-t border-[#dce4ee] dark:border-[#1e3550]">
                      <div className="text-[#43474d] dark:text-[#a8bdd6]">
                        {language === 'en' ? 'Eligibility & Admission Terms' : 'شروط الأهلية والقبول'}
                      </div>
                      <div className="font-semibold text-[#001428] dark:text-white mt-0.5">
                        {localizedSelectedResource.eligibilitySummary}
                      </div>
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <div className="text-xs font-bold text-[#0f2942] dark:text-[#cbd5e1]">
                    {language === 'en' ? 'Key Highlights & Takeaways:' : 'المزايا والاستنتاجات الرئيسية:'}
                  </div>
                  <ul className="space-y-2 text-sm text-[#181c1e] dark:text-[#e2e8f0]">
                    {localizedSelectedResource.highlights.map((h) => (
                      <li key={h} className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-[#0d9488] dark:text-[#2dd4bf] shrink-0 mt-1" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            <div className="pt-4 border-t border-[#ebeef1] dark:border-[#1e3550] flex flex-wrap items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  handleAddToIdp(selectedResource);
                  setSelectedResource(null);
                }}
                className="px-5 py-2.5 rounded-xl bg-[#d97706] hover:bg-[#b45309] text-white text-sm font-bold"
              >
                {language === 'en' ? 'Add to Development Plan (IDP)' : 'إضافة لخطة التطوير (IDP)'}
              </button>
              <button
                type="button"
                onClick={() => setSelectedResource(null)}
                className="px-4 py-2.5 rounded-xl border border-[#dce4ee] dark:border-[#1e3550] text-sm font-semibold text-[#43474d] dark:text-[#a8bdd6]"
              >
                {language === 'en' ? 'Close' : 'إغلاق'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
