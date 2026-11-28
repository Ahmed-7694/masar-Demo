import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  FileText,
  Scale,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { CAREERS_DATA, LABOR_REPORTS } from '../../data/mockData';
import { getLocalizedCareer, getLocalizedReport, translateTerm } from '../../data/enCatalog';
import { usePreferences } from '../../context/PreferencesContext';
import {
  AppView,
  Career,
  DemandLevel,
  KnowledgeResourceTab,
  LaborMarketReport,
  QualificationLevel,
  RiasecScores,
} from '../../types/platform';
import { calculateCareerMatch } from '../../utils/riasec';
import { CareerSortKey, filterCareerDirectory } from '../../utils/catalog';
import { AffinityRing } from '../AffinityRing';

interface CareersViewProps {
  riasecScores: RiasecScores;
  savedCareerIds: string[];
  onToggleSaveCareer: (careerId: string) => void;
  initialSelectedCareerId?: string | null;
  onClearInitialCareer?: () => void;
  onOpenResourceTab?: (tab: KnowledgeResourceTab) => void;
  onNavigate: (view: AppView) => void;
}

const SECTORS = [
  'الكل',
  'التقنية والذكاء الاصطناعي',
  'النقل والخدمات اللوجستية',
  'الطاقة المتجددة والصناعة',
  'الرعاية الصحية',
  'المالية والأعمال',
];

