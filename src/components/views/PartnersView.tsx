import React, { useMemo, useState } from 'react';
import { Briefcase, Building2, CheckCircle2, PlusCircle, Users, X } from 'lucide-react';
import {
  AppView,
  PartnerCandidate,
  PartnerOpportunity,
  PartnerOpportunityType,
  PartnerRegistration,
} from '../../types/platform';
import { usePreferences } from '../../context/PreferencesContext';
import {
  computePartnerMetrics,
  createPartnerOpportunityRecord,
  filterPartnerOpportunities,
} from '../../utils/portals';
import { RolePortalSwitcher } from '../RolePortalSwitcher';

interface PartnersViewProps {
  opportunities: PartnerOpportunity[];
  onAddOpportunity: (
    opp: Omit<PartnerOpportunity, 'id' | 'applicantsCount' | 'status' | 'postedDate'>,
  ) => void;
  candidates: PartnerCandidate[];
  onInviteCandidate: (candidateId: string) => void;
  registrations: PartnerRegistration[];
  onRegisterPartner: (reg: Omit<PartnerRegistration, 'id' | 'submittedAt'>) => void;
  onNavigate: (view: AppView) => void;
}

type PartnerTab = 'opportunities' | 'candidates' | 'onboarding';
type RegistryCategory = 'all' | 'jobs' | 'training' | 'funding';

