import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Check,
  CheckCircle2,
  Compass,
  GraduationCap,
  HeartHandshake,
  PhoneCall,
  Send,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import {
  CAREERS_DATA,
  PARENT_CHECKLIST_ITEMS,
  PARENT_DEPENDENTS_DATA,
  PARENT_GUIDE_TOPICS,
} from '../../data/mockData';
import {
  AppView,
  DevelopmentStep,
  KnowledgeResourceTab,
  ParentConsultationRequest,
  RiasecScores,
} from '../../types/platform';
import { calculateCareerMatch, calculateParentSupportScore } from '../../utils/riasec';
import { createParentConsultationRequest } from '../../utils/portals';
import { AffinityRing } from '../AffinityRing';
import { RolePortalSwitcher } from '../RolePortalSwitcher';
import { usePreferences } from '../../context/PreferencesContext';

interface ParentsViewProps {
  hollandCode: string;
  riasecScores: RiasecScores;
  consultations: ParentConsultationRequest[];
  onSubmitConsultation: (req: ParentConsultationRequest) => void;
  onAddIdpStep: (title: string, category: DevelopmentStep['category']) => void;
  onOpenResourceTab: (tab: KnowledgeResourceTab) => void;
  onNavigate: (view: AppView) => void;
}

type ParentSectionTab = 'tracking' | 'dialogue' | 'financial';

const CONSULTATION_TOPICS = [
  'مواءمة التخصص الجامعي مع نتائج مقياس هولاند',
  'المفاضلة بين المسار الجامعي والتدريب التقني (TVET)',
  'التخطيط المالي وبرامج المنح والابتعاث',
  'تنسيق جلسة حوار أسري مع مرشد مهني مختص',
];

