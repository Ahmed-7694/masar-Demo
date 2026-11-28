import React, { useMemo, useState } from 'react';
import {
  Building2,
  Check,
  CheckCircle2,
  GraduationCap,
  Search,
  ShieldCheck,
  User,
  X,
} from 'lucide-react';
import { ORG_TRAINING_PACKAGES, TRAINING_PROGRAMS } from '../../data/mockData';
import {
  AppView,
  EligibilityInput,
  EligibilityResult,
  KnowledgeResourceTab,
  OrgTrainingPackage,
  OrgTrainingRequest,
  TrainingProgram,
} from '../../types/platform';
import { evaluateTrainingEligibility } from '../../utils/riasec';
import { createOrgTrainingRequest, filterTrainingCatalog } from '../../utils/catalog';
import {
  getLocalizedOrgPackage,
  getLocalizedOrgRequest,
  getLocalizedProgram,
  translateTerm,
} from '../../data/enCatalog';
import { usePreferences } from '../../context/PreferencesContext';
import { AppLanguage } from '../../utils/preferences';

interface TrainingViewProps {
  enrolledProgramIds: string[];
  onEnrollProgram: (programId: string) => void;
  orgRequests: OrgTrainingRequest[];
  onSubmitOrgRequest: (req: OrgTrainingRequest) => void;
  onOpenResourceTab: (tab: KnowledgeResourceTab) => void;
  onNavigate: (view: AppView) => void;
}

type ServiceTrackTab = 'all' | 'individuals' | 'organizations';

const CATEGORIES = [
  'الكل',
  'معسكرات تقنية',
  'شهادات احترافية',
  'برامج التوطين',
  'تأهيل العسكريين',
  'مسارات الدبلوم التنفيذي',
];

const STUDY_MODES = ['الكل', 'عن بُعد', 'حضوري', 'مدمج'];

function formatWeeks(weeks: number, language: AppLanguage): string {
  if (language === 'en') {
    return weeks === 1 ? '1 Week' : `${weeks} Weeks`;
  }
  if (weeks === 1) return 'أسبوع واحد';
  if (weeks === 2) return 'أسبوعان';
  if (weeks >= 3 && weeks <= 10) return `${weeks} أسابيع`;
  return `${weeks} أسبوعاً`;
}

function formatSeats(seats: number, language: AppLanguage): string {
  if (language === 'en') {
    return seats === 1 ? '1 Seat' : `${seats} Seats`;
  }
  if (seats === 1) return 'مقعد واحد';
  if (seats === 2) return 'مقعدان';
  if (seats >= 3 && seats <= 10) return `${seats} مقاعد`;
  return `${seats} مقعداً`;
}

