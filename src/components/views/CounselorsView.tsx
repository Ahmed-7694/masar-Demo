import React, { useMemo, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  ClipboardList,
  Search,
  Send,
  Star,
  UserCheck,
  X,
} from 'lucide-react';
import { COUNSELORS_DATA } from '../../data/mockData';
import {
  AppView,
  BeneficiaryCase,
  BeneficiaryStageKey,
  BookedSession,
  Counselor,
  CounselorRecommendation,
  RecommendationPriority,
} from '../../types/platform';
import { usePreferences } from '../../context/PreferencesContext';
import { SavedAssessmentRecord } from '../../utils/assessments';
import {
  createCounselorRecommendation,
  filterBeneficiaryCases,
} from '../../utils/portals';
import {
  getLocalizedBeneficiaryCase,
  getLocalizedCounselor,
  getLocalizedRecommendation,
  getLocalizedSession,
  translateTerm,
} from '../../data/enCatalog';
import { RolePortalSwitcher } from '../RolePortalSwitcher';

interface CounselorsViewProps {
  sessions: BookedSession[];
  sharedAssessments?: SavedAssessmentRecord[];
  beneficiaryCases: BeneficiaryCase[];
  recommendations: CounselorRecommendation[];
  onSendRecommendation: (rec: CounselorRecommendation) => void;
  onUpdateSessionStatus: (sessionId: string, nextStatus: BookedSession['status']) => void;
  onBookSession: (session: Omit<BookedSession, 'id' | 'status'>) => void;
  onNavigate: (view: AppView) => void;
}

const SPECIALTIES = [
  'الكل',
  'التوجيه الأكاديمي',
  'التحول المهني',
  'تأهيل الكفاءات العسكرية',
  'التقنية والهندسة',
  'ريادة الأعمال',
];

const STAGE_FILTERS: { id: 'all' | BeneficiaryStageKey; ar: string; en: string }[] = [
  { id: 'all', ar: 'جميع المستفيدين', en: 'All Beneficiaries' },
  { id: 'student', ar: 'الطلبة', en: 'Students' },
  { id: 'university', ar: 'الجامعيون', en: 'University' },
  { id: 'job_seeker', ar: 'الباحثون عن عمل', en: 'Job Seekers' },
  { id: 'military_transition', ar: 'المنتقلون من العسكرية', en: 'Military Transition' },
];

const SESSION_STATUSES: BookedSession['status'][] = [
  'مؤكدة',
  'جارية الآن',
  'مكتملة',
  'ملغاة',
];