export const ParentsView: React.FC<ParentsViewProps> = ({
  hollandCode,
  riasecScores,
  consultations,
  onSubmitConsultation,
  onAddIdpStep,
  onOpenResourceTab,
  onNavigate,
}) => {
  const { t, language } = usePreferences();
  const [activeTab, setActiveTab] = useState<ParentSectionTab>('tracking');
  const [selectedDependentId, setSelectedDependentId] = useState(PARENT_DEPENDENTS_DATA[0].id);
  const [completedChecks, setCompletedChecks] = useState<string[]>(['pc-1']);
  const [parentNote, setParentNote] = useState('');
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);
  const [expandedGuideId, setExpandedGuideId] = useState<string>(PARENT_GUIDE_TOPICS[0].id);

  // Specialist Consultation / Contact Request Form State
  const [consultParentName, setConsultParentName] = useState('خالد بن صالح المنصور');
  const [consultContact, setConsultContact] = useState('');
  const [consultTopic, setConsultTopic] = useState(CONSULTATION_TOPICS[0]);
  const [consultChannel, setConsultChannel] =
    useState<ParentConsultationRequest['preferredChannel']>('جلسة مرئية عن بُعد');
  const [consultTime, setConsultTime] = useState('الفترة المسائية (5:00 م - 8:00 م)');
  const [consultNotes, setConsultNotes] = useState('');
  const [consultError, setConsultError] = useState<string | null>(null);
  const [consultConfirmation, setConsultConfirmation] = useState<ParentConsultationRequest | null>(
    null,
  );

  const selectedDependent = useMemo(
    () =>
      PARENT_DEPENDENTS_DATA.find((d) => d.id === selectedDependentId) ??
      PARENT_DEPENDENTS_DATA[0],
    [selectedDependentId],
  );

  const supportScore = useMemo(
    () => calculateParentSupportScore(completedChecks, PARENT_CHECKLIST_ITEMS.length),
    [completedChecks],
  );

  const topMatchedCareers = useMemo(() => {
    return [...CAREERS_DATA]
      .map((c) => ({ career: c, match: calculateCareerMatch(c, riasecScores) }))
      .sort((a, b) => b.match - a.match)
      .slice(0, 3);
  }, [riasecScores]);

  const toggleCheck = (id: string) => {
    setCompletedChecks((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleSendRecommendation = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = parentNote.trim();
    if (!trimmed) return;
    onAddIdpStep(
      `توصية ولي الأمر (${selectedDependent.name.split(' ')[0]}): ${trimmed}`,
      'إرشاد',
    );
    setFeedbackMessage(
      `تم إرسال التوصية إلى خطة التطوير الفردية (IDP) في لوحة المستفيد بنجاح.`,
    );
    setParentNote('');
  };

  const handleQuickRecommendMajor = (majorTitle: string) => {
    onAddIdpStep(`استكشاف تخصص مقترح مع الأسرة: ${majorTitle}`, 'تقييم');
    setFeedbackMessage(`تمت إضافة «${majorTitle}» كخطوة متابعة في لوحة المستفيد.`);
  };

  const handleSubmitConsultationForm = (e: React.FormEvent) => {
    e.preventDefault();
    const res = createParentConsultationRequest({
      parentName: consultParentName,
      contactInfo: consultContact,
      dependentId: selectedDependent.id,
      dependentName: selectedDependent.name,
      topic: consultTopic,
      preferredChannel: consultChannel,
      preferredTime: consultTime,
      notes: consultNotes,
    });
    if (res.ok === false) {
      setConsultError(res.error);
      setConsultConfirmation(null);
      return;
    }

    onSubmitConsultation(res.value);
    setConsultError(null);
    setConsultConfirmation(res.value);
    setConsultContact('');
    setConsultNotes('');
  };

  return (
    <div className="max-w-[1360px] mx-auto px-4 md:px-10 py-10 space-y-8">
      <RolePortalSwitcher currentView="parents" onNavigate={onNavigate} />

      {/* Page Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#dce4ee] dark:border-[#1e3550] pb-7">
        <div className="space-y-2">
          <div className="text-xs font-bold text-[#006a61] dark:text-[#5eead4]">
            {t.sections.parents.kicker}
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-[#001428] dark:text-white leading-tight">
            {t.sections.parents.title}
          </h1>
          <p className="text-base text-[#43474d] dark:text-[#a8bdd6] max-w-[65ch]">
            {t.sections.parents.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('counselors')}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#d97706] hover:bg-[#b45309] text-white text-sm font-bold transition-colors whitespace-nowrap"
          >
            <Users className="w-4 h-4" />
            <span>{t.sections.parents.bookFamilyBtn}</span>
          </button>
        </div>
      </div>

      {/* Instant Consultation Confirmation Banner */}
      {consultConfirmation && (
        <div
          role="status"
          className="bg-[#059669]/10 dark:bg-[#059669]/20 border border-[#059669]/30 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
        >
          <div className="flex items-start gap-2.5 text-sm font-bold text-[#006a61] dark:text-[#5eead4]">
            <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <div>
                {language === 'en'
                  ? `Consultation confirmed for ${consultConfirmation.parentName} (${consultConfirmation.preferredChannel})`
                  : `تم استلام وتأكيد طلب الاستشارة لـ ${consultConfirmation.parentName} (${consultConfirmation.preferredChannel})`}
              </div>
              <div className="text-xs font-medium text-[#43474d] dark:text-[#cbd5e1]">
                {consultConfirmation.dependentName} · {consultConfirmation.topic} ·{' '}
                {consultConfirmation.preferredTime}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setConsultConfirmation(null)}
            aria-label="إغلاق إشعار التأكيد"
            className="text-[#43474d] dark:text-[#a8bdd6] hover:text-[#001428] dark:hover:text-white shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Feedback Banner */}
      {feedbackMessage && (
        <div
          role="status"
          className="bg-[#059669]/10 dark:bg-[#059669]/20 border border-[#059669]/30 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
        >
          <div className="flex items-center gap-2.5 text-sm font-bold text-[#006a61] dark:text-[#5eead4]">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <span>{feedbackMessage}</span>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="px-4 py-1.5 rounded-lg bg-[#006a61] text-white text-xs font-bold hover:bg-[#005049]"
            >
              عرض في لوحة المستفيد
            </button>
            <button
              type="button"
              onClick={() => setFeedbackMessage(null)}
              aria-label="إغلاق التنبيه"
              className="text-[#43474d] dark:text-[#a8bdd6] hover:text-[#001428] dark:hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Allowed Progress Overview (Dependent Switcher + Readiness Snapshot) */}
      <section className="hero-navy-surface text-white rounded-2xl p-6 md:p-8 grid grid-cols-1 lg:grid-cols-12 gap-7 items-center">
        <div className="lg:col-span-8 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#89f5e7]">
              <ShieldCheck className="w-4 h-4" />
              <span>
                {language === 'en'
                  ? 'Allowed Progress Overview (Guardian Consent View):'
                  : 'ملخص التقدم المسموح بالاطلاع عليه:'}
              </span>
            </span>
            <div className="inline-flex flex-wrap gap-2">
              {PARENT_DEPENDENTS_DATA.map((dep) => {
                const active = dep.id === selectedDependent.id;
                return (
                  <button
                    key={dep.id}
                    type="button"
                    onClick={() => setSelectedDependentId(dep.id)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                      active
                        ? 'bg-white text-[#001428]'
                        : 'bg-white/10 text-[#eef1f4] hover:bg-white/20'
                    }`}
                  >
                    {dep.name.split(' ')[0]} ({dep.gradeOrStage.split('·')[0].trim()})
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1">
            <h2 className="text-2xl font-bold text-white">{selectedDependent.name}</h2>
            <p className="text-sm text-[#c7daf0]">
              {selectedDependent.gradeOrStage} · الاهتمام الأساسي: {selectedDependent.trackInterest}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-[#d3e3f5]">
            <span className="font-bold text-[#ffb77d] tabular-nums">
              رمز هولاند المباشر:{' '}
              {selectedDependent.id === 'dep-1' ? hollandCode : selectedDependent.riasecCode}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-bold text-white tabular-nums">
              جاهزية المسار: {selectedDependent.readinessScore}%
            </span>
            <span aria-hidden="true">·</span>
            <span className="text-[#89f5e7] font-semibold">
              الخطوة القادمة: {selectedDependent.nextMilestone}
            </span>
          </div>
        </div>

        <div className="lg:col-span-4 bg-[#0b1f34]/90 border border-white/15 rounded-2xl p-6 flex items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-medium text-[#b0c9e8]">جاهزية الأسرة لدعم القرار</div>
            <div className="text-3xl font-bold text-white tabular-nums">{supportScore}%</div>
            <div className="text-xs font-medium text-[#89f5e7] tabular-nums">
              مكتمل {completedChecks.length} من {PARENT_CHECKLIST_ITEMS.length} خطوات
            </div>
          </div>
          <AffinityRing percentage={supportScore} size={74} label="الدعم الأسري" dark />
        </div>
      </section>

      {/* Practical Guidance Cards Strip (Always visible for immediate clarity) */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-xl font-bold text-[#001428] dark:text-white">
              {language === 'en'
                ? 'Practical Family Guidance Cards'
                : 'بطاقات الإرشاد العملي لدعم القرار التعليمي والمهني'}
            </h2>
            <p className="text-xs text-[#43474d] dark:text-[#a8bdd6] mt-0.5">
              توصيات عملية مبسطة تساعد ولي الأمر على فتح حوار متوازن ومبني على بيانات السوق.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('dialogue')}
            className="text-xs font-bold text-[#0d9488] dark:text-[#5eead4] hover:underline self-start sm:self-auto"
          >
            فتح قائمة استعداد الأسرة الكاملة
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {PARENT_GUIDE_TOPICS.map((topic) => (
            <article
              key={topic.id}
              className="card-elevated rounded-2xl p-6 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-2.5">
                <div className="text-xs font-bold text-[#006a61] dark:text-[#5eead4]">
                  {topic.stageTag}
                </div>
                <h3 className="text-base font-bold text-[#001428] dark:text-white leading-snug">
                  {topic.title}
                </h3>
                <p className="text-xs text-[#43474d] dark:text-[#a8bdd6] leading-relaxed">
                  {topic.summary}
                </p>
              </div>
              <ul className="space-y-1.5 pt-3 border-t border-[#ebeef1] dark:border-[#1e3550] text-xs text-[#181c1e] dark:text-[#e2e8f0]">
                {topic.actionTips.map((tip) => (
                  <li key={tip} className="flex items-start gap-2">
                    <Check className="w-3.5 h-3.5 text-[#0d9488] dark:text-[#2dd4bf] shrink-0 mt-0.5" />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      {/* Portal Sub-Tabs */}
      <div
        role="tablist"
        aria-label="أقسام بوابة أولياء الأمور"
        className="flex flex-wrap gap-2 bg-white dark:bg-[#10243b] border border-[#dce4ee] dark:border-[#1e3550] rounded-2xl p-2"
      >
        {[
          {
            id: 'tracking' as const,
            label: 'متابعة التقدم وطلب استشارة مختص',
            icon: <Compass className="w-4 h-4" />,
          },
          {
            id: 'dialogue' as const,
            label: 'أدلة الحوار الأسري وقائمة الاستعداد',
            icon: <HeartHandshake className="w-4 h-4" />,
          },
          {
            id: 'financial' as const,
            label: 'التخطيط المالي والمنح والمسار التقني',
            icon: <GraduationCap className="w-4 h-4" />,
          },
        ].map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 min-w-[200px] py-3 px-4 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-colors ${
                active
                  ? 'bg-[#0f2942] dark:bg-[#0d9488] text-white'
                  : 'text-[#43474d] dark:text-[#a8bdd6] hover:bg-[#f4f7fa] dark:hover:bg-[#17304d] hover:text-[#001428] dark:hover:text-white'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab 1: Tracking, Major Alignment + Specialist Consultation Form */}
      {activeTab === 'tracking' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Right 7 cols: Recommended Majors & Top Career Matches + IDP Note */}
          <div className="lg:col-span-7 space-y-6">
            <section className="card-elevated rounded-2xl p-6 md:p-8 space-y-5">
              <div className="flex items-center justify-between border-b border-[#ebeef1] dark:border-[#1e3550] pb-4">
                <div>
                  <h2 className="text-xl font-bold text-[#001428] dark:text-white">
                    التخصصات والمسارات المقترحة لـ {selectedDependent.name.split(' ')[0]}
                  </h2>
                  <p className="text-xs text-[#43474d] dark:text-[#a8bdd6] mt-1">
                    مستندة إلى نتائج الميول المهنية ومؤشرات نمو سوق العمل لعام 2030.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('assessments')}
                  className="text-xs font-bold text-[#0d9488] dark:text-[#2dd4bf] hover:underline shrink-0"
                >
                  تحديث المقياس
                </button>
              </div>

              <div className="space-y-3">
                {selectedDependent.recommendedMajors.map((major, idx) => (
                  <div
                    key={major}
                    className="p-4 rounded-xl bg-[#f4f7fa] dark:bg-[#0b1b2e] border border-[#dce4ee] dark:border-[#1e3550] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-7 h-7 rounded-lg bg-[#0f2942] dark:bg-[#0d9488] text-white text-xs font-bold flex items-center justify-center tabular-nums shrink-0">
                        {idx + 1}
                      </span>
                      <span className="text-sm font-bold text-[#001428] dark:text-white">
                        {major}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleQuickRecommendMajor(major)}
                      className="px-3.5 py-2 rounded-lg border border-[#0d9488] text-[#006a61] dark:text-[#5eead4] hover:bg-[#0d9488] hover:text-white text-xs font-bold transition-colors whitespace-nowrap shrink-0"
                    >
                      إدراج في خطة المتابعة
                    </button>
                  </div>
                ))}
              </div>
            </section>

            <section className="card-elevated rounded-2xl p-6 md:p-8 space-y-5">
              <div className="flex items-center justify-between border-b border-[#ebeef1] dark:border-[#1e3550] pb-4">
                <h2 className="text-lg font-bold text-[#001428] dark:text-white">
                  أعلى المهن المستقبلية توافقاً في دليل المهن
                </h2>
                <button
                  type="button"
                  onClick={() => onNavigate('careers')}
                  className="text-xs font-bold text-[#0d9488] dark:text-[#2dd4bf] hover:underline"
                >
                  عرض الدليل الكامل
                </button>
              </div>

              <div className="divide-y divide-[#ebeef1] dark:divide-[#1e3550]">
                {topMatchedCareers.map(({ career, match }) => (
                  <div key={career.id} className="py-3.5 flex items-center justify-between gap-4">
                    <div>
                      <div className="text-sm font-bold text-[#001428] dark:text-white">
                        {career.title}
                      </div>
                      <div className="text-xs text-[#43474d] dark:text-[#a8bdd6] mt-0.5 tabular-nums">
                        {career.sector} · الراتب: {career.salaryMin.toLocaleString('en-US')} -{' '}
                        {career.salaryMax.toLocaleString('en-US')} ر.س
                      </div>
                    </div>
                    <span className="text-xs font-bold text-[#006a61] dark:text-[#5eead4] tabular-nums shrink-0">
                      توافق {match}%
                    </span>
                  </div>
                ))}
              </div>
            </section>

            {/* Send Encouragement / Note to Student IDP */}
            <section className="card-elevated rounded-2xl p-6 md:p-7 space-y-4">
              <h2 className="text-lg font-bold text-[#001428] dark:text-white">
                إرسال توصية تشجيعية لخطة المستفيد (IDP)
              </h2>
              <p className="text-xs text-[#43474d] dark:text-[#a8bdd6] leading-relaxed">
                أضف خطوة تشجيعية لمناقشة أحد التخصصات؛ ستظهر مباشرة في قائمة خطة التطوير الفردية داخل بوابة المستفيد.
              </p>

              <form onSubmit={handleSendRecommendation} className="space-y-3">
                <label htmlFor="parent-note-input" className="sr-only">
                  نص التوصية الموجهة للابن
                </label>
                <textarea
                  id="parent-note-input"
                  rows={2}
                  required
                  value={parentNote}
                  onChange={(e) => setParentNote(e.target.value)}
                  placeholder="مثال: حضور لقاء تعريفي عن هندسة الطاقة المتجددة نهاية الأسبوع..."
                  className="w-full p-3.5 rounded-xl border border-[#dce4ee] dark:border-[#1e3550] bg-[#f4f7fa] dark:bg-[#0b1b2e] text-sm text-[#181c1e] dark:text-[#f1f5f9] placeholder:text-[#64748b] dark:placeholder:text-[#7a92ae] focus:outline-none focus:border-[#0d9488]"
                />
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#0f2942] dark:bg-[#0d9488] hover:bg-[#1b3b5d] dark:hover:bg-[#006a61] text-white text-xs font-bold inline-flex items-center gap-2 transition-colors"
                >
                  <Send className="w-4 h-4" />
                  <span>إرسال التوصية لخطة المستفيد</span>
                </button>
              </form>
            </section>
          </div>

          {/* Left 5 cols: Working Specialist Consultation / Contact Request Form + Submitted Requests */}
          <div className="lg:col-span-5 space-y-6">
            <section className="card-elevated rounded-2xl p-6 md:p-7 space-y-4">
              <div className="flex items-center gap-2 border-b border-[#ebeef1] dark:border-[#1e3550] pb-4">
                <PhoneCall className="w-5 h-5 text-[#d97706] dark:text-[#ffb77d]" />
                <div>
                  <h2 className="text-lg font-bold text-[#001428] dark:text-white">
                    {language === 'en'
                      ? 'Specialist Consultation Request'
                      : 'طلب استشارة أو تواصل مع مرشد مختص'}
                  </h2>
                  <p className="text-xs text-[#43474d] dark:text-[#a8bdd6]">
                    احصل على تأكيد فوري لتنسيق لقاء مع مستشار أكاديمي ومهني للأسرة.
                  </p>
                </div>
              </div>

              {consultError && (
                <div
                  role="alert"
                  className="bg-[#ba1a1a]/10 border border-[#ba1a1a]/30 rounded-xl p-3 text-xs font-bold text-[#ba1a1a] dark:text-[#ffb4ab]"
                >
                  {consultError}
                </div>
              )}

              <form onSubmit={handleSubmitConsultationForm} className="space-y-3.5">
                <div className="space-y-1.5">
                  <label
                    htmlFor="consult-parent-name"
                    className="block text-xs font-bold text-[#0f2942] dark:text-[#cbd5e1]"
                  >
                    اسم ولي الأمر
                  </label>
                  <input
                    id="consult-parent-name"
                    type="text"
                    value={consultParentName}
                    onChange={(e) => setConsultParentName(e.target.value)}
                    placeholder="الاسم الثلاثي"
                    className="w-full h-11 px-3 rounded-lg border border-[#dce4ee] dark:border-[#1e3550] bg-[#f7fafd] dark:bg-[#0b1b2e] text-sm text-[#181c1e] dark:text-[#f1f5f9]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="consult-contact"
                    className="block text-xs font-bold text-[#0f2942] dark:text-[#cbd5e1]"
                  >
                    رقم الجوال أو البريد الإلكتروني للتواصل
                  </label>
                  <input
                    id="consult-contact"
                    type="text"
                    value={consultContact}
                    onChange={(e) => setConsultContact(e.target.value)}
                    placeholder="مثال: 0501234567 أو parent@example.sa"
                    className="w-full h-11 px-3 rounded-lg border border-[#dce4ee] dark:border-[#1e3550] bg-[#f7fafd] dark:bg-[#0b1b2e] text-sm text-[#181c1e] dark:text-[#f1f5f9] placeholder:text-[#64748b] dark:placeholder:text-[#7a92ae]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="consult-topic"
                    className="block text-xs font-bold text-[#0f2942] dark:text-[#cbd5e1]"
                  >
                    محور الاستشارة المطلوبة
                  </label>
                  <select
                    id="consult-topic"
                    value={consultTopic}
                    onChange={(e) => setConsultTopic(e.target.value)}
                    className="w-full h-11 px-3 rounded-lg border border-[#dce4ee] dark:border-[#1e3550] bg-[#f7fafd] dark:bg-[#0b1b2e] text-xs font-semibold text-[#181c1e] dark:text-[#f1f5f9]"
                  >
                    {CONSULTATION_TOPICS.map((tItem) => (
                      <option key={tItem} value={tItem}>
                        {tItem}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="consult-channel"
                      className="block text-xs font-bold text-[#0f2942] dark:text-[#cbd5e1]"
                    >
                      وسيلة التواصل
                    </label>
                    <select
                      id="consult-channel"
                      value={consultChannel}
                      onChange={(e) =>
                        setConsultChannel(
                          e.target.value as ParentConsultationRequest['preferredChannel'],
                        )
                      }
                      className="w-full h-11 px-2.5 rounded-lg border border-[#dce4ee] dark:border-[#1e3550] bg-[#f7fafd] dark:bg-[#0b1b2e] text-xs font-semibold text-[#181c1e] dark:text-[#f1f5f9]"
                    >
                      <option value="جلسة مرئية عن بُعد">جلسة مرئية عن بُعد</option>
                      <option value="اتصال هاتفي">اتصال هاتفي</option>
                      <option value="مراسلة إلكترونية">مراسلة إلكترونية</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="consult-time"
                      className="block text-xs font-bold text-[#0f2942] dark:text-[#cbd5e1]"
                    >
                      الوقت المفضل
                    </label>
                    <input
                      id="consult-time"
                      type="text"
                      value={consultTime}
                      onChange={(e) => setConsultTime(e.target.value)}
                      className="w-full h-11 px-3 rounded-lg border border-[#dce4ee] dark:border-[#1e3550] bg-[#f7fafd] dark:bg-[#0b1b2e] text-xs text-[#181c1e] dark:text-[#f1f5f9]"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="consult-notes"
                    className="block text-xs font-bold text-[#0f2942] dark:text-[#cbd5e1]"
                  >
                    استفسارات الأسرة أو تفاصيل إضافية
                  </label>
                  <textarea
                    id="consult-notes"
                    rows={3}
                    value={consultNotes}
                    onChange={(e) => setConsultNotes(e.target.value)}
                    placeholder="اذكر التخصصات التي يفكر بها الابن أو أي تساؤلات حول سوق العمل والمنح..."
                    className="w-full p-3 rounded-lg border border-[#dce4ee] dark:border-[#1e3550] bg-[#f7fafd] dark:bg-[#0b1b2e] text-sm text-[#181c1e] dark:text-[#f1f5f9] placeholder:text-[#64748b] dark:placeholder:text-[#7a92ae]"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-[#d97706] hover:bg-[#b45309] text-white text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <Send className="w-4 h-4" />
                  <span>إرسال طلب الاستشارة مع مختص</span>
                </button>
              </form>
            </section>

            {/* Submitted Consultation Requests */}
            <section className="card-elevated rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-[#ebeef1] dark:border-[#1e3550] pb-3">
                <h2 className="text-base font-bold text-[#001428] dark:text-white">
                  طلبات التواصل المسجلة ({consultations.length})
                </h2>
              </div>

              <div className="divide-y divide-[#ebeef1] dark:divide-[#1e3550]">
                {consultations.map((req) => (
                  <div key={req.id} className="py-3 first:pt-0 last:pb-0 space-y-1">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-bold text-[#006a61] dark:text-[#5eead4]">
                        {req.status}
                      </span>
                      <span className="text-[#43474d] dark:text-[#a8bdd6] tabular-nums">
                        {req.submittedAt}
                      </span>
                    </div>
                    <div className="text-sm font-bold text-[#001428] dark:text-white">
                      {req.topic}
                    </div>
                    <div className="text-xs text-[#43474d] dark:text-[#a8bdd6]">
                      {req.dependentName} · {req.preferredChannel} · {req.preferredTime}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Quick Links to Resources */}
            <section className="card-elevated rounded-2xl p-6 space-y-3">
              <h2 className="text-base font-bold text-[#001428] dark:text-white">
                روابط سريعة تهم الأسرة
              </h2>
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => onOpenResourceTab('scholarships')}
                  className="w-full p-3 rounded-xl bg-[#f4f7fa] dark:bg-[#0b1b2e] border border-[#dce4ee] dark:border-[#1e3550] hover:border-[#0d9488] flex items-center justify-between text-xs sm:text-sm font-bold text-[#0f2942] dark:text-[#e2e8f0] transition-colors"
                >
                  <span>استعراض المنح الدراسية والابتعاث</span>
                  <ArrowLeft className="w-4 h-4 text-[#0d9488] dark:text-[#2dd4bf] ltr:rotate-180" />
                </button>
                <button
                  type="button"
                  onClick={() => onOpenResourceTab('tvet')}
                  className="w-full p-3 rounded-xl bg-[#f4f7fa] dark:bg-[#0b1b2e] border border-[#dce4ee] dark:border-[#1e3550] hover:border-[#0d9488] flex items-center justify-between text-xs sm:text-sm font-bold text-[#0f2942] dark:text-[#e2e8f0] transition-colors"
                >
                  <span>مسارات التدريب التقني والمهني (TVET)</span>
                  <ArrowLeft className="w-4 h-4 text-[#0d9488] dark:text-[#2dd4bf] ltr:rotate-180" />
                </button>
              </div>
            </section>
          </div>
        </div>
      )}

      {/* Tab 2: Family Dialogue Guides & Checklist */}
      {activeTab === 'dialogue' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-4">
            {PARENT_GUIDE_TOPICS.map((topic) => {
              const isOpen = expandedGuideId === topic.id;
              return (
                <div key={topic.id} className="card-elevated rounded-2xl p-6 space-y-3">
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1.5">
                      <div className="text-xs font-bold text-[#006a61] dark:text-[#5eead4]">
                        {topic.stageTag}
                      </div>
                      <h3 className="text-lg font-bold text-[#001428] dark:text-white leading-snug">
                        {topic.title}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => setExpandedGuideId(isOpen ? '' : topic.id)}
                      aria-expanded={isOpen}
                      className="px-3.5 py-1.5 rounded-lg border border-[#dce4ee] dark:border-[#1e3550] text-xs font-bold text-[#0f2942] dark:text-[#e2e8f0] hover:bg-[#f4f7fa] dark:hover:bg-[#17304d] shrink-0"
                    >
                      {isOpen ? 'إخفاء' : 'قراءة الدليل'}
                    </button>
                  </div>

                  <p className="text-sm text-[#43474d] dark:text-[#a8bdd6] leading-relaxed">
                    {topic.summary}
                  </p>

                  {isOpen && (
                    <div className="pt-3 border-t border-[#ebeef1] dark:border-[#1e3550] space-y-2">
                      <div className="text-xs font-bold text-[#0f2942] dark:text-[#cbd5e1]">
                        خطوات عملية للحوار الأسري:
                      </div>
                      <ul className="space-y-2 text-sm text-[#181c1e] dark:text-[#e2e8f0]">
                        {topic.actionTips.map((tip) => (
                          <li key={tip} className="flex items-start gap-2">
                            <Check className="w-4 h-4 text-[#0d9488] dark:text-[#2dd4bf] shrink-0 mt-1" />
                            <span>{tip}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <section className="lg:col-span-5 card-elevated rounded-2xl p-6 md:p-7 space-y-5">
            <div className="flex items-center justify-between border-b border-[#ebeef1] dark:border-[#1e3550] pb-3">
              <div>
                <h2 className="text-lg font-bold text-[#001428] dark:text-white">
                  قائمة استعداد الأسرة
                </h2>
                <p className="text-xs text-[#43474d] dark:text-[#a8bdd6] mt-0.5">
                  حدّد الخطوات المنجزة لقياس جاهزية الدعم الأسري.
                </p>
              </div>
              <span className="text-sm font-bold text-[#0d9488] dark:text-[#2dd4bf] tabular-nums">
                {supportScore}%
              </span>
            </div>

            <div className="space-y-3">
              {PARENT_CHECKLIST_ITEMS.map((item) => {
                const checked = completedChecks.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="checkbox"
                    aria-checked={checked}
                    onClick={() => toggleCheck(item.id)}
                    className={`w-full rtl:text-right ltr:text-left p-4 rounded-xl border flex items-start gap-3 transition-colors ${
                      checked
                        ? 'bg-[#0d9488]/8 dark:bg-[#0d9488]/20 border-[#0d9488]/40'
                        : 'bg-[#f4f7fa] dark:bg-[#0b1b2e] border-[#dce4ee] dark:border-[#1e3550] hover:border-[#0d9488]'
                    }`}
                  >
                    <span
                      className={`mt-0.5 w-5 h-5 rounded border-2 flex items-center justify-center shrink-0 ${
                        checked
                          ? 'bg-[#0d9488] border-[#0d9488] text-white'
                          : 'border-[#c3c6ce] dark:border-[#355170] bg-white dark:bg-[#10243b]'
                      }`}
                    >
                      {checked && <Check className="w-3.5 h-3.5" />}
                    </span>
                    <span
                      className={`text-sm font-semibold leading-snug ${
                        checked
                          ? 'text-[#006a61] dark:text-[#5eead4]'
                          : 'text-[#001428] dark:text-white'
                      }`}
                    >
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* Tab 3: Financial Planning, Scholarships & TVET Comparison */}
      {activeTab === 'financial' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              title: 'مسار الابتعاث والمنح الجامعية',
              badge: 'تغطية 100% + مخصص شهري',
              desc: 'مناسب للمتفوقين الراغبين في التخصصات الهندسية، الذكاء الاصطناعي، والعلوم المتقدمة في جامعات عالمية.',
              resourceTab: 'scholarships' as KnowledgeResourceTab,
              cta: 'تصفح المنح الدراسية',
            },
            {
              title: 'مسار التدريب التقني والمهني (TVET)',
              badge: 'توظيف سريع · 70% تطبيق عملي',
              desc: 'بديل عملي عالي الطلب في الكليات التقنية والأكاديميات المتخصصة باللوجستيات والطاقة والشبكات مع مكافأة شهرية.',
              resourceTab: 'tvet' as KnowledgeResourceTab,
              cta: 'استعرض مسارات TVET',
            },
            {
              title: 'مسار التعلم الذاتي والمعسكرات المساندة',
              badge: 'مجاني بالكامل · مرن',
              desc: 'بناء المهارات الرقمية مبكراً عبر منصات دروب وطويق وإثرائي قبل التخرج الجامعي لرفع الجاهزية التنافسية.',
              resourceTab: 'self_learning' as KnowledgeResourceTab,
              cta: 'فتح منصات التعلم الذاتي',
            },
          ].map((path) => (
            <article
              key={path.title}
              className="card-elevated card-interactive rounded-2xl p-7 flex flex-col justify-between space-y-5"
            >
              <div className="space-y-3">
                <div className="text-xs font-bold text-[#b45309] dark:text-[#ffb77d]">
                  {path.badge}
                </div>
                <h3 className="text-lg font-bold text-[#001428] dark:text-white leading-snug">
                  {path.title}
                </h3>
                <p className="text-sm text-[#43474d] dark:text-[#a8bdd6] leading-relaxed">
                  {path.desc}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onOpenResourceTab(path.resourceTab)}
                className="w-full py-2.5 px-4 rounded-xl bg-[#0f2942] dark:bg-[#0d9488] hover:bg-[#1b3b5d] dark:hover:bg-[#006a61] text-white text-sm font-bold flex items-center justify-center gap-2 transition-colors"
              >
                <BookOpen className="w-4 h-4" />
                <span>{path.cta}</span>
              </button>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