export const PartnersView: React.FC<PartnersViewProps> = ({
  opportunities,
  onAddOpportunity,
  candidates,
  onInviteCandidate,
  registrations,
  onRegisterPartner,
  onNavigate,
}) => {
  const { language } = usePreferences();
  const [activeTab, setActiveTab] = useState<PartnerTab>('opportunities');
  const [registryFilter, setRegistryFilter] = useState<RegistryCategory>('all');
  const [minReadiness, setMinReadiness] = useState(80);

  // Opportunity / Training Program / Funding Initiative Form State
  const [oppTitle, setOppTitle] = useState('');
  const [oppOrg, setOppOrg] = useState('شركة التقنية المتقدمة المحدودة');
  const [oppSector, setOppSector] = useState('التقنية والذكاء الاصطناعي');
  const [oppType, setOppType] = useState<PartnerOpportunityType>('برنامج تدريبي');
  const [oppCity, setOppCity] = useState('الرياض');
  const [oppSalary, setOppSalary] = useState('ممول 100% · شهادة معتمدة');
  const [oppSkills, setOppSkills] = useState('تحليل البيانات، Python، إدارة المشاريع');
  const [oppError, setOppError] = useState<string | null>(null);
  const [oppFeedback, setOppFeedback] = useState<string | null>(null);

  // Partner Onboarding Form State
  const [regOrgName, setRegOrgName] = useState('');
  const [regCr, setRegCr] = useState('');
  const [regSector, setRegSector] = useState('النقل والخدمات اللوجستية');
  const [regType, setRegType] = useState('استقطاب خريجي المعسكرات والتدريب المنتهي بالتوظيف');
  const [regEmail, setRegEmail] = useState('');
  const [regSuccess, setRegSuccess] = useState<string | null>(null);

  const metrics = useMemo(
    () => computePartnerMetrics(opportunities, candidates, registrations),
    [opportunities, candidates, registrations],
  );

  const visibleOpportunities = useMemo(
    () => filterPartnerOpportunities(opportunities, registryFilter),
    [opportunities, registryFilter],
  );

  const filteredCandidates = useMemo(
    () => candidates.filter((c) => c.readinessScore >= minReadiness),
    [candidates, minReadiness],
  );

  const handleOppSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = createPartnerOpportunityRecord({
      title: oppTitle,
      organization: oppOrg,
      sector: oppSector,
      type: oppType,
      city: oppCity,
      salaryRange: oppSalary,
      skillsRaw: oppSkills,
    });

    if (res.ok === false) {
      setOppError(res.error);
      setOppFeedback(null);
      return;
    }

    onAddOpportunity({
      title: res.value.title,
      organization: res.value.organization,
      sector: res.value.sector,
      type: res.value.type,
      city: res.value.city,
      salaryRange: res.value.salaryRange,
      skills: res.value.skills,
    });
    setOppError(null);
    setOppFeedback(
      language === 'en'
        ? `Published "${res.value.title}" (${res.value.type}) to the shared opportunities feed.`
        : `تم اعتماد ونشر «${res.value.title}» (${res.value.type}) في السجل المشترك بنجاح.`,
    );
    setOppTitle('');
  };

  const handleRegSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regOrgName.trim() || !regCr.trim() || !regEmail.includes('@')) return;
    onRegisterPartner({
      orgName: regOrgName.trim(),
      crNumber: regCr.trim(),
      sector: regSector,
      partnershipType: regType,
      email: regEmail.trim(),
    });
    setRegSuccess(
      `تم تسجيل طلب الشراكة المؤسسية لـ «${regOrgName.trim()}» واعتماده في قائمة الشركاء.`,
    );
    setRegOrgName('');
    setRegCr('');
    setRegEmail('');
  };

  return (
    <div className="max-w-[1360px] mx-auto px-4 md:px-10 py-10 space-y-8">
      <RolePortalSwitcher currentView="partners" onNavigate={onNavigate} />

      {/* B2B Portal Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#dce4ee] dark:border-[#1e3550] pb-7">
        <div className="space-y-2">
          <div className="text-xs font-bold text-[#006a61] dark:text-[#5eead4]">
            {language === 'en'
              ? 'Employers, Training Providers & Funding Entities Portal (B2B)'
              : 'بوابة أرباب العمل والجهات التدريبية والتمويلية'}
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-[#001428] dark:text-white leading-tight">
            {language === 'en'
              ? 'Partners, Training & Funding Hub'
              : 'منصة الشركاء والفرص والبرامج التمويلية'}
          </h1>
          <p className="text-base text-[#43474d] dark:text-[#a8bdd6] max-w-[65ch]">
            {language === 'en'
              ? 'Publish new training programs, job roles, or funding initiatives live to the shared platform state and explore verified candidates.'
              : 'أضف برامج تدريبية، فرص توظيف مباشر، أو مبادرات دعم وتمويل لتظهر فورياً في السجل المشترك وبوابة المستفيد، وتابع مؤشرات الأداء.'}
          </p>
        </div>

        {/* 3-Tab Switcher */}
        <div
          role="tablist"
          aria-label="أقسام بوابة الشركاء"
          className="inline-flex flex-wrap gap-1.5 p-1.5 rounded-xl bg-[#eef2f6] dark:bg-[#0b1b2e] border border-[#dce4ee] dark:border-[#1e3550] shrink-0"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'opportunities'}
            onClick={() => setActiveTab('opportunities')}
            className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-bold whitespace-nowrap transition-colors ${
              activeTab === 'opportunities'
                ? 'bg-[#0f2942] dark:bg-[#0d9488] text-white'
                : 'text-[#0f2942] dark:text-[#cbd5e1] hover:bg-white dark:hover:bg-[#17304d]'
            }`}
          >
            {language === 'en'
              ? `Programs, Jobs & Funding (${opportunities.length})`
              : `الفرص والبرامج والتمويل (${opportunities.length})`}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'candidates'}
            onClick={() => setActiveTab('candidates')}
            className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-bold whitespace-nowrap transition-colors ${
              activeTab === 'candidates'
                ? 'bg-[#0f2942] dark:bg-[#0d9488] text-white'
                : 'text-[#0f2942] dark:text-[#cbd5e1] hover:bg-white dark:hover:bg-[#17304d]'
            }`}
          >
            {language === 'en'
              ? `Talent Pool (${candidates.length})`
              : `دليل الكفاءات المرشحة (${candidates.length})`}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'onboarding'}
            onClick={() => setActiveTab('onboarding')}
            className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-bold whitespace-nowrap transition-colors ${
              activeTab === 'onboarding'
                ? 'bg-[#0f2942] dark:bg-[#0d9488] text-white'
                : 'text-[#0f2942] dark:text-[#cbd5e1] hover:bg-white dark:hover:bg-[#17304d]'
            }`}
          >
            {language === 'en' ? 'Partner Onboarding' : 'تسجيل شراكة مؤسسية'}
          </button>
        </div>
      </div>

      {/* Key Partner Metrics Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="card-elevated rounded-2xl p-6">
          <div className="text-xs font-medium text-[#43474d] dark:text-[#a8bdd6]">
            إجمالي الفرص والبرامج النشطة
          </div>
          <div className="text-2xl font-bold text-[#001428] dark:text-white tabular-nums mt-1.5">
            {metrics.totalOpportunities}
          </div>
          <div className="text-xs text-[#43474d] dark:text-[#a8bdd6] tabular-nums mt-1">
            {metrics.jobsCount} توظيف · {metrics.trainingCount} تدريب · {metrics.fundingCount} تمويل
          </div>
        </div>
        <div className="card-elevated rounded-2xl p-6">
          <div className="text-xs font-medium text-[#43474d] dark:text-[#a8bdd6]">
            الكفاءات الجاهزة للاستقطاب
          </div>
          <div className="text-2xl font-bold text-[#006a61] dark:text-[#5eead4] tabular-nums mt-1.5">
            {metrics.readyCandidatesCount} مرشحين نوعيين
          </div>
          <div className="text-xs text-[#43474d] dark:text-[#a8bdd6] mt-1">
            مؤهلون وفق مقاييس RIASEC
          </div>
        </div>
        <div className="card-elevated rounded-2xl p-6">
          <div className="text-xs font-medium text-[#43474d] dark:text-[#a8bdd6]">
            الدعوات المرسلة للمقابلات
          </div>
          <div className="text-2xl font-bold text-[#b45309] dark:text-[#ffb77d] tabular-nums mt-1.5">
            {metrics.invitedCandidatesCount}
          </div>
          <div className="text-xs text-[#43474d] dark:text-[#a8bdd6] mt-1">
            مقابلات نشطة مع الشركاء
          </div>
        </div>
        <div className="card-elevated rounded-2xl p-6">
          <div className="text-xs font-medium text-[#43474d] dark:text-[#a8bdd6]">
            الجهات الشريكة المسجلة
          </div>
          <div className="text-2xl font-bold text-[#001428] dark:text-white tabular-nums mt-1.5">
            {metrics.partnerOrgsCount} جهة
          </div>
          <div className="text-xs text-[#43474d] dark:text-[#a8bdd6] mt-1">
            توظيف وتدريب وتمويل وطني
          </div>
        </div>
      </div>

      {/* TAB 1: Post Training / Job / Funding Initiative + Active Registry */}
      {activeTab === 'opportunities' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Form (5 cols) */}
          <section className="lg:col-span-5 card-elevated rounded-2xl p-7 space-y-5">
            <div className="flex items-center gap-2 border-b border-[#ebeef1] dark:border-[#1e3550] pb-4">
              <PlusCircle className="w-5 h-5 text-[#d97706] dark:text-[#ffb77d]" />
              <h2 className="text-lg font-bold text-[#001428] dark:text-white">
                نشر برنامج تدريبي أو فرصة توظيف أو تمويل
              </h2>
            </div>

            {oppError && (
              <div
                role="alert"
                className="bg-[#ba1a1a]/10 border border-[#ba1a1a]/30 rounded-xl p-3 text-xs font-bold text-[#ba1a1a] dark:text-[#ffb4ab]"
              >
                {oppError}
              </div>
            )}

            {oppFeedback && (
              <div
                role="status"
                className="bg-[#059669]/10 dark:bg-[#059669]/20 border border-[#059669]/30 rounded-xl p-3.5 space-y-2"
              >
                <div className="flex items-start justify-between gap-2 text-xs font-bold text-[#006a61] dark:text-[#5eead4]">
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>{oppFeedback}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setOppFeedback(null)}
                    aria-label="إغلاق إشعار النشر"
                    className="text-[#43474d] dark:text-[#a8bdd6]"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('dashboard')}
                  className="px-3 py-1.5 rounded-lg bg-[#006a61] text-white text-xs font-bold"
                >
                  معاينة في بوابة المستفيد
                </button>
              </div>
            )}

            <form onSubmit={handleOppSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="opp-type"
                  className="block text-xs font-bold text-[#0f2942] dark:text-[#cbd5e1]"
                >
                  نوع الطرح (توظيف / تدريب / دعم وتمويل)
                </label>
                <select
                  id="opp-type"
                  value={oppType}
                  onChange={(e) => setOppType(e.target.value as PartnerOpportunityType)}
                  className="w-full h-11 px-3 rounded-lg border border-[#dce4ee] dark:border-[#1e3550] bg-[#f7fafd] dark:bg-[#0b1b2e] text-sm font-semibold text-[#181c1e] dark:text-[#f1f5f9]"
                >
                  <option value="برنامج تدريبي">برنامج تدريبي</option>
                  <option value="توظيف مباشر">توظيف مباشر</option>
                  <option value="تدريب منتهي بالتوظيف">تدريب منتهي بالتوظيف</option>
                  <option value="برنامج تمهير">برنامج تمهير</option>
                  <option value="مبادرة دعم وتمويل">مبادرة دعم وتمويل</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="opp-title"
                  className="block text-xs font-bold text-[#0f2942] dark:text-[#cbd5e1]"
                >
                  عنوان الفرصة / البرنامج / المبادرة
                </label>
                <input
                  id="opp-title"
                  type="text"
                  value={oppTitle}
                  onChange={(e) => setOppTitle(e.target.value)}
                  placeholder="مثال: معسكر الذكاء الاصطناعي أو منحة دعم الشهادات المهنية"
                  className="w-full h-11 px-3 rounded-lg border border-[#dce4ee] dark:border-[#1e3550] bg-[#f7fafd] dark:bg-[#0b1b2e] text-sm text-[#181c1e] dark:text-[#f1f5f9] placeholder:text-[#64748b] dark:placeholder:text-[#7a92ae] focus:outline-none focus:border-[#0d9488]"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="opp-org"
                  className="block text-xs font-bold text-[#0f2942] dark:text-[#cbd5e1]"
                >
                  اسم الجهة / الشركة / الصندوق الداعم
                </label>
                <input
                  id="opp-org"
                  type="text"
                  value={oppOrg}
                  onChange={(e) => setOppOrg(e.target.value)}
                  className="w-full h-11 px-3 rounded-lg border border-[#dce4ee] dark:border-[#1e3550] bg-[#f7fafd] dark:bg-[#0b1b2e] text-sm text-[#181c1e] dark:text-[#f1f5f9] focus:outline-none focus:border-[#0d9488]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label
                    htmlFor="opp-sector"
                    className="block text-xs font-bold text-[#0f2942] dark:text-[#cbd5e1]"
                  >
                    القطاع
                  </label>
                  <select
                    id="opp-sector"
                    value={oppSector}
                    onChange={(e) => setOppSector(e.target.value)}
                    className="w-full h-11 px-2.5 rounded-lg border border-[#dce4ee] dark:border-[#1e3550] bg-[#f7fafd] dark:bg-[#0b1b2e] text-xs font-semibold text-[#181c1e] dark:text-[#f1f5f9]"
                  >
                    <option value="التقنية والذكاء الاصطناعي">التقنية والذكاء الاصطناعي</option>
                    <option value="النقل والخدمات اللوجستية">النقل والخدمات اللوجستية</option>
                    <option value="الطاقة المتجددة والصناعة">الطاقة المتجددة والصناعة</option>
                    <option value="المالية والأعمال">المالية والأعمال</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="opp-city"
                    className="block text-xs font-bold text-[#0f2942] dark:text-[#cbd5e1]"
                  >
                    المدينة / النمط
                  </label>
                  <select
                    id="opp-city"
                    value={oppCity}
                    onChange={(e) => setOppCity(e.target.value)}
                    className="w-full h-11 px-2.5 rounded-lg border border-[#dce4ee] dark:border-[#1e3550] bg-[#f7fafd] dark:bg-[#0b1b2e] text-xs font-semibold text-[#181c1e] dark:text-[#f1f5f9]"
                  >
                    <option value="الرياض">الرياض</option>
                    <option value="جدة">جدة</option>
                    <option value="الدمام">الدمام</option>
                    <option value="عن بُعد">عن بُعد</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="opp-salary"
                  className="block text-xs font-bold text-[#0f2942] dark:text-[#cbd5e1]"
                >
                  نطاق الراتب / قيمة التمويل / عدد المقاعد
                </label>
                <input
                  id="opp-salary"
                  type="text"
                  value={oppSalary}
                  onChange={(e) => setOppSalary(e.target.value)}
                  className="w-full h-11 px-3 rounded-lg border border-[#dce4ee] dark:border-[#1e3550] bg-[#f7fafd] dark:bg-[#0b1b2e] text-xs text-[#181c1e] dark:text-[#f1f5f9] tabular-nums"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="opp-skills"
                  className="block text-xs font-bold text-[#0f2942] dark:text-[#cbd5e1]"
                >
                  المهارات أو شروط الأهلية (مفصولة بفاصلة)
                </label>
                <input
                  id="opp-skills"
                  type="text"
                  value={oppSkills}
                  onChange={(e) => setOppSkills(e.target.value)}
                  className="w-full h-11 px-3 rounded-lg border border-[#dce4ee] dark:border-[#1e3550] bg-[#f7fafd] dark:bg-[#0b1b2e] text-xs text-[#181c1e] dark:text-[#f1f5f9]"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-lg bg-[#d97706] hover:bg-[#b45309] text-white text-sm font-bold transition-colors"
              >
                اعتماد ونشر في المنصة الآن
              </button>
            </form>
          </section>

          {/* Listings Registry (7 cols) */}
          <section className="lg:col-span-7 card-elevated rounded-2xl p-7 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#ebeef1] dark:border-[#1e3550] pb-4">
              <div className="flex items-center gap-2">
                <Briefcase className="w-5 h-5 text-[#0d9488] dark:text-[#2dd4bf]" />
                <h2 className="text-lg font-bold text-[#001428] dark:text-white">
                  السجل المشترك للفرص والبرامج والتمويل
                </h2>
              </div>
              <span className="text-xs font-semibold text-[#43474d] dark:text-[#a8bdd6] tabular-nums">
                {visibleOpportunities.length} / {opportunities.length}
              </span>
            </div>

            {/* Category Filter Controls */}
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'all', label: 'الكل' },
                  { id: 'jobs', label: 'فرص التوظيف' },
                  { id: 'training', label: 'البرامج التدريبية' },
                  { id: 'funding', label: 'الدعم والتمويل' },
                ] as { id: RegistryCategory; label: string }[]
              ).map((cat) => {
                const active = registryFilter === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setRegistryFilter(cat.id)}
                    aria-pressed={active}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-[#0f2942] dark:bg-[#0d9488] text-white'
                        : 'bg-[#f4f7fa] dark:bg-[#0b1b2e] text-[#43474d] dark:text-[#a8bdd6] border border-[#dce4ee] dark:border-[#1e3550] hover:border-[#0d9488]'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>

            <div className="divide-y divide-[#ebeef1] dark:divide-[#1e3550]">
              {visibleOpportunities.map((opp) => (
                <div key={opp.id} className="py-4 space-y-2">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="text-xs text-[#006a61] dark:text-[#5eead4] font-semibold">
                        {opp.type} · {opp.sector} · {opp.city}
                      </div>
                      <h3 className="text-base font-bold text-[#001428] dark:text-white mt-0.5">
                        {opp.title}
                      </h3>
                      <div className="text-xs text-[#43474d] dark:text-[#a8bdd6]">
                        {opp.organization} · {opp.postedDate}
                      </div>
                    </div>
                    <span className="text-xs font-bold text-[#006a61] dark:text-[#5eead4] shrink-0">
                      {opp.status}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#43474d] dark:text-[#a8bdd6] pt-1">
                    <span className="tabular-nums font-semibold text-[#0f2942] dark:text-[#e2e8f0]">
                      المقابل / الدعم: {opp.salaryRange}
                    </span>
                    <span>المهارات: {opp.skills.join(' · ')}</span>
                    <span className="tabular-nums">المتقدمون: {opp.applicantsCount}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* TAB 2: Talent Candidate Pipeline */}
      {activeTab === 'candidates' && (
        <section className="card-elevated rounded-2xl p-6 md:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#ebeef1] dark:border-[#1e3550] pb-4">
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-[#0d9488] dark:text-[#2dd4bf]" />
              <div>
                <h2 className="text-xl font-bold text-[#001428] dark:text-white">
                  دليل الكفاءات الوطنية المؤهلة
                </h2>
                <p className="text-xs text-[#43474d] dark:text-[#a8bdd6]">
                  مرشحون أتموا مقاييس RIASEC وبرامج التأهيل المعتمدة مع إمكانية إرسال دعوة مقابلة فورية.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <label
                htmlFor="min-readiness"
                className="text-xs font-bold text-[#0f2942] dark:text-[#cbd5e1]"
              >
                الحد الأدنى للجاهزية: <span className="tabular-nums">{minReadiness}%</span>
              </label>
              <input
                id="min-readiness"
                type="range"
                min={70}
                max={95}
                step={5}
                value={minReadiness}
                onChange={(e) => setMinReadiness(Number(e.target.value))}
                className="accent-[#0d9488]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredCandidates.map((cand) => (
              <div
                key={cand.id}
                className="border border-[#dce4ee] dark:border-[#1e3550] dark:bg-[#0b1b2e] rounded-xl p-5 flex flex-col justify-between space-y-4"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div className="w-11 h-11 rounded-lg bg-[#0f2942] dark:bg-[#0d9488] text-white font-bold text-sm flex items-center justify-center shrink-0">
                      {cand.initials}
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-[#0d9488] dark:text-[#5eead4]">
                        {cand.track} · رمز {cand.riasecCode}
                      </div>
                      <h3 className="text-base font-bold text-[#001428] dark:text-white">
                        {cand.codeName}
                      </h3>
                      <div className="text-xs text-[#43474d] dark:text-[#a8bdd6] mt-0.5">
                        {cand.qualification}
                      </div>
                    </div>
                  </div>
                  <div className="rtl:text-left ltr:text-right shrink-0">
                    <div className="text-xs text-[#43474d] dark:text-[#a8bdd6]">الجاهزية</div>
                    <div className="text-lg font-bold text-[#d97706] dark:text-[#ffb77d] tabular-nums">
                      {cand.readinessScore}%
                    </div>
                  </div>
                </div>

                <div className="text-xs text-[#43474d] dark:text-[#a8bdd6]">
                  <span className="font-bold text-[#0f2942] dark:text-[#cbd5e1]">
                    المهارات البارزة:{' '}
                  </span>
                  {cand.topSkills.join(' · ')}
                </div>

                <div className="pt-3 border-t border-[#ebeef1] dark:border-[#1e3550] flex items-center justify-end">
                  {cand.invited ? (
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#006a61] dark:text-[#5eead4]">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>تم إرسال دعوة المقابلة</span>
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onInviteCandidate(cand.id)}
                      className="px-5 py-2 rounded-lg bg-[#0f2942] dark:bg-[#0d9488] hover:bg-[#1b3b5d] dark:hover:bg-[#006a61] text-white text-xs font-bold transition-colors"
                    >
                      دعوة للمقابلة الوظيفية
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* TAB 3: Partner Onboarding Registration */}
      {activeTab === 'onboarding' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <section className="lg:col-span-7 card-elevated rounded-2xl p-6 md:p-8 space-y-5">
            <div className="flex items-center gap-2 border-b border-[#ebeef1] dark:border-[#1e3550] pb-4">
              <Building2 className="w-5 h-5 text-[#0d9488] dark:text-[#2dd4bf]" />
              <h2 className="text-xl font-bold text-[#001428] dark:text-white">
                تقديم طلب شراكة مؤسسية جديدة
              </h2>
            </div>

            {regSuccess && (
              <div
                role="status"
                className="bg-[#059669]/10 dark:bg-[#059669]/20 border border-[#059669]/30 rounded-xl p-4 text-sm font-bold text-[#006a61] dark:text-[#5eead4] flex items-center gap-2"
              >
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                <span>{regSuccess}</span>
              </div>
            )}

            <form onSubmit={handleRegSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="reg-org"
                    className="block text-xs font-bold text-[#0f2942] dark:text-[#cbd5e1]"
                  >
                    اسم الجهة / الشركة
                  </label>
                  <input
                    id="reg-org"
                    type="text"
                    required
                    value={regOrgName}
                    onChange={(e) => setRegOrgName(e.target.value)}
                    placeholder="مثال: شركة البنية الرقمية الوطنية"
                    className="w-full h-11 px-3 rounded-lg border border-[#dce4ee] dark:border-[#1e3550] bg-[#f7fafd] dark:bg-[#0b1b2e] text-sm text-[#181c1e] dark:text-[#f1f5f9] placeholder:text-[#64748b] dark:placeholder:text-[#7a92ae]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label
                    htmlFor="reg-cr"
                    className="block text-xs font-bold text-[#0f2942] dark:text-[#cbd5e1]"
                  >
                    رقم السجل التجاري / الترخيص
                  </label>
                  <input
                    id="reg-cr"
                    type="text"
                    required
                    value={regCr}
                    onChange={(e) => setRegCr(e.target.value)}
                    placeholder="1010XXXXXX"
                    className="w-full h-11 px-3 rounded-lg border border-[#dce4ee] dark:border-[#1e3550] bg-[#f7fafd] dark:bg-[#0b1b2e] text-sm text-[#181c1e] dark:text-[#f1f5f9] tabular-nums"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="reg-sector"
                    className="block text-xs font-bold text-[#0f2942] dark:text-[#cbd5e1]"
                  >
                    القطاع الرئيسي
                  </label>
                  <select
                    id="reg-sector"
                    value={regSector}
                    onChange={(e) => setRegSector(e.target.value)}
                    className="w-full h-11 px-3 rounded-lg border border-[#dce4ee] dark:border-[#1e3550] bg-[#f7fafd] dark:bg-[#0b1b2e] text-sm text-[#181c1e] dark:text-[#f1f5f9]"
                  >
                    <option value="النقل والخدمات اللوجستية">النقل والخدمات اللوجستية</option>
                    <option value="التقنية والذكاء الاصطناعي">التقنية والذكاء الاصطناعي</option>
                    <option value="الطاقة المتجددة والصناعة">الطاقة المتجددة والصناعة</option>
                    <option value="الرعاية الصحية">الرعاية الصحية</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label
                    htmlFor="reg-email"
                    className="block text-xs font-bold text-[#0f2942] dark:text-[#cbd5e1]"
                  >
                    البريد المؤسسي لجهة التوظيف
                  </label>
                  <input
                    id="reg-email"
                    type="email"
                    required
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="hr@company.sa"
                    className="w-full h-11 px-3 rounded-lg border border-[#dce4ee] dark:border-[#1e3550] bg-[#f7fafd] dark:bg-[#0b1b2e] text-sm text-[#181c1e] dark:text-[#f1f5f9]"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="reg-type"
                  className="block text-xs font-bold text-[#0f2942] dark:text-[#cbd5e1]"
                >
                  نطاق الشراكة المطلوب
                </label>
                <select
                  id="reg-type"
                  value={regType}
                  onChange={(e) => setRegType(e.target.value)}
                  className="w-full h-11 px-3 rounded-lg border border-[#dce4ee] dark:border-[#1e3550] bg-[#f7fafd] dark:bg-[#0b1b2e] text-sm text-[#181c1e] dark:text-[#f1f5f9]"
                >
                  <option value="استقطاب خريجي المعسكرات والتدريب المنتهي بالتوظيف">
                    استقطاب خريجي المعسكرات والتدريب المنتهي بالتوظيف
                  </option>
                  <option value="توظيف الكفاءات العسكرية المتحولة">
                    توظيف الكفاءات العسكرية المتحولة
                  </option>
                  <option value="تقديم برامج تدريبية أو مبادرات تمويلية">
                    تقديم برامج تدريبية أو مبادرات تمويلية
                  </option>
                </select>
              </div>

              <button
                type="submit"
                className="px-6 py-3 rounded-lg bg-[#d97706] hover:bg-[#b45309] text-white text-sm font-bold"
              >
                إرسال طلب الانضمام للشركاء
              </button>
            </form>
          </section>

          <section className="lg:col-span-5 bg-[#f1f4f7] dark:bg-[#0b1b2e] border border-[#dce4ee] dark:border-[#1e3550] rounded-2xl p-6 space-y-4">
            <h3 className="text-base font-bold text-[#001428] dark:text-white">
              الشركاء المنضمون حديثاً
            </h3>
            <div className="space-y-3">
              {registrations.map((r) => (
                <div
                  key={r.id}
                  className="bg-white dark:bg-[#10243b] border border-[#dce4ee] dark:border-[#1e3550] rounded-xl p-4 space-y-1"
                >
                  <div className="text-sm font-bold text-[#001428] dark:text-white">{r.orgName}</div>
                  <div className="text-xs text-[#006a61] dark:text-[#5eead4] font-semibold">
                    {r.sector}
                  </div>
                  <div className="text-xs text-[#43474d] dark:text-[#a8bdd6]">
                    {r.partnershipType} · سجل {r.crNumber}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