export const CareersView: React.FC<CareersViewProps> = ({
  riasecScores,
  savedCareerIds,
  onToggleSaveCareer,
  initialSelectedCareerId,
  onClearInitialCareer,
  onOpenResourceTab,
  onNavigate,
}) => {
  const { t, language } = usePreferences();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSector, setSelectedSector] = useState('الكل');
  const [selectedDemand, setSelectedDemand] = useState<'الكل' | DemandLevel>('الكل');
  const [selectedQual, setSelectedQual] = useState<'الكل' | QualificationLevel>('الكل');
  const [sortBy, setSortBy] = useState<CareerSortKey>('match');
  const [compareIds, setCompareIds] = useState<string[]>(['career-ai-eng', 'career-cyber-soc']);
  const [showCompareModal, setShowCompareModal] = useState(false);

  const [detailCareerId, setDetailCareerId] = useState<string | null>(
    initialSelectedCareerId ?? null,
  );
  const [activeReport, setActiveReport] = useState<LaborMarketReport | null>(null);

  const filteredCareers = useMemo(
    () =>
      filterCareerDirectory(
        CAREERS_DATA,
        {
          searchQuery,
          sector: selectedSector,
          demand: selectedDemand,
          qualification: selectedQual,
          sortBy,
        },
        riasecScores,
        language,
      ),
    [searchQuery, selectedSector, selectedDemand, selectedQual, sortBy, riasecScores, language],
  );

  const detailCareer: Career | undefined = useMemo(() => {
    const raw = CAREERS_DATA.find((c) => c.id === detailCareerId);
    return raw ? getLocalizedCareer(raw, language) : undefined;
  }, [detailCareerId, language]);

  const compareCareers = useMemo(
    () =>
      CAREERS_DATA.filter((c) => compareIds.includes(c.id)).map((c) =>
        getLocalizedCareer(c, language),
      ),
    [compareIds, language],
  );

  const localizedActiveReport = useMemo(
    () => (activeReport ? getLocalizedReport(activeReport, language) : null),
    [activeReport, language],
  );

  const toggleCompare = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      if (prev.length >= 3) return [...prev.slice(1), id];
      return [...prev, id];
    });
  };

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedSector('الكل');
    setSelectedDemand('الكل');
    setSelectedQual('الكل');
  };

  return (
    <div className="max-w-[1360px] mx-auto px-4 md:px-10 py-12 space-y-12">
      {/* Page Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#dce4ee] dark:border-[#1e3550] pb-7">
        <div className="space-y-2">
          <div className="text-xs font-bold text-[#006a61] dark:text-[#5eead4]">
            {t.sections.careers.kicker}
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-[#001428] dark:text-white leading-tight text-balance">
            {t.sections.careers.title}
          </h1>
          <p className="text-base text-[#43474d] dark:text-[#a8bdd6] max-w-[65ch]">
            {t.sections.careers.subtitle}
          </p>
        </div>

        {/* Comparison Floating Trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setShowCompareModal(true)}
            disabled={compareCareers.length < 2}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#0f2942] dark:bg-[#0d9488] text-white text-sm font-bold hover:bg-[#1b3b5d] dark:hover:bg-[#006a61] disabled:opacity-50 transition-colors shadow-[0_3px_10px_rgba(15,41,66,0.16)]"
          >
            <Scale className="w-4 h-4" />
            <span className="tabular-nums">
              {t.sections.careers.compareBtn} ({compareCareers.length}/3)
            </span>
          </button>
        </div>
      </div>

      {/* Filters & Search Toolbar */}
      <div className="card-elevated rounded-2xl p-6 md:p-7 space-y-5">
        {/* Sector Filter Chips (Interactive Buttons) */}
        <div className="space-y-2.5">
          <span className="text-xs font-semibold text-[#43474d] dark:text-[#a8bdd6] block">
            {language === 'en' ? 'Filter by economic sector:' : 'تصفية حسب القطاع الاقتصادي:'}
          </span>
          <div className="flex flex-wrap gap-2">
            {SECTORS.map((sector) => {
              const active = selectedSector === sector;
              return (
                <button
                  key={sector}
                  type="button"
                  onClick={() => setSelectedSector(sector)}
                  className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#0d9488] text-white border border-[#0d9488]'
                      : 'bg-white dark:bg-[#0b1b2e] text-[#0f2942] dark:text-[#e2e8f0] border border-[#dce4ee] dark:border-[#1e3550] hover:border-[#0d9488]'
                  }`}
                >
                  {translateTerm(sector, language)}
                </button>
              );
            })}
          </div>
        </div>

        {/* Search + Demand + Qualification + Sort Selects */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 pt-2 border-t border-[#ebeef1] dark:border-[#1e3550]">
          <div className="md:col-span-5 relative">
            <label htmlFor="career-search" className="sr-only">
              {language === 'en'
                ? 'Search by occupation name or skill'
                : 'ابحث باسم المهنة أو المهارة'}
            </label>
            <input
              id="career-search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                language === 'en'
                  ? 'Search occupation, skill, or credential (e.g., AI, Security, NEBOSH)...'
                  : 'ابحث باسم المهنة، المهارة، أو الشهادة (مثال: بيانات، أمن، NEBOSH)...'
              }
              className="w-full h-12 ps-4 pe-10 rounded-lg border border-[#dce4ee] dark:border-[#1e3550] bg-[#f7fafd] dark:bg-[#0b1b2e] text-sm text-[#181c1e] dark:text-white focus:outline-none focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/20"
            />
            <Search className="w-4 h-4 text-[#43474d] dark:text-[#a8bdd6] absolute end-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          <div className="md:col-span-2">
            <label htmlFor="demand-filter" className="sr-only">
              {language === 'en' ? 'Demand level' : 'مستوى الطلب'}
            </label>
            <select
              id="demand-filter"
              value={selectedDemand}
              onChange={(e) => setSelectedDemand(e.target.value as 'الكل' | DemandLevel)}
              className="w-full h-12 px-3 rounded-lg border border-[#dce4ee] dark:border-[#1e3550] bg-[#f7fafd] dark:bg-[#0b1b2e] text-sm text-[#181c1e] dark:text-white focus:outline-none focus:border-[#0d9488]"
            >
              <option value="الكل">{language === 'en' ? 'Demand: All' : 'الطلب: الكل'}</option>
              <option value="مرتفع جداً">
                {language === 'en' ? 'Very High Demand' : 'طلب مرتفع جداً'}
              </option>
              <option value="متنامي">{language === 'en' ? 'Growing Demand' : 'طلب متنامي'}</option>
              <option value="مستقر">{language === 'en' ? 'Steady Demand' : 'طلب مستقر'}</option>
            </select>
          </div>

          <div className="md:col-span-3">
            <label htmlFor="qual-filter" className="sr-only">
              {language === 'en' ? 'Required qualification' : 'المؤهل المطلوب'}
            </label>
            <select
              id="qual-filter"
              value={selectedQual}
              onChange={(e) => setSelectedQual(e.target.value as 'الكل' | QualificationLevel)}
              className="w-full h-12 px-3 rounded-lg border border-[#dce4ee] dark:border-[#1e3550] bg-[#f7fafd] dark:bg-[#0b1b2e] text-sm text-[#181c1e] dark:text-white focus:outline-none focus:border-[#0d9488]"
            >
              <option value="الكل">
                {language === 'en' ? 'Qualification: All' : 'المؤهل: الكل'}
              </option>
              <option value="ثانوية عامة">
                {language === 'en' ? 'High School Diploma' : 'ثانوية عامة'}
              </option>
              <option value="دبلوم تقني">
                {language === 'en' ? 'Technical Diploma' : 'دبلوم تقني'}
              </option>
              <option value="بكالوريوس">
                {language === 'en' ? "Bachelor's Degree" : 'بكالوريوس'}
              </option>
              <option value="دراسات عليا / شهادات احترافية">
                {language === 'en' ? 'Postgraduate / Pro Certs' : 'دراسات عليا / شهادات'}
              </option>
            </select>
          </div>

          <div className="md:col-span-2">
            <label htmlFor="career-sort" className="sr-only">
              {language === 'en' ? 'Sort order' : 'ترتيب النتائج'}
            </label>
            <select
              id="career-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as CareerSortKey)}
              className="w-full h-12 px-3 rounded-lg border border-[#dce4ee] dark:border-[#1e3550] bg-[#f7fafd] dark:bg-[#0b1b2e] text-sm text-[#181c1e] dark:text-white focus:outline-none focus:border-[#0d9488]"
            >
              <option value="match">
                {language === 'en' ? 'Sort: Best Match' : 'الترتيب: الأعلى توافقاً'}
              </option>
              <option value="growth">
                {language === 'en' ? 'Sort: Fastest Growth' : 'الترتيب: الأعلى نمواً'}
              </option>
              <option value="salary">
                {language === 'en' ? 'Sort: Highest Salary' : 'الترتيب: الأعلى راتباً'}
              </option>
            </select>
          </div>
        </div>
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between text-sm text-[#43474d] dark:text-[#a8bdd6]">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-[#0d9488] dark:text-[#5eead4]" />
          <span>
            {language === 'en' ? 'Showing: ' : 'النتائج المعروضة: '}
            <strong className="text-[#001428] dark:text-white tabular-nums">
              {filteredCareers.length}
            </strong>{' '}
            {language === 'en' ? 'careers' : 'مهنة'}
          </span>
        </div>
        {(selectedSector !== 'الكل' ||
          selectedDemand !== 'الكل' ||
          selectedQual !== 'الكل' ||
          searchQuery) && (
          <button
            type="button"
            onClick={resetFilters}
            className="text-[#0d9488] dark:text-[#5eead4] font-semibold hover:underline"
          >
            {language === 'en' ? 'Reset All Filters' : 'إعادة ضبط الفلاتر'}
          </button>
        )}
      </div>

      {/* Career Cards Grid */}
      {filteredCareers.length === 0 ? (
        <div className="card-elevated rounded-2xl p-12 text-center space-y-4">
          <p className="text-lg font-bold text-[#001428] dark:text-white">
            {language === 'en'
              ? 'No careers match your current filter selection'
              : 'لم يتم العثور على مهن تطابق معايير البحث الحالية'}
          </p>
          <p className="text-sm text-[#43474d] dark:text-[#a8bdd6]">
            {language === 'en'
              ? 'Try broadening the sector filter or clearing your search query to browse all pathways.'
              : 'جرّب توسيع خيارات القطاع أو إزالة كلمة البحث لاستعراض كافة المسارات المهنية.'}
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="px-5 py-2.5 rounded-lg bg-[#0d9488] text-white text-sm font-bold hover:bg-[#006a61]"
          >
            {language === 'en' ? 'Show All Careers' : 'عرض جميع المهن'}
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="md:hidden text-xs font-medium text-[#43474d] dark:text-[#a8bdd6]">
            {language === 'en'
              ? 'Swipe horizontally to browse career cards'
              : 'اسحب أفقياً لاستعراض بطاقات المهن والتخصصات'}
          </div>
          <div className="mobile-snap-row md:grid md:grid-cols-2 lg:grid-cols-3 md:gap-6">
            {filteredCareers.map((rawCareer) => {
              const career = getLocalizedCareer(rawCareer, language);
              const match = calculateCareerMatch(rawCareer, riasecScores);
              const isCompared = compareIds.includes(career.id);
              const isSaved = savedCareerIds.includes(career.id);

              return (
                <article
                  key={career.id}
                  className="mobile-snap-card card-elevated card-interactive rounded-2xl p-7 flex flex-col justify-between"
                >
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span className="font-semibold text-[#006a61] dark:text-[#5eead4]">{career.sector}</span>
                          <span aria-hidden="true" className="text-[#c3c6ce]">·</span>
                          <span className="font-bold text-[#0f2942] dark:text-[#e2e8f0] tabular-nums">
                            {language === 'en' ? `Code ${career.riasecCode}` : `رمز ${career.riasecCode}`}
                          </span>
                        </div>
                        <h2 className="text-lg font-bold text-[#001428] dark:text-white leading-snug">
                          {career.title}
                        </h2>
                    </div>
                    <AffinityRing percentage={match} />
                  </div>

                  <p className="text-sm text-[#43474d] dark:text-[#a8bdd6] leading-relaxed max-w-[65ch]">{career.summary}</p>

                  {/* Structured specs box */}
                  <div className="grid grid-cols-2 gap-y-3 gap-x-4 p-4 rounded-xl bg-[#f4f7fa] dark:bg-[#0b1b2e] border border-[#dce4ee]/80 dark:border-[#1e3550] text-sm">
                    <div>
                      <div className="text-xs text-[#43474d] dark:text-[#a8bdd6]">
                        {language === 'en' ? 'Monthly Salary' : 'الراتب الشهري'}
                      </div>
                      <div className="font-bold text-[#001428] dark:text-white tabular-nums mt-0.5">
                        {career.salaryMin.toLocaleString('en-US')} -{' '}
                        {career.salaryMax.toLocaleString('en-US')} {language === 'en' ? 'SAR' : 'ر.س'}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-[#43474d] dark:text-[#a8bdd6]">
                        {language === 'en' ? 'Demand & Growth' : 'معدل الطلب والنمو'}
                      </div>
                      <div className="font-bold text-[#006a61] dark:text-[#5eead4] tabular-nums mt-0.5">
                        {career.demandLevel} (+{career.growthRate}%)
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-[#43474d] dark:text-[#a8bdd6]">
                        {language === 'en' ? 'Recommended Degree' : 'المؤهل الموصى به'}
                      </div>
                      <div className="font-semibold text-[#181c1e] dark:text-[#e2e8f0] mt-0.5">{career.qualification}</div>
                    </div>
                    <div>
                      <div className="text-xs text-[#43474d] dark:text-[#a8bdd6]">
                        {language === 'en' ? 'Open Roles' : 'شواغر متاحة'}
                      </div>
                      <div className="font-bold text-[#b45309] dark:text-[#ffb77d] tabular-nums mt-0.5">
                        {career.openRolesCount} {language === 'en' ? 'openings' : 'فرصة'}
                      </div>
                    </div>
                  </div>

                  <div className="text-xs text-[#43474d] dark:text-[#a8bdd6]">
                    <span className="font-semibold text-[#0f2942] dark:text-white">
                      {language === 'en' ? 'Core Skills: ' : 'المهارات الأساسية: '}
                    </span>
                    {career.requiredSkills.slice(0, 3).join(' · ')}
                  </div>
                </div>

                {/* Actions */}
                <div className="pt-5 mt-5 border-t border-[#eef2f6] dark:border-[#1e3550] flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setDetailCareerId(career.id)}
                    className="flex-1 py-2.5 px-4 rounded-xl bg-[#0f2942] dark:bg-[#0d9488] text-white text-sm font-bold hover:bg-[#1b3b5d] dark:hover:bg-[#006a61] transition-colors"
                  >
                    {language === 'en' ? 'Career Details' : 'تفاصيل المسار'}
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleCompare(career.id)}
                    aria-pressed={isCompared}
                    className={`py-2.5 px-3.5 rounded-lg border text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                      isCompared
                        ? 'bg-[#0d9488] border-[#0d9488] text-white'
                        : 'border-[#dce4ee] dark:border-[#1e3550] text-[#0f2942] dark:text-[#e2e8f0] hover:border-[#0d9488]'
                    }`}
                  >
                    {isCompared
                      ? language === 'en'
                        ? 'Compared ✓'
                        : 'ضمن المقارنة ✓'
                      : language === 'en'
                        ? 'Compare'
                        : 'مقارنة'}
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleSaveCareer(career.id)}
                    aria-pressed={isSaved}
                    aria-label={
                      isSaved
                        ? language === 'en'
                          ? `Remove ${career.title} from saved`
                          : `إزالة ${career.title} من المحفوظات`
                        : language === 'en'
                          ? `Save ${career.title}`
                          : `حفظ ${career.title}`
                    }
                    className={`py-2.5 px-3 rounded-lg border text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                      isSaved
                        ? 'bg-[#d97706]/10 border-[#d97706] text-[#b45309] dark:text-[#ffb77d]'
                        : 'border-[#dce4ee] dark:border-[#1e3550] text-[#43474d] dark:text-[#a8bdd6] hover:text-[#0f2942] dark:hover:text-white'
                    }`}
                  >
                    {isSaved ? (language === 'en' ? 'Saved' : 'محفوظ') : language === 'en' ? 'Save' : 'حفظ'}
                  </button>
                </div>
              </article>
            );
          })}
          </div>
        </div>
      )}

      {/* Labor Market Reports Section */}
      <section className="pt-6 space-y-6">
        <div className="border-b border-[#dce4ee] dark:border-[#1e3550] pb-4 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold text-[#001428] dark:text-white">
              {t.sections.careers.reportsTitle}
            </h2>
            <p className="text-sm text-[#43474d] dark:text-[#a8bdd6] mt-1 max-w-[65ch]">
              {t.sections.careers.reportsSubtitle}
            </p>
          </div>
          <div className="flex items-center gap-4 shrink-0">
            <span className="text-xs text-[#43474d] dark:text-[#a8bdd6] tabular-nums">
              {language === 'en' ? 'Published Reports: 3 Briefs' : 'إجمالي التقارير المعتمدة: 3 تقارير'}
            </span>
            {onOpenResourceTab && (
              <button
                type="button"
                onClick={() => onOpenResourceTab('labor_stats')}
                className="text-xs font-bold text-[#0d9488] dark:text-[#5eead4] hover:underline whitespace-nowrap shrink-0"
              >
                {language === 'en' ? 'Open Full Stats Center' : 'فتح مركز الإحصائيات الكامل'}
              </button>
            )}
          </div>
        </div>

        <div className="mobile-snap-row lg:grid lg:grid-cols-3 lg:gap-6">
          {LABOR_REPORTS.map((rawReport) => {
            const report = getLocalizedReport(rawReport, language);
            return (
              <div
                key={report.id}
                className="mobile-snap-card card-elevated card-interactive rounded-2xl p-7 flex flex-col justify-between space-y-5"
              >
                <div className="space-y-3">
                  <div className="text-xs font-semibold text-[#006a61] dark:text-[#5eead4]">
                    {report.quarter} · {report.sector}
                  </div>
                  <h3 className="text-lg font-bold text-[#001428] dark:text-white leading-snug">{report.title}</h3>
                  <p className="text-sm text-[#43474d] dark:text-[#a8bdd6] leading-relaxed max-w-[65ch]">{report.summary}</p>
                </div>

                <div className="bg-[#f4f7fa] dark:bg-[#0b1b2e] border border-[#dce4ee] dark:border-[#1e3550] rounded-xl p-4 flex items-center justify-between">
                  <span className="text-xs font-medium text-[#43474d] dark:text-[#a8bdd6]">{report.keyMetricLabel}</span>
                  <span className="text-xl font-bold text-[#b45309] dark:text-[#ffb77d] tabular-nums">
                    {report.keyMetricValue}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveReport(rawReport)}
                  className="w-full py-2.5 px-4 rounded-xl border border-[#0f2942] dark:border-[#2dd4bf] text-[#0f2942] dark:text-[#5eead4] hover:bg-[#0f2942] dark:hover:bg-[#0d9488] hover:text-white text-sm font-bold transition-colors flex items-center justify-center gap-2"
                >
                  <FileText className="w-4 h-4" />
                  <span>
                    {language === 'en' ? 'Read Report Summary & Data' : 'قراءة ملخص التقرير والبيانات'}
                  </span>
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Knowledge Hub Categories Strip */}
      {onOpenResourceTab && (
        <section className="card-elevated rounded-2xl p-6 md:p-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <div className="text-xs font-bold text-[#006a61] dark:text-[#5eead4]">
              {language === 'en'
                ? 'Knowledge Hub & TVET Pathways Integration'
                : 'تكامل المصادر المعرفية والتدريب المهني'}
            </div>
            <h2 className="text-xl font-bold text-[#001428] dark:text-white">
              {language === 'en'
                ? 'Explore TVET Vocational Levels, Scholarships, Self-Learning & Video Library'
                : 'استكشف المستويات المهنية (TVET)، المنح، التعلم الذاتي، ومكتبة الفيديو'}
            </h2>
            <p className="text-sm text-[#43474d] dark:text-[#a8bdd6] max-w-[65ch]">
              {language === 'en'
                ? 'Jump straight into the knowledge category linked to your target career or review live market stats.'
                : 'انتقل مباشرة إلى القسم المعرفي المرتبط بالمهن المختارة أو استعرض مؤشرات سوق العمل.'}
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            {(
              [
                { id: 'tvet', ar: 'التدريب التقني والمستويات', en: 'TVET & Vocational Levels' },
                { id: 'scholarships', ar: 'المنح الدراسية', en: 'Scholarships' },
                { id: 'self_learning', ar: 'التعلم الذاتي', en: 'Self-Learning' },
                { id: 'video', ar: 'مكتبة الفيديو', en: 'Video Library' },
                { id: 'labor_stats', ar: 'دراسات سوق العمل', en: 'Labor Market Studies' },
              ] as { id: KnowledgeResourceTab; ar: string; en: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => onOpenResourceTab(tab.id)}
                className="px-4 py-2.5 rounded-xl bg-[#f4f7fa] dark:bg-[#0b1b2e] border border-[#dce4ee] dark:border-[#1e3550] hover:border-[#0d9488] hover:bg-[#0d9488] hover:text-white text-xs font-bold text-[#0f2942] dark:text-[#e2e8f0] transition-colors whitespace-nowrap shrink-0"
              >
                {language === 'en' ? tab.en : tab.ar}
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Career Detail Modal */}
      {detailCareer && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="career-detail-title"
          className="fixed inset-0 z-50 bg-[#001428]/65 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="bg-white dark:bg-[#10243b] border border-[#dce4ee] dark:border-[#1e3550] rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 md:p-8 space-y-6">
            <div className="flex items-start justify-between gap-4 border-b border-[#ebeef1] dark:border-[#1e3550] pb-4">
              <div className="space-y-1">
                <div className="text-xs font-semibold text-[#0d9488] dark:text-[#5eead4]">
                  {detailCareer.sector} · {language === 'en' ? 'RIASEC Code:' : 'رمز RIASEC:'}{' '}
                  {detailCareer.riasecCode}
                </div>
                <h2 id="career-detail-title" className="text-2xl font-bold text-[#001428] dark:text-white">
                  {detailCareer.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  setDetailCareerId(null);
                  onClearInitialCareer?.();
                }}
                aria-label={language === 'en' ? 'Close career details' : 'إغلاق تفاصيل المهنة'}
                className="p-2 rounded-lg border border-[#dce4ee] dark:border-[#1e3550] text-[#43474d] dark:text-[#a8bdd6] hover:text-[#001428] dark:hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-base text-[#181c1e] dark:text-[#e2e8f0] leading-relaxed">{detailCareer.summary}</p>

            <div className="grid grid-cols-3 gap-4 bg-[#f7fafd] dark:bg-[#0b1b2e] border border-[#dce4ee] dark:border-[#1e3550] rounded-xl p-4 text-center">
              <div>
                <div className="text-xs text-[#43474d] dark:text-[#a8bdd6]">
                  {language === 'en' ? 'Salary Range' : 'نطاق الراتب'}
                </div>
                <div className="text-sm font-bold text-[#001428] dark:text-white tabular-nums mt-1">
                  {detailCareer.salaryMin.toLocaleString('en-US')} -{' '}
                  {detailCareer.salaryMax.toLocaleString('en-US')} {language === 'en' ? 'SAR' : 'ر.س'}
                </div>
              </div>
              <div>
                <div className="text-xs text-[#43474d] dark:text-[#a8bdd6]">
                  {language === 'en' ? '5-Year Growth' : 'النمو خلال 5 سنوات'}
                </div>
                <div className="text-sm font-bold text-[#006a61] dark:text-[#5eead4] tabular-nums mt-1">
                  +{detailCareer.growthRate}%
                </div>
              </div>
              <div>
                <div className="text-xs text-[#43474d] dark:text-[#a8bdd6]">
                  {language === 'en' ? 'Profile Match' : 'التوافق مع ملفك'}
                </div>
                <div className="text-sm font-bold text-[#d97706] dark:text-[#ffb77d] tabular-nums mt-1">
                  {calculateCareerMatch(detailCareer, riasecScores)}%
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="text-sm font-bold text-[#001428] dark:text-white">
                {language === 'en' ? 'Daily Tasks & Responsibilities' : 'المهام والمسؤوليات اليومية'}
              </h3>
              <ul className="space-y-2 text-sm text-[#43474d] dark:text-[#a8bdd6]">
                {detailCareer.dailyTasks.map((task) => (
                  <li key={task} className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-[#0d9488] dark:text-[#5eead4] shrink-0 mt-1" />
                    <span>{task}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <h3 className="text-sm font-bold text-[#001428] dark:text-white">
                  {language === 'en' ? 'Required Skills' : 'المهارات المطلوبة'}
                </h3>
                <p className="text-sm text-[#43474d] dark:text-[#a8bdd6]">{detailCareer.requiredSkills.join(' · ')}</p>
              </div>
              <div className="space-y-2">
                <h3 className="text-sm font-bold text-[#001428] dark:text-white">
                  {language === 'en' ? 'Supporting Certifications' : 'الشهادات الاحترافية الداعمة'}
                </h3>
                <p className="text-sm text-[#43474d] dark:text-[#a8bdd6]">{detailCareer.certifications.join(' · ')}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3 pt-4 border-t border-[#ebeef1] dark:border-[#1e3550]">
              <button
                type="button"
                onClick={() => onToggleSaveCareer(detailCareer.id)}
                className="px-4 py-2.5 rounded-lg border border-[#dce4ee] dark:border-[#1e3550] text-sm font-bold text-[#0f2942] dark:text-[#e2e8f0] hover:bg-[#f1f4f7] dark:hover:bg-[#0b1b2e]"
              >
                {savedCareerIds.includes(detailCareer.id)
                  ? language === 'en'
                    ? 'Saved in Beneficiary Hub'
                    : 'محفوظة في لوحة المستفيد'
                  : language === 'en'
                    ? 'Save to Beneficiary Hub'
                    : 'حفظ في لوحة المستفيد'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setDetailCareerId(null);
                  onNavigate('training');
                }}
                className="px-5 py-2.5 rounded-lg bg-[#d97706] text-white text-sm font-bold hover:bg-[#b45309] inline-flex items-center gap-2"
              >
                <span>
                  {language === 'en' ? 'View Linked Training Tracks' : 'عرض برامج التأهيل المرتبطة'}
                </span>
                <ArrowLeft className="w-4 h-4 ltr:rotate-180" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Comparison Matrix Modal */}
      {showCompareModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="compare-modal-title"
          className="fixed inset-0 z-50 bg-[#001428]/65 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="bg-white dark:bg-[#10243b] border border-[#dce4ee] dark:border-[#1e3550] rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto p-6 md:p-8 space-y-6">
            <div className="flex items-center justify-between border-b border-[#ebeef1] dark:border-[#1e3550] pb-4">
              <div>
                <h2 id="compare-modal-title" className="text-2xl font-bold text-[#001428] dark:text-white">
                  {language === 'en' ? 'Career Pathway Comparison Matrix' : 'مصفوفة مقارنة المسارات المهنية'}
                </h2>
                <p className="text-sm text-[#43474d] dark:text-[#a8bdd6]">
                  {language === 'en'
                    ? 'Side-by-side comparison of selected occupations across salary, growth, and alignment.'
                    : 'مقارنة جنباً إلى جنب بين المهن المختارة من حيث الدخل والنمو والتوافق.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowCompareModal(false)}
                aria-label={language === 'en' ? 'Close comparison modal' : 'إغلاق نافذة المقارنة'}
                className="p-2 rounded-lg border border-[#dce4ee] dark:border-[#1e3550] text-[#43474d] dark:text-[#a8bdd6] hover:text-[#001428] dark:hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm text-start border-collapse">
                <thead>
                  <tr className="border-b border-[#dce4ee] dark:border-[#1e3550] bg-[#f7fafd] dark:bg-[#0b1b2e]">
                    <th className="p-3 font-bold text-[#0f2942] dark:text-[#e2e8f0]">
                      {language === 'en' ? 'Criterion' : 'معيار المقارنة'}
                    </th>
                    {compareCareers.map((c) => (
                      <th key={c.id} className="p-3 font-bold text-[#001428] dark:text-white">
                        {c.title}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#ebeef1] dark:divide-[#1e3550]">
                  <tr>
                    <td className="p-3 font-semibold text-[#43474d] dark:text-[#a8bdd6]">
                      {language === 'en' ? 'Profile Match Score' : 'نسبة التوافق مع ميولك'}
                    </td>
                    {compareCareers.map((c) => (
                      <td key={c.id} className="p-3 font-bold text-[#d97706] dark:text-[#ffb77d] tabular-nums">
                        {calculateCareerMatch(c, riasecScores)}%
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold text-[#43474d] dark:text-[#a8bdd6]">
                      {language === 'en' ? 'Sector' : 'القطاع'}
                    </td>
                    {compareCareers.map((c) => (
                      <td key={c.id} className="p-3 text-[#181c1e] dark:text-[#e2e8f0]">
                        {c.sector}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold text-[#43474d] dark:text-[#a8bdd6]">
                      {language === 'en' ? 'Monthly Salary Range' : 'نطاق الراتب الشهري'}
                    </td>
                    {compareCareers.map((c) => (
                      <td key={c.id} className="p-3 font-bold text-[#001428] dark:text-white tabular-nums">
                        {c.salaryMin.toLocaleString('en-US')} - {c.salaryMax.toLocaleString('en-US')}{' '}
                        {language === 'en' ? 'SAR' : 'ر.س'}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold text-[#43474d] dark:text-[#a8bdd6]">
                      {language === 'en' ? '5-Year Demand Growth' : 'نمو الطلب (5 سنوات)'}
                    </td>
                    {compareCareers.map((c) => (
                      <td key={c.id} className="p-3 font-bold text-[#006a61] dark:text-[#5eead4] tabular-nums">
                        +{c.growthRate}% ({c.demandLevel})
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold text-[#43474d] dark:text-[#a8bdd6]">
                      {language === 'en' ? 'Required Qualification' : 'المؤهل المطلوب'}
                    </td>
                    {compareCareers.map((c) => (
                      <td key={c.id} className="p-3 text-[#181c1e] dark:text-[#e2e8f0]">
                        {c.qualification}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold text-[#43474d] dark:text-[#a8bdd6]">
                      {language === 'en' ? 'Holland Code' : 'رمز هولاند'}
                    </td>
                    {compareCareers.map((c) => (
                      <td key={c.id} className="p-3 font-bold text-[#0f2942] dark:text-[#e2e8f0] tabular-nums">
                        {c.riasecCode}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Labor Market Report Reader Modal */}
      {localizedActiveReport && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="report-modal-title"
          className="fixed inset-0 z-50 bg-[#001428]/65 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="bg-white dark:bg-[#10243b] border border-[#dce4ee] dark:border-[#1e3550] rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 md:p-8 space-y-6">
            <div className="flex items-start justify-between gap-4 border-b border-[#ebeef1] dark:border-[#1e3550] pb-4">
              <div>
                <div className="text-xs font-semibold text-[#0d9488] dark:text-[#5eead4]">
                  {localizedActiveReport.quarter} · {localizedActiveReport.sector}
                </div>
                <h2 id="report-modal-title" className="text-xl font-bold text-[#001428] dark:text-white mt-1">
                  {localizedActiveReport.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveReport(null)}
                aria-label={language === 'en' ? 'Close report' : 'إغلاق التقرير'}
                className="p-2 rounded-lg border border-[#dce4ee] dark:border-[#1e3550] text-[#43474d] dark:text-[#a8bdd6] hover:text-[#001428] dark:hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-sm text-[#43474d] dark:text-[#a8bdd6] leading-relaxed">{localizedActiveReport.summary}</p>

            {/* Visual Growth Bars */}
            <div className="bg-[#f7fafd] dark:bg-[#0b1b2e] border border-[#dce4ee] dark:border-[#1e3550] rounded-xl p-5 space-y-4">
              <h3 className="text-sm font-bold text-[#001428] dark:text-white">
                {language === 'en' ? 'Demand Growth by Sector (%)' : 'مؤشر نمو الطلب حسب المسارات (%)'}
              </h3>
              <div className="space-y-3">
                {localizedActiveReport.sectorGrowthData.map((row) => (
                  <div key={row.label} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#181c1e] dark:text-[#e2e8f0]">{row.label}</span>
                      <span className="font-bold text-[#0d9488] dark:text-[#5eead4] tabular-nums">+{row.value}%</span>
                    </div>
                    <div className="h-2.5 rounded-full bg-[#e5e8eb] dark:bg-[#1e3550] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#0d9488]"
                        style={{ width: `${Math.min(100, row.value * 1.8)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="text-sm font-bold text-[#001428] dark:text-white">
                {language === 'en' ? 'Key Executive Takeaways' : 'أبرز الاستنتاجات التنفيذية'}
              </h3>
              <ul className="space-y-2 text-sm text-[#43474d] dark:text-[#a8bdd6]">
                {localizedActiveReport.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-[#0d9488] dark:text-[#5eead4] shrink-0 mt-1" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