export const CounselorsView: React.FC<CounselorsViewProps> = ({
  sessions,
  sharedAssessments = [],
  beneficiaryCases,
  recommendations,
  onSendRecommendation,
  onUpdateSessionStatus,
  onBookSession,
  onNavigate,
}) => {
  const { t, language } = usePreferences();
  const isEn = language === 'en';
  const [workspaceTab, setWorkspaceTab] = useState<'workspace' | 'directory'>('workspace');

  // Workspace: Beneficiary Cases Filter & Selection
  const [stageFilter, setStageFilter] = useState<'all' | BeneficiaryStageKey>('all');
  const [caseQuery, setCaseQuery] = useState('');
  const [selectedBeneficiaryId, setSelectedBeneficiaryId] = useState<string>(
    beneficiaryCases[1]?.id ?? beneficiaryCases[0]?.id ?? '',
  );

  // Workspace: Counselor Recommendation Form
  const [recCounselorName, setRecCounselorName] = useState(COUNSELORS_DATA[0].name);
  const [recTargetTrackOverride, setRecTargetTrackOverride] = useState<string | null>(null);
  const [recPriority, setRecPriority] = useState<RecommendationPriority>('قياسي');
  const [recNote, setRecNote] = useState('');
  const [recAddToIdp, setRecAddToIdp] = useState(true);
  const [recError, setRecError] = useState<string | null>(null);
  const [recSuccess, setRecSuccess] = useState<string | null>(null);

  // Workspace: Quick Session Scheduling
  const [quickSlot, setQuickSlot] = useState('غداً 04:00 م');
  const [quickSessionType, setQuickSessionType] =
    useState<BookedSession['sessionType']>('جلسة مرئية عن بُعد');
  const [quickTopic, setQuickTopic] = useState('');
  const [sessionFeedback, setSessionFeedback] = useState<string | null>(null);

  // Directory Tab State
  const [selectedSpecialty, setSelectedSpecialty] = useState('الكل');
  const [availabilityFilter, setAvailabilityFilter] = useState<
    'الكل' | 'متاح اليوم' | 'هذا الأسبوع'
  >('الكل');
  const [searchQuery, setSearchQuery] = useState('');
  const [bookingCounselor, setBookingCounselor] = useState<Counselor | null>(null);
  const [selectedSlot, setSelectedSlot] = useState('');
  const [sessionType, setSessionType] =
    useState<BookedSession['sessionType']>('جلسة مرئية عن بُعد');
  const [topic, setTopic] = useState('');
  const [bookingSuccess, setBookingSuccess] = useState<string | null>(null);

  const filteredCases = useMemo(
    () => filterBeneficiaryCases(beneficiaryCases, stageFilter, caseQuery, language),
    [beneficiaryCases, stageFilter, caseQuery, language],
  );

  const selectedBeneficiaryRaw = useMemo(
    () =>
      beneficiaryCases.find((b) => b.id === selectedBeneficiaryId) ??
      filteredCases[0] ??
      beneficiaryCases[0],
    [beneficiaryCases, filteredCases, selectedBeneficiaryId],
  );

  const selectedBeneficiary = selectedBeneficiaryRaw
    ? getLocalizedBeneficiaryCase(selectedBeneficiaryRaw, language)
    : undefined;

  const recTargetTrack = recTargetTrackOverride ?? (selectedBeneficiary?.targetTrack ?? '');

  const filteredCounselors = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return COUNSELORS_DATA.filter((c) => {
      if (selectedSpecialty !== 'الكل' && c.specialty !== selectedSpecialty) return false;
      if (availabilityFilter !== 'الكل' && c.availability !== availabilityFilter) return false;
      if (q) {
        const loc = getLocalizedCounselor(c, language);
        const hay =
          `${c.name} ${c.title} ${c.specialty} ${c.bio} ${loc.name} ${loc.title} ${loc.specialty} ${loc.bio}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [selectedSpecialty, availabilityFilter, searchQuery, language]);

  const handleSelectCase = (item: BeneficiaryCase) => {
    setSelectedBeneficiaryId(item.id);
    setRecTargetTrackOverride(null);
    setRecError(null);
  };

  const handleSubmitRecommendation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBeneficiary) return;
    const counselorDisplayName =
      getLocalizedCounselor(
        COUNSELORS_DATA.find((c) => c.name === recCounselorName) ?? COUNSELORS_DATA[0],
        language,
      ).name;
    const result = createCounselorRecommendation(
      {
        beneficiaryId: selectedBeneficiary.id,
        beneficiaryName: selectedBeneficiary.name,
        counselorName: counselorDisplayName,
        targetTrack: recTargetTrack,
        note: recNote,
        priority: recPriority,
        addedToIdp: recAddToIdp,
      },
      language,
    );

    if (result.ok === false) {
      setRecError(result.error);
      setRecSuccess(null);
      return;
    }

    onSendRecommendation(result.value);
    setRecError(null);
    setRecNote('');
    setRecSuccess(
      isEn
        ? `Recommendation sent to ${selectedBeneficiary.name} and synced live to the Beneficiary Portal.`
        : `تم إرسال التوصية إلى ${selectedBeneficiary.name} وظهرت مباشرة في بوابة المستفيد.`,
    );
  };

  const handleQuickSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBeneficiary) return;
    const counselorRaw =
      COUNSELORS_DATA.find((c) => c.name === recCounselorName) ?? COUNSELORS_DATA[0];
    const counselorLoc = getLocalizedCounselor(counselorRaw, language);
    const localizedSlot = translateTerm(quickSlot, language);
    const [datePart, ...timeParts] = localizedSlot.split(' ');
    onBookSession({
      counselorId: counselorRaw.id,
      counselorName: counselorLoc.name,
      counselorTitle: counselorLoc.title,
      dateLabel: datePart || (isEn ? 'Tomorrow' : 'غداً'),
      timeSlot: timeParts.join(' ') || (isEn ? '04:00 PM' : '04:00 م'),
      sessionType: quickSessionType,
      topic:
        quickTopic.trim() ||
        (isEn
          ? `Follow-up review for ${selectedBeneficiary.name} (${selectedBeneficiary.hollandCode})`
          : `متابعة حالة المستفيد ${selectedBeneficiary.name} (${selectedBeneficiary.hollandCode})`),
    });
    setQuickTopic('');
    setSessionFeedback(
      isEn
        ? `Scheduled a follow-up session with ${counselorLoc.name} (${localizedSlot}).`
        : `تمت جدولة جلسة متابعة جديدة مع ${counselorLoc.name} (${localizedSlot}).`,
    );
  };

  const openBooking = (counselor: Counselor) => {
    setBookingCounselor(counselor);
    setSelectedSlot(counselor.availableSlots[0] ?? '');
    const latestShared = sharedAssessments[0];
    setTopic(
      latestShared
        ? `${latestShared.scaleTitle} (${latestShared.scoreCode})`
        : isEn
          ? 'Review Individual Development Plan and select best-fit specialization or credential'
          : 'مراجعة خطة التطوير المهني واختيار التخصص أو الشهادة الأنسب',
    );
  };

  const handleConfirmBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingCounselor || !selectedSlot) return;
    const locCounselor = getLocalizedCounselor(bookingCounselor, language);
    const locSlot = translateTerm(selectedSlot, language);
    const [datePart, ...timeParts] = locSlot.split(' ');
    onBookSession({
      counselorId: bookingCounselor.id,
      counselorName: locCounselor.name,
      counselorTitle: locCounselor.title,
      dateLabel: datePart,
      timeSlot: timeParts.join(' '),
      sessionType,
      topic: topic.trim() || (isEn ? 'Individual career consultation' : 'استشارة مهنية فردية'),
    });
    setBookingSuccess(
      isEn
        ? `Your session with ${locCounselor.name} (${locSlot}) is confirmed.`
        : `تم تأكيد حجز جلستك مع ${locCounselor.name} (${locSlot}) بنجاح.`,
    );
    setBookingCounselor(null);
  };

  return (
    <div className="max-w-[1360px] mx-auto px-4 md:px-10 py-10 space-y-8">
      <RolePortalSwitcher currentView="counselors" onNavigate={onNavigate} />

      {/* Header + Workspace Mode Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#dce4ee] dark:border-[#1e3550] pb-7">
        <div className="space-y-2">
          <div className="text-xs font-bold text-[#006a61] dark:text-[#5eead4]">
            {t.sections.counselors.kicker}
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-[#001428] dark:text-white leading-tight">
            {language === 'en' ? 'Career Counselor Portal' : 'بوابة المرشد المهني وإدارة الحالات'}
          </h1>
          <p className="text-base text-[#43474d] dark:text-[#a8bdd6] max-w-[65ch]">
            {language === 'en'
              ? 'Review beneficiary assessment summaries, manage counseling session statuses, and send live recommendations to the Beneficiary Portal.'
              : 'متابعة ملفات الطلبة والباحثين عن عمل والمنتقلين من المسار العسكري، التحكم بجدولة وحالة الجلسات، وإرسال توصيات مهنية تظهر مباشرة في بوابة المستفيد.'}
          </p>
        </div>

        <div
          role="tablist"
          aria-label={language === 'en' ? 'Counselor Views' : 'أقسام بوابة المرشد'}
          className="inline-flex flex-wrap gap-1.5 p-1.5 rounded-xl bg-[#eef2f6] dark:bg-[#0b1b2e] border border-[#dce4ee] dark:border-[#1e3550] shrink-0"
        >
          <button
            type="button"
            role="tab"
            aria-selected={workspaceTab === 'workspace'}
            onClick={() => setWorkspaceTab('workspace')}
            className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-bold whitespace-nowrap transition-colors ${
              workspaceTab === 'workspace'
                ? 'bg-[#0f2942] dark:bg-[#0d9488] text-white'
                : 'text-[#0f2942] dark:text-[#cbd5e1] hover:bg-white dark:hover:bg-[#17304d]'
            }`}
          >
            {language === 'en'
              ? `Beneficiaries & Recommendations (${beneficiaryCases.length})`
              : `ملفات المستفيدين والتوصيات (${beneficiaryCases.length})`}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={workspaceTab === 'directory'}
            onClick={() => setWorkspaceTab('directory')}
            className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-bold whitespace-nowrap transition-colors ${
              workspaceTab === 'directory'
                ? 'bg-[#0f2942] dark:bg-[#0d9488] text-white'
                : 'text-[#0f2942] dark:text-[#cbd5e1] hover:bg-white dark:hover:bg-[#17304d]'
            }`}
          >
            {language === 'en'
              ? `Advisors Directory & Booking (${COUNSELORS_DATA.length})`
              : `دليل المرشدين وحجز موعد (${COUNSELORS_DATA.length})`}
          </button>
        </div>
      </div>

      {/* Shared Assessment Context Banner from Step 3 */}
      {sharedAssessments.length > 0 && (
        <div
          role="status"
          className="bg-[#0d9488]/10 dark:bg-[#0d9488]/20 border border-[#0d9488]/30 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
        >
          <div className="space-y-1">
            <div className="text-xs font-bold text-[#006a61] dark:text-[#5eead4]">
              {isEn
                ? 'New Assessment Shared from Assessments Simulator'
                : 'نتيجة مقياس جديدة مرفقة للمراجعة من المحاكي'}
            </div>
            <div className="text-sm font-bold text-[#001428] dark:text-white">
              {sharedAssessments[0].scaleTitle} ·{' '}
              <span dir="ltr" className="tabular-nums text-[#0d9488] dark:text-[#5eead4]">
                {sharedAssessments[0].scoreCode}
              </span>
            </div>
            <p className="text-xs text-[#43474d] dark:text-[#a8bdd6]">
              {sharedAssessments[0].counselorBrief}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('assessments')}
            className="px-4 py-2 rounded-lg border border-[#0d9488]/40 text-xs font-bold text-[#006a61] dark:text-[#5eead4] hover:bg-[#0d9488]/10 shrink-0"
          >
            {isEn ? 'Review Scale Report' : 'مراجعة التقرير'}
          </button>
        </div>
      )}

      {/* Confirmation Banners */}
      {(recSuccess || sessionFeedback || bookingSuccess) && (
        <div
          role="status"
          className="bg-[#059669]/10 dark:bg-[#059669]/20 border border-[#059669]/30 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
        >
          <div className="flex items-center gap-2.5 text-sm font-bold text-[#006a61] dark:text-[#5eead4]">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <span>{recSuccess ?? sessionFeedback ?? bookingSuccess}</span>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="px-4 py-1.5 rounded-lg bg-[#006a61] text-white text-xs font-bold hover:bg-[#005049] whitespace-nowrap"
            >
              {isEn ? 'Verify in Beneficiary Portal' : 'معاينة في بوابة المستفيد'}
            </button>
            <button
              type="button"
              onClick={() => {
                setRecSuccess(null);
                setSessionFeedback(null);
                setBookingSuccess(null);
              }}
              aria-label={isEn ? 'Dismiss notice' : 'إغلاق الرسالة'}
              className="text-[#43474d] dark:text-[#a8bdd6] hover:text-[#001428] dark:hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* WORKSPACE TAB: Beneficiary Cases + Session Controls + Live Recommendation Form */}
      {workspaceTab === 'workspace' && (
        <div className="space-y-8">
          {/* Top Metrics */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="card-elevated rounded-2xl p-5">
              <div className="text-xs font-medium text-[#43474d] dark:text-[#a8bdd6]">
                {language === 'en' ? 'Active Beneficiary Cases' : 'ملفات المستفيدين النشطة'}
              </div>
              <div className="text-2xl font-bold text-[#001428] dark:text-white tabular-nums mt-1">
                {beneficiaryCases.length}
              </div>
            </div>
            <div className="card-elevated rounded-2xl p-5">
              <div className="text-xs font-medium text-[#43474d] dark:text-[#a8bdd6]">
                {language === 'en' ? 'Military Transition Cases' : 'حالات التحول المدني العسكري'}
              </div>
              <div className="text-2xl font-bold text-[#006a61] dark:text-[#5eead4] tabular-nums mt-1">
                {beneficiaryCases.filter((b) => b.stageKey === 'military_transition').length}
              </div>
            </div>
            <div className="card-elevated rounded-2xl p-5">
              <div className="text-xs font-medium text-[#43474d] dark:text-[#a8bdd6]">
                {language === 'en' ? 'Scheduled Sessions' : 'الجلسات المجدولة والمتابعة'}
              </div>
              <div className="text-2xl font-bold text-[#001428] dark:text-white tabular-nums mt-1">
                {sessions.filter((s) => s.status !== 'ملغاة').length}
              </div>
            </div>
            <div className="card-elevated rounded-2xl p-5">
              <div className="text-xs font-medium text-[#43474d] dark:text-[#a8bdd6]">
                {language === 'en' ? 'Recommendations Issued' : 'التوصيات المرسلة للمستفيدين'}
              </div>
              <div className="text-2xl font-bold text-[#b45309] dark:text-[#ffb77d] tabular-nums mt-1">
                {recommendations.length}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Right 7 cols: Beneficiary Cases List + Session Scheduling & Status Controls */}
            <div className="lg:col-span-7 space-y-6">
              {/* Beneficiaries Cards with Assessment Summaries */}
              <section className="card-elevated rounded-2xl p-6 md:p-7 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#ebeef1] dark:border-[#1e3550] pb-4">
                  <div className="flex items-center gap-2">
                    <UserCheck className="w-5 h-5 text-[#0d9488] dark:text-[#5eead4]" />
                    <h2 className="text-xl font-bold text-[#001428] dark:text-white">
                      {language === 'en'
                        ? 'Beneficiaries & Assessment Summaries'
                        : 'قائمة المستفيدين وملخصات التقييم'}
                    </h2>
                  </div>
                  <span className="text-xs font-semibold text-[#43474d] dark:text-[#a8bdd6] tabular-nums">
                    {filteredCases.length} / {beneficiaryCases.length}
                  </span>
                </div>

                {/* Filters */}
                <div className="space-y-3">
                  <div className="flex flex-wrap gap-1.5">
                    {STAGE_FILTERS.map((sf) => {
                      const active = stageFilter === sf.id;
                      return (
                        <button
                          key={sf.id}
                          type="button"
                          onClick={() => setStageFilter(sf.id)}
                          aria-pressed={active}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                            active
                              ? 'bg-[#0f2942] dark:bg-[#0d9488] text-white'
                              : 'bg-[#f4f7fa] dark:bg-[#0b1b2e] text-[#43474d] dark:text-[#a8bdd6] border border-[#dce4ee] dark:border-[#1e3550] hover:border-[#0d9488]'
                          }`}
                        >
                          {language === 'en' ? sf.en : sf.ar}
                        </button>
                      );
                    })}
                  </div>

                  <div className="relative">
                    <label htmlFor="beneficiary-case-search" className="sr-only">
                      {isEn ? 'Search beneficiary cases' : 'بحث في ملفات المستفيدين'}
                    </label>
                    <input
                      id="beneficiary-case-search"
                      type="text"
                      value={caseQuery}
                      onChange={(e) => setCaseQuery(e.target.value)}
                      placeholder={
                        isEn
                          ? 'Search beneficiary name, Holland code, or target track...'
                          : 'ابحث باسم المستفيد، رمز هولاند، أو المسار المستهدف...'
                      }
                      className="w-full h-11 ps-4 pe-10 rounded-lg border border-[#dce4ee] dark:border-[#1e3550] bg-[#f7fafd] dark:bg-[#0b1b2e] text-sm text-[#181c1e] dark:text-[#f1f5f9] placeholder:text-[#64748b] dark:placeholder:text-[#7a92ae] focus:outline-none focus:border-[#0d9488]"
                    />
                    <Search className="w-4 h-4 text-[#43474d] dark:text-[#a8bdd6] absolute end-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                </div>

                {filteredCases.length === 0 ? (
                  <p className="text-sm text-[#43474d] dark:text-[#a8bdd6] py-4 text-center">
                    {isEn
                      ? 'No beneficiary cases match your current search.'
                      : 'لا توجد ملفات مطابقة لمعايير البحث الحالية.'}
                  </p>
                ) : (
                  <div className="space-y-3">
                    {filteredCases.map((rawItem) => {
                      const item = getLocalizedBeneficiaryCase(rawItem, language);
                      const isSelected = selectedBeneficiary?.id === item.id;
                      return (
                        <article
                          key={item.id}
                          className={`rounded-xl p-4 border transition-colors space-y-2.5 ${
                            isSelected
                              ? 'bg-[#0d9488]/8 dark:bg-[#0d9488]/15 border-[#0d9488]'
                              : 'bg-[#f7fafd] dark:bg-[#0b1b2e] border-[#dce4ee] dark:border-[#1e3550]'
                          }`}
                        >
                          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                            <div className="space-y-1">
                              <div className="text-xs font-semibold text-[#006a61] dark:text-[#5eead4]">
                                {item.stageLabel} ·{' '}
                                <span dir="ltr" className="tabular-nums font-bold">
                                  {item.hollandCode}
                                </span>{' '}
                                · {item.lastActivity}
                              </div>
                              <h3 className="text-base font-bold text-[#001428] dark:text-white">
                                {item.name}
                              </h3>
                              <div className="text-xs text-[#43474d] dark:text-[#a8bdd6]">
                                {item.assessmentScale} · {item.targetTrack}
                              </div>
                            </div>

                            <div className="flex items-center gap-3 shrink-0">
                              <span className="text-sm font-bold text-[#b45309] dark:text-[#ffb77d] tabular-nums">
                                {isEn
                                  ? `Readiness ${item.readinessScore}%`
                                  : `جاهزية ${item.readinessScore}%`}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleSelectCase(rawItem)}
                                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
                                  isSelected
                                    ? 'bg-[#0f2942] dark:bg-[#0d9488] text-white'
                                    : 'border border-[#dce4ee] dark:border-[#1e3550] bg-white dark:bg-[#10243b] text-[#0f2942] dark:text-[#e2e8f0] hover:border-[#0d9488]'
                                }`}
                              >
                                {isSelected
                                  ? isEn
                                    ? 'Selected'
                                    : 'مُختار للتوصية'
                                  : isEn
                                    ? 'Select Case'
                                    : 'تحديد الحالة'}
                              </button>
                            </div>
                          </div>

                          <p className="text-xs text-[#43474d] dark:text-[#a8bdd6] leading-relaxed">
                            {item.summaryNote}
                          </p>
                        </article>
                      );
                    })}
                  </div>
                )}
              </section>

              {/* Session Scheduling & Status Controls */}
              <section className="card-elevated rounded-2xl p-6 md:p-7 space-y-5">
                <div className="flex items-center justify-between border-b border-[#ebeef1] dark:border-[#1e3550] pb-4">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-[#d97706] dark:text-[#ffb77d]" />
                    <h2 className="text-lg font-bold text-[#001428] dark:text-white">
                      {isEn
                        ? 'Session Scheduling & Status Controls'
                        : 'إدارة الجلسات وجدولة المتابعة'}
                    </h2>
                  </div>
                  <span className="text-xs font-semibold text-[#43474d] dark:text-[#a8bdd6] tabular-nums">
                    {isEn ? `${sessions.length} Sessions` : `${sessions.length} جلسات`}
                  </span>
                </div>

                {/* Quick Schedule Form */}
                <form
                  onSubmit={handleQuickSchedule}
                  className="bg-[#f4f7fa] dark:bg-[#0b1b2e] border border-[#dce4ee] dark:border-[#1e3550] rounded-xl p-4 space-y-3"
                >
                  <div className="text-xs font-bold text-[#0f2942] dark:text-[#cbd5e1]">
                    {isEn
                      ? `Quick Schedule for: ${selectedBeneficiary?.name ?? ''}`
                      : `جدولة جلسة متابعة سريعة لـ: ${selectedBeneficiary?.name ?? ''}`}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <select
                      aria-label={isEn ? 'Suggested session slot' : 'الموعد المقترح للجلسة'}
                      value={quickSlot}
                      onChange={(e) => setQuickSlot(e.target.value)}
                      className="h-10 px-3 rounded-lg border border-[#dce4ee] dark:border-[#1e3550] bg-white dark:bg-[#10243b] text-xs font-semibold text-[#181c1e] dark:text-[#f1f5f9]"
                    >
                      <option value="اليوم 06:30 م">{translateTerm('اليوم 06:30 م', language)}</option>
                      <option value="غداً 04:00 م">{translateTerm('غداً 04:00 م', language)}</option>
                      <option value="الأحد 11:00 ص">{translateTerm('الأحد 11:00 ص', language)}</option>
                      <option value="الإثنين 05:15 م">
                        {translateTerm('الإثنين 05:15 م', language)}
                      </option>
                    </select>
                    <select
                      aria-label={isEn ? 'Session delivery mode' : 'نمط الجلسة'}
                      value={quickSessionType}
                      onChange={(e) =>
                        setQuickSessionType(e.target.value as BookedSession['sessionType'])
                      }
                      className="h-10 px-3 rounded-lg border border-[#dce4ee] dark:border-[#1e3550] bg-white dark:bg-[#10243b] text-xs font-semibold text-[#181c1e] dark:text-[#f1f5f9]"
                    >
                      <option value="جلسة مرئية عن بُعد">
                        {translateTerm('جلسة مرئية عن بُعد', language)}
                      </option>
                      <option value="مراجعة السيرة والمسار">
                        {translateTerm('مراجعة السيرة والمسار', language)}
                      </option>
                      <option value="استشارة حضورية">
                        {translateTerm('استشارة حضورية', language)}
                      </option>
                    </select>
                    <button
                      type="submit"
                      className="h-10 px-4 rounded-lg bg-[#0f2942] dark:bg-[#0d9488] text-white text-xs font-bold hover:opacity-90 whitespace-nowrap"
                    >
                      {isEn ? 'Schedule Session' : 'اعتماد جدولة الجلسة'}
                    </button>
                  </div>
                  <input
                    type="text"
                    aria-label={isEn ? 'Scheduled session topic' : 'موضوع الجلسة المجدولة'}
                    value={quickTopic}
                    onChange={(e) => setQuickTopic(e.target.value)}
                    placeholder={
                      isEn
                        ? 'Session focus (optional, e.g., review transition roadmap)...'
                        : 'محور الجلسة (اختياري: مثال مراجعة خطة التحول المهني)...'
                    }
                    className="w-full h-10 px-3 rounded-lg border border-[#dce4ee] dark:border-[#1e3550] bg-white dark:bg-[#10243b] text-xs text-[#181c1e] dark:text-[#f1f5f9] placeholder:text-[#64748b] dark:placeholder:text-[#7a92ae]"
                  />
                </form>

                {/* Active Sessions with Status Controls */}
                <div className="divide-y divide-[#ebeef1] dark:divide-[#1e3550]">
                  {sessions.map((rawSes) => {
                    const ses = getLocalizedSession(rawSes, language);
                    return (
                      <div
                        key={ses.id}
                        className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="space-y-1">
                          <div className="text-sm font-bold text-[#001428] dark:text-white">
                            {ses.counselorName}
                          </div>
                          <div className="text-xs text-[#43474d] dark:text-[#a8bdd6] tabular-nums">
                            {ses.dateLabel} · {ses.timeSlot} · {ses.sessionType}
                          </div>
                          <div className="text-xs text-[#43474d] dark:text-[#a8bdd6]">{ses.topic}</div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <label htmlFor={`status-${ses.id}`} className="sr-only">
                            {isEn
                              ? `Update session status ${ses.topic}`
                              : `تحديث حالة الجلسة ${ses.topic}`}
                          </label>
                          <select
                            id={`status-${ses.id}`}
                            value={rawSes.status}
                            onChange={(e) =>
                              onUpdateSessionStatus(
                                ses.id,
                                e.target.value as BookedSession['status'],
                              )
                            }
                            className="h-9 px-3 rounded-lg border border-[#dce4ee] dark:border-[#1e3550] bg-[#f7fafd] dark:bg-[#0b1b2e] text-xs font-bold text-[#0f2942] dark:text-[#e2e8f0]"
                          >
                            {SESSION_STATUSES.map((st) => (
                              <option key={st} value={st}>
                                {translateTerm(st, language)}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            </div>

            {/* Left 5 cols: Working Form to Send New Recommendation / Note */}
            <div className="lg:col-span-5 space-y-6">
              <section className="card-elevated rounded-2xl p-6 md:p-7 space-y-5">
                <div className="flex items-center gap-2 border-b border-[#ebeef1] dark:border-[#1e3550] pb-4">
                  <ClipboardList className="w-5 h-5 text-[#0d9488] dark:text-[#5eead4]" />
                  <div>
                    <h2 className="text-lg font-bold text-[#001428] dark:text-white">
                      {isEn
                        ? 'Send Recommendation to Beneficiary'
                        : 'إرسال توصية وملاحظة للمستفيد'}
                    </h2>
                    <p className="text-xs text-[#43474d] dark:text-[#a8bdd6]">
                      {isEn
                        ? 'Recommendations appear immediately in the Beneficiary Portal and can be added to their IDP.'
                        : 'تظهر التوصية فور إرسالها داخل بوابة المستفيد وتُدرج في خطة التطوير عند تحديدها.'}
                    </p>
                  </div>
                </div>

                {recError && (
                  <div
                    role="alert"
                    className="bg-[#ba1a1a]/10 border border-[#ba1a1a]/30 rounded-xl p-3 text-xs font-bold text-[#ba1a1a] dark:text-[#ffb4ab]"
                  >
                    {recError}
                  </div>
                )}

                <form onSubmit={handleSubmitRecommendation} className="space-y-4">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="rec-beneficiary"
                      className="block text-xs font-bold text-[#0f2942] dark:text-[#cbd5e1]"
                    >
                      {isEn ? 'Target Beneficiary' : 'المستفيد المستهدف'}
                    </label>
                    <select
                      id="rec-beneficiary"
                      value={selectedBeneficiary?.id ?? ''}
                      onChange={(e) => {
                        const found = beneficiaryCases.find((b) => b.id === e.target.value);
                        if (found) handleSelectCase(found);
                      }}
                      className="w-full h-11 px-3 rounded-lg border border-[#dce4ee] dark:border-[#1e3550] bg-[#f7fafd] dark:bg-[#0b1b2e] text-sm font-semibold text-[#181c1e] dark:text-[#f1f5f9]"
                    >
                      {beneficiaryCases.map((rawB) => {
                        const b = getLocalizedBeneficiaryCase(rawB, language);
                        return (
                          <option key={b.id} value={b.id}>
                            {b.name} ({b.stageLabel} · {b.hollandCode})
                          </option>
                        );
                      })}
                    </select>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <label
                        htmlFor="rec-counselor"
                        className="block text-xs font-bold text-[#0f2942] dark:text-[#cbd5e1]"
                      >
                        {isEn ? 'Issuing Counselor' : 'المرشد المُرسل'}
                      </label>
                      <select
                        id="rec-counselor"
                        value={recCounselorName}
                        onChange={(e) => setRecCounselorName(e.target.value)}
                        className="w-full h-11 px-2.5 rounded-lg border border-[#dce4ee] dark:border-[#1e3550] bg-[#f7fafd] dark:bg-[#0b1b2e] text-xs font-semibold text-[#181c1e] dark:text-[#f1f5f9]"
                      >
                        {COUNSELORS_DATA.map((c) => (
                          <option key={c.id} value={c.name}>
                            {getLocalizedCounselor(c, language).name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="rec-priority"
                        className="block text-xs font-bold text-[#0f2942] dark:text-[#cbd5e1]"
                      >
                        {isEn ? 'Priority Level' : 'مستوى الأولوية'}
                      </label>
                      <select
                        id="rec-priority"
                        value={recPriority}
                        onChange={(e) => setRecPriority(e.target.value as RecommendationPriority)}
                        className="w-full h-11 px-2.5 rounded-lg border border-[#dce4ee] dark:border-[#1e3550] bg-[#f7fafd] dark:bg-[#0b1b2e] text-xs font-semibold text-[#181c1e] dark:text-[#f1f5f9]"
                      >
                        <option value="قياسي">{translateTerm('قياسي', language)}</option>
                        <option value="عاجل">{translateTerm('عاجل', language)}</option>
                        <option value="تطويري">{translateTerm('تطويري', language)}</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="rec-track"
                      className="block text-xs font-bold text-[#0f2942] dark:text-[#cbd5e1]"
                    >
                      {isEn ? 'Recommended Pathway or Program' : 'المسار أو البرنامج الموصى به'}
                    </label>
                    <input
                      id="rec-track"
                      type="text"
                      value={recTargetTrack}
                      onChange={(e) => setRecTargetTrackOverride(e.target.value)}
                      placeholder={
                        isEn
                          ? 'e.g. Cybersecurity Bootcamp or NEBOSH IGC'
                          : 'مثال: معسكر الأمن السيبراني أو شهادة NEBOSH'
                      }
                      className="w-full h-11 px-3 rounded-lg border border-[#dce4ee] dark:border-[#1e3550] bg-[#f7fafd] dark:bg-[#0b1b2e] text-sm text-[#181c1e] dark:text-[#f1f5f9]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="rec-note"
                      className="block text-xs font-bold text-[#0f2942] dark:text-[#cbd5e1]"
                    >
                      {isEn ? 'Recommendation & Guidance Note' : 'نص التوصية والملاحظة الإرشادية'}
                    </label>
                    <textarea
                      id="rec-note"
                      rows={4}
                      value={recNote}
                      onChange={(e) => setRecNote(e.target.value)}
                      placeholder={
                        isEn
                          ? 'Write actionable next steps or detailed guidance for the beneficiary...'
                          : 'اكتب خطة التحرك الموصى بها أو الملاحظات التفصيلية للمستفيد...'
                      }
                      className="w-full p-3 rounded-lg border border-[#dce4ee] dark:border-[#1e3550] bg-[#f7fafd] dark:bg-[#0b1b2e] text-sm text-[#181c1e] dark:text-[#f1f5f9] placeholder:text-[#64748b] dark:placeholder:text-[#7a92ae]"
                    />
                  </div>

                  <label className="flex items-center gap-2.5 text-xs font-semibold text-[#0f2942] dark:text-[#cbd5e1] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={recAddToIdp}
                      onChange={(e) => setRecAddToIdp(e.target.checked)}
                      className="w-4 h-4 accent-[#0d9488]"
                    />
                    <span>
                      {isEn
                        ? 'Automatically add as a milestone in Individual Development Plan (IDP)'
                        : 'إدراج التوصية تلقائياً كخطوة في خطة التطوير الفردية (IDP)'}
                    </span>
                  </label>

                  <button
                    type="submit"
                    className="w-full py-3 rounded-xl bg-[#d97706] hover:bg-[#b45309] text-white text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors"
                  >
                    <Send className="w-4 h-4" />
                    <span>
                      {isEn ? 'Send Recommendation to Portal' : 'إرسال التوصية لبوابة المستفيد'}
                    </span>
                  </button>
                </form>
              </section>

              {/* Recent Issued Recommendations */}
              <section className="card-elevated rounded-2xl p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-[#ebeef1] dark:border-[#1e3550] pb-3">
                  <h3 className="text-base font-bold text-[#001428] dark:text-white">
                    {isEn
                      ? `Issued Recommendations Log (${recommendations.length})`
                      : `سجل التوصيات الصادرة (${recommendations.length})`}
                  </h3>
                </div>

                <div className="divide-y divide-[#ebeef1] dark:divide-[#1e3550]">
                  {recommendations.slice(0, 4).map((rawR) => {
                    const r = getLocalizedRecommendation(rawR, language);
                    return (
                      <div key={r.id} className="py-3 first:pt-0 last:pb-0 space-y-1">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-bold text-[#001428] dark:text-white">
                            {r.beneficiaryName}
                          </span>
                          <span className="text-[#006a61] dark:text-[#5eead4] font-semibold">
                            {r.priority} · {r.createdAt}
                          </span>
                        </div>
                        <div className="text-xs font-semibold text-[#0f2942] dark:text-[#cbd5e1]">
                          {r.targetTrack}
                        </div>
                        <p className="text-xs text-[#43474d] dark:text-[#a8bdd6] line-clamp-2">
                          {r.note}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </section>
            </div>
          </div>
        </div>
      )}

      {/* DIRECTORY TAB: Preserved Certified Counselors Directory + Booking Modal */}
      {workspaceTab === 'directory' && (
        <div className="space-y-8">
          {/* Filter Bar */}
          <div className="card-elevated rounded-2xl p-6 md:p-7 space-y-4">
            <div className="flex flex-wrap gap-2">
              {SPECIALTIES.map((spec) => {
                const active = selectedSpecialty === spec;
                return (
                  <button
                    key={spec}
                    type="button"
                    onClick={() => setSelectedSpecialty(spec)}
                    className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#0d9488] text-white border border-[#0d9488]'
                        : 'bg-white dark:bg-[#0b1b2e] text-[#0f2942] dark:text-[#cbd5e1] border border-[#dce4ee] dark:border-[#1e3550] hover:border-[#0d9488]'
                    }`}
                  >
                    {translateTerm(spec, language)}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 pt-3 border-t border-[#ebeef1] dark:border-[#1e3550]">
              <div className="md:col-span-8 relative">
                <label htmlFor="counselor-search" className="sr-only">
                  {isEn ? 'Search for a career advisor' : 'ابحث عن مرشد مهني'}
                </label>
                <input
                  id="counselor-search"
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={
                    isEn
                      ? 'Search by advisor name, specialty, or domain expertise...'
                      : 'ابحث باسم المستشار، التخصص، أو مجال الخبرة...'
                  }
                  className="w-full h-12 ps-4 pe-10 rounded-lg border border-[#dce4ee] dark:border-[#1e3550] bg-[#f7fafd] dark:bg-[#0b1b2e] text-sm text-[#181c1e] dark:text-[#f1f5f9] placeholder:text-[#64748b] dark:placeholder:text-[#7a92ae] focus:outline-none focus:border-[#0d9488]"
                />
                <Search className="w-4 h-4 text-[#43474d] dark:text-[#a8bdd6] absolute end-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>

              <div className="md:col-span-4">
                <label htmlFor="availability-filter" className="sr-only">
                  {isEn ? 'Availability' : 'حالة التوفر'}
                </label>
                <select
                  id="availability-filter"
                  value={availabilityFilter}
                  onChange={(e) =>
                    setAvailabilityFilter(
                      e.target.value as 'الكل' | 'متاح اليوم' | 'هذا الأسبوع',
                    )
                  }
                  className="w-full h-12 px-3 rounded-lg border border-[#dce4ee] dark:border-[#1e3550] bg-[#f7fafd] dark:bg-[#0b1b2e] text-sm text-[#181c1e] dark:text-[#f1f5f9] focus:outline-none focus:border-[#0d9488]"
                >
                  <option value="الكل">{isEn ? 'Availability: All' : 'التوفر: الكل'}</option>
                  <option value="متاح اليوم">{translateTerm('متاح اليوم', language)}</option>
                  <option value="هذا الأسبوع">
                    {isEn ? 'Available This Week' : 'متاح هذا الأسبوع'}
                  </option>
                </select>
              </div>
            </div>
          </div>

          {/* Counselors Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCounselors.map((rawCounselor) => {
              const counselor = getLocalizedCounselor(rawCounselor, language);
              const initials = counselor.name
                .replace(/^د\.\s*|^أ\.\s*|^م\.\s*|^اللواء م\.\s*|^Dr\.\s*|^Maj\. Gen\. \(Ret\.\)\s*|^Eng\.\s*/i, '')
                .split(' ')
                .slice(0, 2)
                .map((w) => w[0])
                .join('');

              return (
                <article
                  key={counselor.id}
                  className="card-elevated card-interactive rounded-2xl p-7 flex flex-col justify-between"
                >
                  <div className="space-y-4">
                    <div className="flex items-start gap-4">
                      <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#0f2942] to-[#001428] text-white font-bold text-lg flex items-center justify-center shrink-0">
                        {initials}
                      </div>
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span className="font-bold text-[#006a61] dark:text-[#5eead4]">
                            {counselor.specialty}
                          </span>
                          <span aria-hidden="true" className="text-[#94a3b8]">
                            ·
                          </span>
                          <span className="font-semibold text-[#006a61] dark:text-[#5eead4]">
                            {counselor.availability}
                          </span>
                        </div>
                        <h2 className="text-base font-bold text-[#001428] dark:text-white leading-snug">
                          {counselor.name}
                        </h2>
                        <div className="text-xs text-[#43474d] dark:text-[#a8bdd6]">
                          {counselor.title}
                        </div>
                      </div>
                    </div>

                    <p className="text-sm text-[#43474d] dark:text-[#a8bdd6] leading-relaxed">
                      {counselor.bio}
                    </p>

                    <div className="grid grid-cols-3 gap-2 p-3.5 rounded-xl bg-[#f4f7fa] dark:bg-[#0b1b2e] border border-[#dce4ee]/80 dark:border-[#1e3550] text-center">
                      <div>
                        <div className="text-xs text-[#43474d] dark:text-[#a8bdd6]">
                          {isEn ? 'Experience' : 'الخبرة'}
                        </div>
                        <div className="text-sm font-bold text-[#001428] dark:text-white tabular-nums mt-0.5">
                          {isEn ? `${counselor.yearsExperience} yrs` : `${counselor.yearsExperience} سنة`}
                        </div>
                      </div>
                      <div>
                        <div className="text-xs text-[#43474d] dark:text-[#a8bdd6]">
                          {isEn ? 'Sessions' : 'الجلسات'}
                        </div>
                        <div className="text-sm font-bold text-[#001428] dark:text-white tabular-nums mt-0.5">
                          +{counselor.sessionsCompleted}
                        </div>
                      </div>
                      <div>
                        <div className="text-xs text-[#43474d] dark:text-[#a8bdd6]">
                          {isEn ? 'Rating' : 'التقييم'}
                        </div>
                        <div className="text-sm font-bold text-[#b45309] dark:text-[#ffb77d] tabular-nums inline-flex items-center justify-center gap-1 mt-0.5">
                          <Star className="w-3.5 h-3.5 fill-[#d97706] text-[#d97706]" />
                          <span>{counselor.rating.toFixed(1)}</span>
                        </div>
                      </div>
                    </div>

                    <div className="text-xs text-[#43474d] dark:text-[#a8bdd6]">
                      <span className="font-semibold text-[#0f2942] dark:text-[#cbd5e1]">
                        {isEn ? 'Credentials: ' : 'الاعتمادات: '}
                      </span>
                      {counselor.credentials.join(' · ')}
                    </div>
                  </div>

                  <div className="pt-5 mt-5 border-t border-[#eef2f6] dark:border-[#1e3550] space-y-3">
                    <div className="text-xs text-[#43474d] dark:text-[#a8bdd6] flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-[#0d9488] dark:text-[#2dd4bf]" />
                      <span>
                        {isEn ? 'Next Slots:' : 'أقرب المواعيد:'}{' '}
                        {counselor.availableSlots.slice(0, 2).join(' | ')}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => openBooking(rawCounselor)}
                      className="w-full py-2.5 px-4 rounded-xl bg-[#d97706] hover:bg-[#b45309] text-white text-sm font-bold transition-colors"
                    >
                      {isEn ? 'Book Advisory Session' : 'حجز جلسة إرشادية'}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* Booking Modal */}
      {bookingCounselor && (() => {
        const locBookCounselor = getLocalizedCounselor(bookingCounselor, language);
        return (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="book-counselor-title"
            className="fixed inset-0 z-50 bg-[#001428]/55 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <div className="bg-white dark:bg-[#10243b] border border-[#dce4ee] dark:border-[#1e3550] rounded-2xl max-w-lg w-full p-6 md:p-8 space-y-5">
              <div className="flex items-start justify-between gap-4 border-b border-[#ebeef1] dark:border-[#1e3550] pb-4">
                <div>
                  <div className="text-xs font-semibold text-[#0d9488] dark:text-[#5eead4]">
                    {isEn ? 'Book Consultation Slot' : 'حجز موعد استشارة'} ·{' '}
                    {locBookCounselor.specialty}
                  </div>
                  <h2
                    id="book-counselor-title"
                    className="text-xl font-bold text-[#001428] dark:text-white mt-1"
                  >
                    {locBookCounselor.name}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setBookingCounselor(null)}
                  aria-label={isEn ? 'Close booking modal' : 'إغلاق نافذة الحجز'}
                  className="p-2 rounded-lg border border-[#dce4ee] dark:border-[#1e3550] text-[#43474d] dark:text-[#a8bdd6] hover:text-[#001428] dark:hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleConfirmBooking} className="space-y-4">
                <div className="space-y-2">
                  <span className="block text-xs font-bold text-[#0f2942] dark:text-[#cbd5e1]">
                    {isEn ? 'Select an Available Slot' : 'اختر الموعد المتاح'}
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {bookingCounselor.availableSlots.map((slot) => {
                      const locSlot = translateTerm(slot, language);
                      const isTaken = sessions.some(
                        (s) =>
                          s.status !== 'ملغاة' &&
                          s.counselorId === bookingCounselor.id &&
                          (`${s.dateLabel} ${s.timeSlot}` === slot ||
                            `${translateTerm(s.dateLabel, 'en')} ${translateTerm(s.timeSlot, 'en')}` ===
                              translateTerm(slot, 'en')),
                      );
                      return (
                        <button
                          key={slot}
                          type="button"
                          disabled={isTaken}
                          onClick={() => setSelectedSlot(slot)}
                          className={`py-2.5 px-3 rounded-lg border text-xs font-bold transition-colors disabled:opacity-40 disabled:line-through ${
                            selectedSlot === slot
                              ? 'bg-[#0f2942] dark:bg-[#0d9488] border-[#0f2942] dark:border-[#0d9488] text-white'
                              : 'bg-[#f7fafd] dark:bg-[#0b1b2e] border-[#dce4ee] dark:border-[#1e3550] text-[#181c1e] dark:text-[#e2e8f0] hover:border-[#0d9488]'
                          }`}
                        >
                          {locSlot}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="session-type"
                    className="block text-xs font-bold text-[#0f2942] dark:text-[#cbd5e1]"
                  >
                    {isEn ? 'Session Format' : 'نوع الجلسة'}
                  </label>
                  <select
                    id="session-type"
                    value={sessionType}
                    onChange={(e) => setSessionType(e.target.value as BookedSession['sessionType'])}
                    className="w-full h-11 px-3 rounded-lg border border-[#dce4ee] dark:border-[#1e3550] bg-[#f7fafd] dark:bg-[#0b1b2e] text-sm text-[#181c1e] dark:text-[#f1f5f9] focus:outline-none focus:border-[#0d9488]"
                  >
                    <option value="جلسة مرئية عن بُعد">
                      {translateTerm('جلسة مرئية عن بُعد', language)}
                    </option>
                    <option value="مراجعة السيرة والمسار">
                      {translateTerm('مراجعة السيرة والمسار', language)}
                    </option>
                    <option value="استشارة حضورية">
                      {translateTerm('استشارة حضورية', language)}
                    </option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="session-topic"
                    className="block text-xs font-bold text-[#0f2942] dark:text-[#cbd5e1]"
                  >
                    {isEn ? 'Session Topic / Objective' : 'محور الجلسة المطلوب'}
                  </label>
                  <textarea
                    id="session-topic"
                    rows={3}
                    required
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="w-full p-3 rounded-lg border border-[#dce4ee] dark:border-[#1e3550] bg-[#f7fafd] dark:bg-[#0b1b2e] text-sm text-[#181c1e] dark:text-[#f1f5f9] focus:outline-none focus:border-[#0d9488]"
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setBookingCounselor(null)}
                    className="px-4 py-2.5 rounded-lg border border-[#dce4ee] dark:border-[#1e3550] text-sm font-semibold text-[#43474d] dark:text-[#a8bdd6]"
                  >
                    {isEn ? 'Cancel' : 'إلغاء'}
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-lg bg-[#d97706] hover:bg-[#b45309] text-white text-sm font-bold"
                  >
                    {isEn ? 'Confirm Booking' : 'تأكيد حجز الجلسة'}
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