export const TrainingView: React.FC<TrainingViewProps> = ({
  enrolledProgramIds,
  onEnrollProgram,
  orgRequests,
  onSubmitOrgRequest,
  onOpenResourceTab,
  onNavigate,
}) => {
  const { t, language } = usePreferences();
  const isEn = language === 'en';
  const [serviceTrack, setServiceTrack] = useState<ServiceTrackTab>('all');
  const [selectedCategory, setSelectedCategory] = useState('الكل');
  const [selectedMode, setSelectedMode] = useState('الكل');
  const [searchQuery, setSearchQuery] = useState('');

  // Eligibility checker state
  const [eligInput, setEligInput] = useState<EligibilityInput>({
    education: 'بكالوريوس',
    status: 'باحث عن عمل',
    yearsExperience: 2,
    preferredSector: 'الكل',
  });
  const [eligResult, setEligResult] = useState<EligibilityResult | null>(null);

  // Individual Enrollment Modal state
  const [enrollingProgram, setEnrollingProgram] = useState<TrainingProgram | null>(null);
  const [applicantNameOverride, setApplicantNameOverride] = useState<string | null>(null);
  const applicantName =
    applicantNameOverride ?? (isEn ? 'Ahmed Abdullah Al-Qahtani' : 'أحمد بن عبدالله القحطاني');
  const [applicantPhone, setApplicantPhone] = useState('0551234567');
  const [applicantEmail, setApplicantEmail] = useState('ahmed.q@masar.sa');
  const [formError, setFormError] = useState('');

  // Organization Training Request Modal state
  const [selectedOrgPkg, setSelectedOrgPkg] = useState<OrgTrainingPackage | null>(null);
  const [orgName, setOrgName] = useState('');
  const [orgContactName, setOrgContactName] = useState('');
  const [orgContactEmail, setOrgContactEmail] = useState('');
  const [orgTraineesCount, setOrgTraineesCount] = useState(15);
  const [orgPreferredMode, setOrgPreferredMode] =
    useState<OrgTrainingRequest['preferredMode']>('مدمج تفاعلي');
  const [orgNotes, setOrgNotes] = useState('');
  const [orgFormError, setOrgFormError] = useState('');

  const [confirmMessage, setConfirmMessage] = useState<string | null>(null);

  const filteredPrograms = useMemo(
    () =>
      filterTrainingCatalog(TRAINING_PROGRAMS, selectedCategory, selectedMode, searchQuery, language),
    [selectedCategory, selectedMode, searchQuery, language],
  );

  const handleCheckEligibility = (e: React.FormEvent) => {
    e.preventDefault();
    const res = evaluateTrainingEligibility(eligInput, TRAINING_PROGRAMS, language);
    setEligResult(res);
  };

  const handleSubmitEnrollment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!enrollingProgram) return;
    if (
      !applicantName.trim() ||
      !applicantEmail.includes('@') ||
      applicantPhone.trim().length < 8
    ) {
      setFormError(
        isEn
          ? 'Please verify your full name, email address, and mobile number.'
          : 'يرجى التحقق من إدخال الاسم الكامل، البريد الإلكتروني، ورقم الجوال بشكل صحيح.',
      );
      return;
    }
    setFormError('');
    onEnrollProgram(enrollingProgram.id);
    const localizedTitle = getLocalizedProgram(enrollingProgram, language).title;
    setConfirmMessage(
      isEn
        ? `Provisional enrollment in "${localizedTitle}" confirmed and added to your Beneficiary Portal.`
        : `تم تأكيد تسجيلك المبدئي في «${localizedTitle}» وإضافته إلى لوحة المستفيد.`,
    );
    setEnrollingProgram(null);
  };

  const handleOpenOrgModal = (pkg: OrgTrainingPackage) => {
    setOrgFormError('');
    setOrgPreferredMode(pkg.deliveryMode);
    setOrgTraineesCount(pkg.minCohortSize);
    setSelectedOrgPkg(pkg);
  };

  const handleSubmitOrgRequestForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrgPkg) return;
    const localizedPkg = getLocalizedOrgPackage(selectedOrgPkg, language);
    const result = createOrgTrainingRequest(
      {
        organizationName: orgName,
        contactName: orgContactName,
        contactEmail: orgContactEmail,
        packageId: selectedOrgPkg.id,
        packageTitle: localizedPkg.title,
        traineesCount: orgTraineesCount,
        preferredMode: orgPreferredMode,
        notes: orgNotes,
      },
      language,
    );

    if (!result.ok) {
      setOrgFormError(result.error);
      return;
    }

    onSubmitOrgRequest(result.request);
    setConfirmMessage(
      isEn
        ? `Corporate training request for "${result.request.organizationName}" (${result.request.traineesCount} trainees) submitted successfully.`
        : `تم استلام طلب التدريب المؤسسي لجهة «${result.request.organizationName}» (${result.request.traineesCount} متدرباً) بنجاح.`,
    );
    setOrgFormError('');
    setOrgName('');
    setOrgContactName('');
    setOrgContactEmail('');
    setOrgNotes('');
    setSelectedOrgPkg(null);
  };

  const showIndividuals = serviceTrack === 'all' || serviceTrack === 'individuals';
  const showOrganizations = serviceTrack === 'all' || serviceTrack === 'organizations';

  return (
    <div className="max-w-[1360px] mx-auto px-4 md:px-10 py-12 space-y-12">
      {/* Page Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#dce4ee] dark:border-[#1e3550] pb-7">
        <div className="space-y-2">
          <div className="text-xs font-bold text-[#006a61] dark:text-[#5eead4]">
            {t.sections.training.kicker}
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-[#001428] dark:text-white leading-tight text-balance">
            {t.sections.training.title}
          </h1>
          <p className="text-base text-[#43474d] dark:text-[#a8bdd6] max-w-[65ch]">
            {t.sections.training.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <div className="flex items-center gap-3 text-sm card-elevated rounded-xl px-5 py-3">
            <GraduationCap className="w-5 h-5 text-[#0d9488] dark:text-[#2dd4bf]" />
            <span className="text-[#43474d] dark:text-[#a8bdd6]">
              {t.sections.training.enrolledLabel}{' '}
              <strong className="text-[#001428] dark:text-white tabular-nums">
                {enrolledProgramIds.length}
              </strong>
            </span>
          </div>
          <div className="flex items-center gap-3 text-sm card-elevated rounded-xl px-5 py-3">
            <Building2 className="w-5 h-5 text-[#d97706] dark:text-[#ffb77d]" />
            <span className="text-[#43474d] dark:text-[#a8bdd6]">
              {isEn ? 'Org Requests:' : 'طلبات المؤسسات:'}{' '}
              <strong className="text-[#001428] dark:text-white tabular-nums">
                {orgRequests.length}
              </strong>
            </span>
          </div>
        </div>
      </div>

      {/* Confirmation Banner */}
      {confirmMessage && (
        <div
          role="status"
          className="bg-[#059669]/10 dark:bg-[#059669]/20 border border-[#059669]/30 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
        >
          <div className="flex items-center gap-2.5 text-sm font-bold text-[#006a61] dark:text-[#5eead4]">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <span>{confirmMessage}</span>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="px-4 py-1.5 rounded-lg bg-[#006a61] text-white text-xs font-bold hover:bg-[#005049]"
            >
              {isEn ? 'View in Beneficiary Portal' : 'عرض في لوحة المستفيد'}
            </button>
            <button
              type="button"
              onClick={() => setConfirmMessage(null)}
              aria-label={isEn ? 'Dismiss notice' : 'إخفاء التنبيه'}
              className="text-[#43474d] dark:text-[#a8bdd6] hover:text-[#001428] dark:hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Service Track Comparison & Segmented Switcher (Individuals vs Organizations) */}
      <section className="card-elevated rounded-2xl p-6 md:p-8 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#ebeef1] dark:border-[#1e3550] pb-5">
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-[#001428] dark:text-white">
              {isEn
                ? 'Training Service Tracks: Individuals vs. Organizations'
                : 'مسارات الخدمة التدريبية: للأفراد والمؤسسات والجهات'}
            </h2>
            <p className="text-sm text-[#43474d] dark:text-[#a8bdd6]">
              {isEn
                ? 'Compare individual upskilling services with bespoke corporate localization and cohort training tracks.'
                : 'قارن بين خدمات التأهيل الفردية وبرامج التوطين والتدريب المخصصة للمنشآت والجهات، واختر المسار المناسب.'}
            </p>
          </div>

          <div
            role="tablist"
            aria-label={isEn ? 'Filter training service tracks' : 'تصفية مسار الخدمات التدريبية'}
            className="inline-flex flex-wrap gap-1.5 p-1.5 rounded-xl bg-[#f4f7fa] dark:bg-[#0b1b2e] border border-[#dce4ee] dark:border-[#1e3550] shrink-0"
          >
            {(
              [
                { id: 'all', label: isEn ? 'All & Compare' : 'الكل والمقارنة' },
                {
                  id: 'individuals',
                  label: isEn
                    ? `Individuals (${TRAINING_PROGRAMS.length})`
                    : `برامج الأفراد (${TRAINING_PROGRAMS.length})`,
                },
                {
                  id: 'organizations',
                  label: isEn
                    ? `Organizations (${ORG_TRAINING_PACKAGES.length})`
                    : `خدمات المؤسسات (${ORG_TRAINING_PACKAGES.length})`,
                },
              ] as { id: ServiceTrackTab; label: string }[]
            ).map((tab) => {
              const active = serviceTrack === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setServiceTrack(tab.id)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                    active
                      ? 'bg-[#0f2942] dark:bg-[#0d9488] text-white'
                      : 'text-[#43474d] dark:text-[#cbd5e1] hover:text-[#001428] dark:hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Comparison Grid: Individuals vs Organizations */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="p-5 rounded-xl bg-[#f4f7fa] dark:bg-[#0b1b2e] border border-[#dce4ee] dark:border-[#1e3550] space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <User className="w-5 h-5 text-[#0d9488] dark:text-[#2dd4bf]" />
                <h3 className="text-base font-bold text-[#001428] dark:text-white">
                  {isEn ? 'Training Services for Individuals' : 'الخدمات التدريبية للأفراد'}
                </h3>
              </div>
              <span className="text-xs font-bold text-[#006a61] dark:text-[#5eead4] tabular-nums">
                {isEn ? 'Up to 100% Funded' : 'دعم حتى 100%'}
              </span>
            </div>
            <ul className="space-y-2 text-xs text-[#43474d] dark:text-[#a8bdd6]">
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-[#0d9488] dark:text-[#2dd4bf] shrink-0 mt-0.5" />
                <span>
                  {isEn
                    ? 'Tech bootcamps, professional certifications, executive diplomas, and military transition tracks.'
                    : 'معسكرات تقنية، شهادات احترافية، دبلومات تنفيذية، وتأهيل العسكريين.'}
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-[#0d9488] dark:text-[#2dd4bf] shrink-0 mt-0.5" />
                <span>
                  {isEn
                    ? 'Direct self-enrollment matched to eligibility rules and RIASEC scores.'
                    : 'تسجيل فردي مباشر بناءً على فحص الأهلية ونتائج مقياس RIASEC.'}
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-[#0d9488] dark:text-[#2dd4bf] shrink-0 mt-0.5" />
                <span>
                  {isEn
                    ? 'Duration: 8 to 24 weeks · Flexible Online / In-Person / Hybrid formats.'
                    : 'المدة: 8 إلى 24 أسبوعاً · مرونة (عن بُعد / حضوري / مدمج).'}
                </span>
              </li>
            </ul>
          </div>

          <div className="p-5 rounded-xl bg-[#f4f7fa] dark:bg-[#0b1b2e] border border-[#dce4ee] dark:border-[#1e3550] space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Building2 className="w-5 h-5 text-[#d97706] dark:text-[#ffb77d]" />
                <h3 className="text-base font-bold text-[#001428] dark:text-white">
                  {isEn
                    ? 'Training Services for Organizations & Entities'
                    : 'الخدمات التدريبية للمؤسسات والجهات'}
                </h3>
              </div>
              <span className="text-xs font-bold text-[#b45309] dark:text-[#ffb77d] tabular-nums">
                {isEn ? 'Cohorts of 5+ Trainees' : 'دفعات من 5+ متدربين'}
              </span>
            </div>
            <ul className="space-y-2 text-xs text-[#43474d] dark:text-[#a8bdd6]">
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-[#d97706] dark:text-[#ffb77d] shrink-0 mt-0.5" />
                <span>
                  {isEn
                    ? 'Bespoke curriculum design for team upskilling or hire-train-deploy localization.'
                    : 'تصميم حقائب مخصصة لرفع كفاءة الفرق أو برامج التوطين المنتهي بالتوظيف.'}
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-[#d97706] dark:text-[#ffb77d] shrink-0 mt-0.5" />
                <span>
                  {isEn
                    ? 'Pre- and post-training competency gap diagnostics and employer impact reporting.'
                    : 'قياس فجوة الجدارات القبلي والبعدي وتقارير إنجاز للجهة الداعمة.'}
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-[#d97706] dark:text-[#ffb77d] shrink-0 mt-0.5" />
                <span>
                  {isEn
                    ? 'Public co-funding and full exam reimbursement for international credentials.'
                    : 'تمويل مشترك ودعم استرداد رسوم الشهادات الدولية للموظفين.'}
                </span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* ORGANIZATIONS & ENTITIES SECTION */}
      {showOrganizations && (
        <section className="space-y-6">
          <div className="border-b border-[#dce4ee] dark:border-[#1e3550] pb-4 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <div className="text-xs font-bold text-[#b45309] dark:text-[#ffb77d]">
                {isEn
                  ? 'Corporate Upskilling & Localization Solutions'
                  : 'حلول التدريب والتوطين لقطاع الأعمال والجهات'}
              </div>
              <h2 className="text-2xl font-bold text-[#001428] dark:text-white mt-1">
                {isEn
                  ? 'Organizational Training & Qualification Packages'
                  : 'باقات التدريب والتأهيل للمؤسسات والجهات'}
              </h2>
            </div>
            <span className="text-xs text-[#43474d] dark:text-[#a8bdd6] tabular-nums">
              {isEn
                ? `${ORG_TRAINING_PACKAGES.length} customizable corporate suites`
                : `${ORG_TRAINING_PACKAGES.length} باقات مؤسسية جاهزة للتخصيص`}
            </span>
          </div>

          <div className="mobile-snap-row lg:grid lg:grid-cols-3 lg:gap-6">
            {ORG_TRAINING_PACKAGES.map((rawPkg) => {
              const pkg = getLocalizedOrgPackage(rawPkg, language);
              return (
                <article
                  key={pkg.id}
                  className="mobile-snap-card card-elevated card-interactive rounded-2xl p-6 flex flex-col justify-between space-y-5"
                >
                  <div className="space-y-4">
                    <div className="space-y-1.5">
                      <div className="text-xs font-semibold text-[#b45309] dark:text-[#ffb77d]">
                        {pkg.category} · {pkg.deliveryMode}
                      </div>
                      <h3 className="text-lg font-bold text-[#001428] dark:text-white leading-snug">
                        {pkg.title}
                      </h3>
                    </div>

                    <p className="text-sm text-[#43474d] dark:text-[#a8bdd6] leading-relaxed">
                      {pkg.summary}
                    </p>

                    <div className="grid grid-cols-2 gap-3 p-3.5 rounded-xl bg-[#f4f7fa] dark:bg-[#0b1b2e] border border-[#dce4ee]/80 dark:border-[#1e3550] text-xs">
                      <div>
                        <div className="text-[#43474d] dark:text-[#a8bdd6]">
                          {isEn ? 'Duration' : 'المدة التنفيذية'}
                        </div>
                        <div className="font-bold text-[#001428] dark:text-white tabular-nums mt-0.5">
                          {formatWeeks(pkg.durationWeeks, language)}
                        </div>
                      </div>
                      <div>
                        <div className="text-[#43474d] dark:text-[#a8bdd6]">
                          {isEn ? 'Minimum Cohort' : 'الحد الأدنى للدفعة'}
                        </div>
                        <div className="font-bold text-[#006a61] dark:text-[#5eead4] tabular-nums mt-0.5">
                          {isEn ? `${pkg.minCohortSize}+ Trainees` : `${pkg.minCohortSize}+ متدرباً`}
                        </div>
                      </div>
                      <div className="col-span-2 pt-1.5 border-t border-[#dce4ee]/60 dark:border-[#1e3550]">
                        <span className="font-semibold text-[#0f2942] dark:text-[#cbd5e1]">
                          {isEn ? 'Funding Support: ' : 'الدعم والتمويل: '}
                        </span>
                        <span className="text-[#43474d] dark:text-[#a8bdd6]">{pkg.fundingSupport}</span>
                      </div>
                    </div>

                    <ul className="space-y-1.5 text-xs text-[#43474d] dark:text-[#a8bdd6]">
                      {pkg.deliverables.map((d) => (
                        <li key={d} className="flex items-start gap-2">
                          <Check className="w-3.5 h-3.5 text-[#0d9488] dark:text-[#2dd4bf] shrink-0 mt-0.5" />
                          <span>{d}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleOpenOrgModal(rawPkg)}
                    className="w-full py-2.5 px-4 rounded-xl bg-[#0f2942] dark:bg-[#0d9488] hover:bg-[#1b3b5d] dark:hover:bg-[#006a61] text-white text-sm font-bold transition-colors"
                  >
                    {isEn ? 'Request Corporate Training' : 'طلب برنامج تدريبي للمؤسسة'}
                  </button>
                </article>
              );
            })}
          </div>

          {/* Submitted Organizational Training Requests Log */}
          <div className="card-elevated rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between gap-4 border-b border-[#ebeef1] dark:border-[#1e3550] pb-3">
              <h3 className="text-base font-bold text-[#001428] dark:text-white">
                {isEn
                  ? `Submitted Corporate Requests (${orgRequests.length})`
                  : `طلبات التدريب المؤسسي المسجلة (${orgRequests.length})`}
              </h3>
              <span className="text-xs text-[#43474d] dark:text-[#a8bdd6]">
                {isEn
                  ? 'Rapid response from the Training Partnerships Desk'
                  : 'استجابة فورية من فريق الشراكات التدريبية'}
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {orgRequests.map((rawReq) => {
                const req = getLocalizedOrgRequest(rawReq, language);
                return (
                  <div
                    key={req.id}
                    className="p-4 rounded-xl bg-[#f4f7fa] dark:bg-[#0b1b2e] border border-[#dce4ee] dark:border-[#1e3550] space-y-1.5 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-[#006a61] dark:text-[#5eead4]">{req.status}</span>
                      <span className="text-[#43474d] dark:text-[#a8bdd6] tabular-nums">
                        {req.submittedAt}
                      </span>
                    </div>
                    <div className="text-sm font-bold text-[#001428] dark:text-white">
                      {req.organizationName} ·{' '}
                      {isEn ? `${req.traineesCount} Trainees` : `${req.traineesCount} متدرباً`}
                    </div>
                    <div className="text-[#0f2942] dark:text-[#cbd5e1] font-semibold">
                      {req.packageTitle}
                    </div>
                    <div className="text-[#43474d] dark:text-[#a8bdd6]">
                      {isEn ? 'Coordinator:' : 'المنسق:'} {req.contactName} · {req.preferredMode}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* INDIVIDUALS SECTION */}
      {showIndividuals && (
        <div className="space-y-10">
          {/* Eligibility & Support Calculator */}
          <section className="card-elevated rounded-2xl p-6 md:p-8 space-y-6">
            <div className="flex items-start justify-between gap-4 border-b border-[#ebeef1] dark:border-[#1e3550] pb-4">
              <div className="space-y-1">
                <h2 className="text-xl font-bold text-[#001428] dark:text-white">
                  {t.sections.training.eligTitle}
                </h2>
                <p className="text-sm text-[#43474d] dark:text-[#a8bdd6] max-w-[65ch]">
                  {t.sections.training.eligSubtitle}
                </p>
              </div>
              <ShieldCheck className="w-7 h-7 text-[#0d9488] dark:text-[#2dd4bf] shrink-0 hidden sm:block" />
            </div>

            <form
              onSubmit={handleCheckEligibility}
              className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end"
            >
              <div className="md:col-span-3 space-y-1.5">
                <label
                  htmlFor="elig-edu"
                  className="block text-xs font-semibold text-[#0f2942] dark:text-[#cbd5e1]"
                >
                  {isEn ? 'Current Qualification' : 'المؤهل العلمي الحالي'}
                </label>
                <select
                  id="elig-edu"
                  value={eligInput.education}
                  onChange={(e) =>
                    setEligInput((prev) => ({
                      ...prev,
                      education: e.target.value as EligibilityInput['education'],
                    }))
                  }
                  className="w-full h-12 px-3 rounded-lg border border-[#dce4ee] dark:border-[#1e3550] bg-[#f7fafd] dark:bg-[#0b1b2e] text-sm text-[#181c1e] dark:text-[#f1f5f9] focus:outline-none focus:border-[#0d9488]"
                >
                  <option value="ثانوية">{translateTerm('ثانوية عامة', language)}</option>
                  <option value="دبلوم">{translateTerm('دبلوم تقني', language)}</option>
                  <option value="بكالوريوس">{translateTerm('بكالوريوس', language)}</option>
                  <option value="ماجستير">
                    {isEn ? "Master's Degree+" : 'ماجستير فأعلى'}
                  </option>
                </select>
              </div>

              <div className="md:col-span-4 space-y-1.5">
                <label
                  htmlFor="elig-status"
                  className="block text-xs font-semibold text-[#0f2942] dark:text-[#cbd5e1]"
                >
                  {isEn ? 'Employment Status / Segment' : 'الحالة الوظيفية / الفئة'}
                </label>
                <select
                  id="elig-status"
                  value={eligInput.status}
                  onChange={(e) =>
                    setEligInput((prev) => ({
                      ...prev,
                      status: e.target.value as EligibilityInput['status'],
                    }))
                  }
                  className="w-full h-12 px-3 rounded-lg border border-[#dce4ee] dark:border-[#1e3550] bg-[#f7fafd] dark:bg-[#0b1b2e] text-sm text-[#181c1e] dark:text-[#f1f5f9] focus:outline-none focus:border-[#0d9488]"
                >
                  <option value="باحث عن عمل">{translateTerm('باحث عن عمل', language)}</option>
                  <option value="طالب">
                    {isEn ? 'High School or University Student' : 'طالب جامعي أو ثانوي'}
                  </option>
                  <option value="على رأس العمل">
                    {isEn ? 'Employed Professional' : 'موظف على رأس العمل'}
                  </option>
                  <option value="عسكري متقاعد / منسرح">
                    {translateTerm('عسكري متقاعد / منسرح', language)}
                  </option>
                </select>
              </div>

              <div className="md:col-span-2 space-y-1.5">
                <label
                  htmlFor="elig-exp"
                  className="block text-xs font-semibold text-[#0f2942] dark:text-[#cbd5e1]"
                >
                  {isEn ? 'Years of Exp.' : 'سنوات الخبرة'}
                </label>
                <input
                  id="elig-exp"
                  type="number"
                  min={0}
                  max={40}
                  value={eligInput.yearsExperience}
                  onChange={(e) =>
                    setEligInput((prev) => ({
                      ...prev,
                      yearsExperience: Math.max(0, Number(e.target.value) || 0),
                    }))
                  }
                  className="w-full h-12 px-3 rounded-lg border border-[#dce4ee] dark:border-[#1e3550] bg-[#f7fafd] dark:bg-[#0b1b2e] text-sm text-[#181c1e] dark:text-[#f1f5f9] tabular-nums focus:outline-none focus:border-[#0d9488]"
                />
              </div>

              <div className="md:col-span-3">
                <button
                  type="submit"
                  className="w-full h-12 rounded-lg bg-[#0f2942] dark:bg-[#0d9488] hover:bg-[#1b3b5d] dark:hover:bg-[#006a61] text-white text-sm font-bold transition-colors"
                >
                  {isEn ? 'Check Eligibility Now' : 'تحقق من الأهلية الآن'}
                </button>
              </div>
            </form>

            {eligResult && (
              <div className="bg-[#f1f4f7] dark:bg-[#0b1b2e] border border-[#dce4ee] dark:border-[#1e3550] rounded-xl p-5 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                <div className="lg:col-span-4 space-y-1">
                  <div className="text-xs font-semibold text-[#006a61] dark:text-[#5eead4]">
                    {isEn ? 'Eligibility Assessment Result' : 'نتيجة فحص الأهلية'}
                  </div>
                  <div className="text-2xl font-bold text-[#001428] dark:text-white tabular-nums">
                    {isEn
                      ? `${eligResult.supportCoveragePercent}% Financial Coverage`
                      : `تغطية مالية ${eligResult.supportCoveragePercent}%`}
                  </div>
                  <div className="text-sm font-semibold text-[#d97706] dark:text-[#ffb77d]">
                    {eligResult.tierLabel}
                  </div>
                </div>
                <div className="lg:col-span-8 space-y-2">
                  {eligResult.notes.map((note) => (
                    <div
                      key={note}
                      className="flex items-start gap-2 text-sm text-[#181c1e] dark:text-[#e2e8f0]"
                    >
                      <Check className="w-4 h-4 text-[#0d9488] dark:text-[#2dd4bf] shrink-0 mt-1" />
                      <span>{note}</span>
                    </div>
                  ))}
                  <div className="text-xs text-[#43474d] dark:text-[#a8bdd6] pt-1">
                    {isEn ? 'Matched Programs for Your Profile:' : 'عدد البرامج المتطابقة مع ملفك:'}{' '}
                    <strong className="text-[#001428] dark:text-white tabular-nums">
                      {isEn
                        ? `${eligResult.recommendedProgramIds.length} recommended programs`
                        : `${eligResult.recommendedProgramIds.length} برامج موصى بها`}
                    </strong>
                  </div>
                </div>
              </div>
            )}
          </section>

          {/* Individual Filter Bar */}
          <div className="card-elevated rounded-2xl p-6 md:p-7 space-y-4">
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#0d9488] text-white border border-[#0d9488]'
                        : 'bg-white dark:bg-[#0b1b2e] text-[#0f2942] dark:text-[#cbd5e1] border border-[#dce4ee] dark:border-[#1e3550] hover:border-[#0d9488]'
                    }`}
                  >
                    {translateTerm(cat, language)}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 pt-3 border-t border-[#ebeef1] dark:border-[#1e3550]">
              <div className="md:col-span-8 relative">
                <label htmlFor="training-search" className="sr-only">
                  {isEn ? 'Search training programs' : 'ابحث في البرامج التدريبية'}
                </label>
                <input
                  id="training-search"
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={
                    isEn
                      ? 'Search by program title, provider, or credential...'
                      : 'ابحث باسم البرنامج التدريبي، الجهة المقدمة، أو الشهادة...'
                  }
                  className="w-full h-12 ps-4 pe-10 rounded-lg border border-[#dce4ee] dark:border-[#1e3550] bg-[#f7fafd] dark:bg-[#0b1b2e] text-sm text-[#181c1e] dark:text-[#f1f5f9] placeholder:text-[#64748b] dark:placeholder:text-[#7a92ae] focus:outline-none focus:border-[#0d9488]"
                />
                <Search className="w-4 h-4 text-[#43474d] dark:text-[#a8bdd6] absolute end-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>

              <div className="md:col-span-4">
                <label htmlFor="study-mode" className="sr-only">
                  {isEn ? 'Study Mode' : 'نمط الدراسة'}
                </label>
                <select
                  id="study-mode"
                  value={selectedMode}
                  onChange={(e) => setSelectedMode(e.target.value)}
                  className="w-full h-12 px-3 rounded-lg border border-[#dce4ee] dark:border-[#1e3550] bg-[#f7fafd] dark:bg-[#0b1b2e] text-sm text-[#181c1e] dark:text-[#f1f5f9] focus:outline-none focus:border-[#0d9488]"
                >
                  {STUDY_MODES.map((m) => (
                    <option key={m} value={m}>
                      {isEn ? `Delivery Mode: ${translateTerm(m, 'en')}` : `نمط الدراسة: ${m}`}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Individual Programs Grid (Horizontal Scroll-Snap on Mobile) */}
          {filteredPrograms.length === 0 ? (
            <div className="bg-white dark:bg-[#10243b] border border-[#dce4ee] dark:border-[#1e3550] rounded-2xl p-12 text-center space-y-4">
              <p className="text-lg font-bold text-[#001428] dark:text-white">
                {isEn
                  ? 'No training programs match your current filters'
                  : 'لا توجد برامج تدريبية مطابقة للتصفية الحالية'}
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('الكل');
                  setSelectedMode('الكل');
                  setSearchQuery('');
                }}
                className="px-5 py-2.5 rounded-lg bg-[#0d9488] text-white text-sm font-bold"
              >
                {isEn ? 'Reset All Filters' : 'إظهار كافة البرامج'}
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="md:hidden text-xs font-medium text-[#43474d] dark:text-[#a8bdd6]">
                {isEn ? 'Swipe horizontally to browse programs' : 'اسحب أفقياً لاستعراض البرامج التدريبية'}
              </div>
              <div className="mobile-snap-row md:grid md:grid-cols-2 md:gap-6">
                {filteredPrograms.map((rawProg) => {
                  const prog = getLocalizedProgram(rawProg, language);
                  const isEnrolled = enrolledProgramIds.includes(prog.id);
                  const isRecommended = eligResult?.recommendedProgramIds.includes(prog.id);

                  return (
                    <article
                      key={prog.id}
                      className={`mobile-snap-card card-elevated card-interactive rounded-2xl p-7 flex flex-col justify-between ${
                        isRecommended ? 'border-[#0d9488]' : ''
                      }`}
                    >
                      <div className="space-y-4">
                        <div className="flex items-start justify-between gap-4">
                          <div className="space-y-1.5">
                            <div className="text-xs font-semibold text-[#006a61] dark:text-[#5eead4]">
                              {prog.category} · {prog.studyMode} · {prog.provider}
                            </div>
                            <h3 className="text-lg font-bold text-[#001428] dark:text-white leading-snug">
                              {prog.title}
                            </h3>
                          </div>
                          {isRecommended && (
                            <span className="text-xs font-bold text-[#006a61] dark:text-[#5eead4] shrink-0">
                              {isEn ? 'Recommended Match' : 'موصى به لأهليتك'}
                            </span>
                          )}
                        </div>

                        <div className="grid grid-cols-3 gap-3 p-4 rounded-xl bg-[#f4f7fa] dark:bg-[#0b1b2e] border border-[#dce4ee]/80 dark:border-[#1e3550] text-sm">
                          <div>
                            <div className="text-xs text-[#43474d] dark:text-[#a8bdd6]">
                              {isEn ? 'Duration' : 'المدة التدريبية'}
                            </div>
                            <div className="font-bold text-[#001428] dark:text-white tabular-nums mt-0.5">
                              {formatWeeks(prog.durationWeeks, language)}
                            </div>
                          </div>
                          <div>
                            <div className="text-xs text-[#43474d] dark:text-[#a8bdd6]">
                              {isEn ? 'Start Date' : 'تاريخ الانطلاق'}
                            </div>
                            <div className="font-semibold text-[#181c1e] dark:text-[#e2e8f0] tabular-nums mt-0.5">
                              {prog.startDate}
                            </div>
                          </div>
                          <div>
                            <div className="text-xs text-[#43474d] dark:text-[#a8bdd6]">
                              {isEn ? 'Open Seats' : 'المقاعد المتاحة'}
                            </div>
                            <div className="font-bold text-[#b45309] dark:text-[#ffb77d] tabular-nums mt-0.5">
                              {formatSeats(
                                Math.max(1, prog.seatsRemaining - (isEnrolled ? 1 : 0)),
                                language,
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <div className="text-xs font-bold text-[#0f2942] dark:text-[#cbd5e1]">
                            {isEn ? 'Program Outcomes:' : 'مخرجات البرنامج:'}
                          </div>
                          <ul className="space-y-1.5 text-sm text-[#43474d] dark:text-[#a8bdd6]">
                            {prog.outcomes.map((out) => (
                              <li key={out} className="flex items-center gap-2">
                                <Check className="w-3.5 h-3.5 text-[#0d9488] dark:text-[#2dd4bf] shrink-0" />
                                <span>{out}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      <div className="pt-5 mt-5 border-t border-[#eef2f6] dark:border-[#1e3550] flex items-center justify-between gap-4">
                        <span className="text-xs font-bold text-[#006a61] dark:text-[#5eead4] tabular-nums">
                          {prog.fundingStatus}
                        </span>
                        {isEnrolled ? (
                          <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#059669]/15 dark:bg-[#059669]/25 text-[#006a61] dark:text-[#5eead4] text-sm font-bold">
                            <CheckCircle2 className="w-4 h-4" />
                            <span>{isEn ? 'Enrolled' : 'تم التقديم والتسجيل'}</span>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setFormError('');
                              setEnrollingProgram(rawProg);
                            }}
                            className="px-6 py-2.5 rounded-xl bg-[#d97706] hover:bg-[#b45309] text-white text-sm font-bold transition-colors shadow-[0_3px_10px_rgba(217,119,6,0.25)]"
                          >
                            {isEn ? 'Enroll Now' : 'سجّل الآن'}
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Knowledge Resources Cross-Link Strip */}
      <section className="card-elevated rounded-2xl p-6 md:p-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <div className="text-xs font-bold text-[#b45309] dark:text-[#ffb77d]">
            {isEn ? 'Supporting Knowledge Hub Tabs' : 'تبويبات المصادر المعرفية المساندة'}
          </div>
          <h2 className="text-xl font-bold text-[#001428] dark:text-white">
            {isEn
              ? 'Explore Scholarships, Self-Learning, TVET Levels, Video Library & Labor Market Stats'
              : 'استكشف المنح، التعلم الذاتي، التدريب التقني، مكتبة الفيديو، ودراسات سوق العمل'}
          </h2>
          <p className="text-sm text-[#43474d] dark:text-[#a8bdd6] max-w-[65ch]">
            {isEn
              ? 'Jump directly to the right tab inside the unified Knowledge Hub.'
              : 'انتقل مباشرة إلى التبويب المناسب لمرحلتك في مركز المصادر المعرفية الموحد.'}
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5 shrink-0">
          {(
            [
              { id: 'tvet', label: isEn ? 'TVET & Qualification Levels' : 'التدريب التقني والمستويات' },
              { id: 'scholarships', label: isEn ? 'Scholarships' : 'المنح الدراسية' },
              { id: 'self_learning', label: isEn ? 'Self-Learning' : 'التعلم الذاتي' },
              { id: 'video', label: isEn ? 'Video Library' : 'مكتبة الفيديو' },
              { id: 'labor_stats', label: isEn ? 'Labor Market Stats' : 'إحصائيات سوق العمل' },
            ] as { id: KnowledgeResourceTab; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => onOpenResourceTab(tab.id)}
              className="px-4 py-2.5 rounded-xl bg-[#f4f7fa] dark:bg-[#0b1b2e] border border-[#dce4ee] dark:border-[#1e3550] hover:border-[#0d9488] hover:bg-[#0d9488] hover:text-white text-xs font-bold text-[#0f2942] dark:text-[#e2e8f0] transition-colors whitespace-nowrap shrink-0"
            >
              {tab.label}
            </button>
          ))}
        </div>
      </section>

      {/* Individual Program Registration Modal */}
      {enrollingProgram && (() => {
        const locEnrolling = getLocalizedProgram(enrollingProgram, language);
        return (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="enroll-modal-title"
            className="fixed inset-0 z-50 bg-[#001428]/55 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <div className="bg-white dark:bg-[#10243b] border border-[#dce4ee] dark:border-[#1e3550] rounded-2xl max-w-lg w-full p-6 md:p-8 space-y-5">
              <div className="flex items-start justify-between gap-4 border-b border-[#ebeef1] dark:border-[#1e3550] pb-4">
                <div>
                  <div className="text-xs font-semibold text-[#0d9488] dark:text-[#5eead4]">
                    {isEn ? 'Digital Enrollment Form' : 'نموذج التسجيل الإلكتروني'} ·{' '}
                    {locEnrolling.provider}
                  </div>
                  <h2
                    id="enroll-modal-title"
                    className="text-xl font-bold text-[#001428] dark:text-white mt-1"
                  >
                    {locEnrolling.title}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setEnrollingProgram(null)}
                  aria-label={isEn ? 'Close enrollment form' : 'إغلاق نموذج التسجيل'}
                  className="p-2 rounded-lg border border-[#dce4ee] dark:border-[#1e3550] text-[#43474d] dark:text-[#a8bdd6] hover:text-[#001428] dark:hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSubmitEnrollment} className="space-y-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="enroll-name"
                    className="block text-xs font-bold text-[#0f2942] dark:text-[#cbd5e1]"
                  >
                    {isEn ? 'Full Beneficiary Name' : 'الاسم الكامل للمستفيد'}
                  </label>
                  <input
                    id="enroll-name"
                    type="text"
                    required
                    value={applicantName}
                    onChange={(e) => setApplicantNameOverride(e.target.value)}
                    className="w-full h-11 px-3 rounded-lg border border-[#dce4ee] dark:border-[#1e3550] bg-[#f7fafd] dark:bg-[#0b1b2e] text-sm text-[#181c1e] dark:text-[#f1f5f9] focus:outline-none focus:border-[#0d9488]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="enroll-phone"
                      className="block text-xs font-bold text-[#0f2942] dark:text-[#cbd5e1]"
                    >
                      {isEn ? 'Mobile Number' : 'رقم الجوال'}
                    </label>
                    <input
                      id="enroll-phone"
                      type="tel"
                      required
                      value={applicantPhone}
                      onChange={(e) => setApplicantPhone(e.target.value)}
                      className="w-full h-11 px-3 rounded-lg border border-[#dce4ee] dark:border-[#1e3550] bg-[#f7fafd] dark:bg-[#0b1b2e] text-sm text-[#181c1e] dark:text-[#f1f5f9] tabular-nums focus:outline-none focus:border-[#0d9488]"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label
                      htmlFor="enroll-email"
                      className="block text-xs font-bold text-[#0f2942] dark:text-[#cbd5e1]"
                    >
                      {isEn ? 'Email Address' : 'البريد الإلكتروني'}
                    </label>
                    <input
                      id="enroll-email"
                      type="email"
                      required
                      value={applicantEmail}
                      onChange={(e) => setApplicantEmail(e.target.value)}
                      className="w-full h-11 px-3 rounded-lg border border-[#dce4ee] dark:border-[#1e3550] bg-[#f7fafd] dark:bg-[#0b1b2e] text-sm text-[#181c1e] dark:text-[#f1f5f9] focus:outline-none focus:border-[#0d9488]"
                    />
                  </div>
                </div>

                {formError && (
                  <div
                    role="alert"
                    className="text-xs font-semibold text-[#ba1a1a] dark:text-[#ffb4ab] bg-[#ffdad6] dark:bg-[#93000a]/40 p-3 rounded-lg"
                  >
                    {formError}
                  </div>
                )}

                <div className="bg-[#f7fafd] dark:bg-[#0b1b2e] border border-[#dce4ee] dark:border-[#1e3550] rounded-xl p-3.5 text-xs text-[#43474d] dark:text-[#a8bdd6]">
                  {isEn ? 'Funding Status:' : 'حالة التمويل:'}{' '}
                  <strong className="text-[#006a61] dark:text-[#5eead4]">
                    {locEnrolling.fundingStatus}
                  </strong>{' '}
                  · {isEn ? 'Starts:' : 'موعد البدء:'} {locEnrolling.startDate}
                </div>

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setEnrollingProgram(null)}
                    className="px-4 py-2.5 rounded-lg border border-[#dce4ee] dark:border-[#1e3550] text-sm font-semibold text-[#43474d] dark:text-[#a8bdd6]"
                  >
                    {isEn ? 'Cancel' : 'إلغاء'}
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-lg bg-[#d97706] hover:bg-[#b45309] text-white text-sm font-bold"
                  >
                    {isEn ? 'Confirm Enrollment' : 'تأكيد التسجيل في البرنامج'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        );
      })()}

      {/* Organizational Training Request Modal */}
      {selectedOrgPkg && (() => {
        const locOrgPkg = getLocalizedOrgPackage(selectedOrgPkg, language);
        return (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="org-modal-title"
            className="fixed inset-0 z-50 bg-[#001428]/55 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <div className="bg-white dark:bg-[#10243b] border border-[#dce4ee] dark:border-[#1e3550] rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 md:p-8 space-y-5">
              <div className="flex items-start justify-between gap-4 border-b border-[#ebeef1] dark:border-[#1e3550] pb-4">
                <div>
                  <div className="text-xs font-semibold text-[#b45309] dark:text-[#ffb77d]">
                    {isEn ? 'Corporate Training Request' : 'طلب تدريب وتأهيل للجهات'} ·{' '}
                    {locOrgPkg.category}
                  </div>
                  <h2
                    id="org-modal-title"
                    className="text-xl font-bold text-[#001428] dark:text-white mt-1"
                  >
                    {locOrgPkg.title}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedOrgPkg(null)}
                  aria-label={isEn ? 'Close corporate request form' : 'إغلاق نموذج طلب التدريب المؤسسي'}
                  className="p-2 rounded-lg border border-[#dce4ee] dark:border-[#1e3550] text-[#43474d] dark:text-[#a8bdd6] hover:text-[#001428] dark:hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSubmitOrgRequestForm} className="space-y-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="org-req-name"
                    className="block text-xs font-bold text-[#0f2942] dark:text-[#cbd5e1]"
                  >
                    {isEn ? 'Organization / Company Name' : 'اسم الجهة / الشركة'}
                  </label>
                  <input
                    id="org-req-name"
                    type="text"
                    value={orgName}
                    onChange={(e) => setOrgName(e.target.value)}
                    placeholder={
                      isEn ? 'e.g. Clean Energy Partners Corp.' : 'مثال: شركة الرواد للطاقة النظيفة'
                    }
                    className="w-full h-11 px-3 rounded-lg border border-[#dce4ee] dark:border-[#1e3550] bg-[#f7fafd] dark:bg-[#0b1b2e] text-sm text-[#181c1e] dark:text-[#f1f5f9] focus:outline-none focus:border-[#0d9488]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="org-req-contact"
                      className="block text-xs font-bold text-[#0f2942] dark:text-[#cbd5e1]"
                    >
                      {isEn ? 'Training Coordinator Name' : 'اسم منسق التدريب'}
                    </label>
                    <input
                      id="org-req-contact"
                      type="text"
                      value={orgContactName}
                      onChange={(e) => setOrgContactName(e.target.value)}
                      placeholder={isEn ? 'e.g. Khalid Al-Subaie' : 'مثال: أ. خالد السبيعي'}
                      className="w-full h-11 px-3 rounded-lg border border-[#dce4ee] dark:border-[#1e3550] bg-[#f7fafd] dark:bg-[#0b1b2e] text-sm text-[#181c1e] dark:text-[#f1f5f9] focus:outline-none focus:border-[#0d9488]"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label
                      htmlFor="org-req-email"
                      className="block text-xs font-bold text-[#0f2942] dark:text-[#cbd5e1]"
                    >
                      {isEn ? 'Corporate Email' : 'البريد الإلكتروني المؤسسي'}
                    </label>
                    <input
                      id="org-req-email"
                      type="email"
                      value={orgContactEmail}
                      onChange={(e) => setOrgContactEmail(e.target.value)}
                      placeholder="training@company.sa"
                      className="w-full h-11 px-3 rounded-lg border border-[#dce4ee] dark:border-[#1e3550] bg-[#f7fafd] dark:bg-[#0b1b2e] text-sm text-[#181c1e] dark:text-[#f1f5f9] focus:outline-none focus:border-[#0d9488]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="org-req-count"
                      className="block text-xs font-bold text-[#0f2942] dark:text-[#cbd5e1]"
                    >
                      {isEn ? 'Nominated Trainees Count' : 'عدد المتدربين المرشحين'}
                    </label>
                    <input
                      id="org-req-count"
                      type="number"
                      min={5}
                      max={500}
                      value={orgTraineesCount}
                      onChange={(e) => setOrgTraineesCount(Number(e.target.value) || 0)}
                      className="w-full h-11 px-3 rounded-lg border border-[#dce4ee] dark:border-[#1e3550] bg-[#f7fafd] dark:bg-[#0b1b2e] text-sm text-[#181c1e] dark:text-[#f1f5f9] tabular-nums focus:outline-none focus:border-[#0d9488]"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label
                      htmlFor="org-req-mode"
                      className="block text-xs font-bold text-[#0f2942] dark:text-[#cbd5e1]"
                    >
                      {isEn ? 'Preferred Delivery Mode' : 'نمط التنفيذ المفضل'}
                    </label>
                    <select
                      id="org-req-mode"
                      value={orgPreferredMode}
                      onChange={(e) =>
                        setOrgPreferredMode(e.target.value as OrgTrainingRequest['preferredMode'])
                      }
                      className="w-full h-11 px-3 rounded-lg border border-[#dce4ee] dark:border-[#1e3550] bg-[#f7fafd] dark:bg-[#0b1b2e] text-sm text-[#181c1e] dark:text-[#f1f5f9] focus:outline-none focus:border-[#0d9488]"
                    >
                      <option value="مدمج تفاعلي">{translateTerm('مدمج تفاعلي', language)}</option>
                      <option value="حضوري في مقر الجهة">
                        {translateTerm('حضوري في مقر الجهة', language)}
                      </option>
                      <option value="عن بُعد مباشر">{translateTerm('عن بُعد مباشر', language)}</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="org-req-notes"
                    className="block text-xs font-bold text-[#0f2942] dark:text-[#cbd5e1]"
                  >
                    {isEn
                      ? 'Customization Requirements & Objectives'
                      : 'متطلبات التخصيص والأهداف التدريبية'}
                  </label>
                  <textarea
                    id="org-req-notes"
                    rows={2}
                    value={orgNotes}
                    onChange={(e) => setOrgNotes(e.target.value)}
                    placeholder={
                      isEn
                        ? 'Specify target competencies, roles, or certifications...'
                        : 'اذكر التخصصات المستهدفة أو الشهادات المطلوبة...'
                    }
                    className="w-full p-3 rounded-lg border border-[#dce4ee] dark:border-[#1e3550] bg-[#f7fafd] dark:bg-[#0b1b2e] text-sm text-[#181c1e] dark:text-[#f1f5f9] focus:outline-none focus:border-[#0d9488]"
                  />
                </div>

                {orgFormError && (
                  <div
                    role="alert"
                    className="text-xs font-semibold text-[#ba1a1a] dark:text-[#ffb4ab] bg-[#ffdad6] dark:bg-[#93000a]/40 p-3 rounded-lg"
                  >
                    {orgFormError}
                  </div>
                )}

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setSelectedOrgPkg(null)}
                    className="px-4 py-2.5 rounded-lg border border-[#dce4ee] dark:border-[#1e3550] text-sm font-semibold text-[#43474d] dark:text-[#a8bdd6]"
                  >
                    {isEn ? 'Cancel' : 'إلغاء'}
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-lg bg-[#0f2942] dark:bg-[#0d9488] hover:bg-[#1b3b5d] dark:hover:bg-[#006a61] text-white text-sm font-bold"
                  >
                    {isEn ? 'Submit Corporate Request' : 'إرسال طلب التدريب المؤسسي'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        );
      })()}
    </div>
  );
};
