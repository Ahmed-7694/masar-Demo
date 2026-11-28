import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  Check,
  CheckCircle2,
  ClipboardCheck,
  GraduationCap,
  MessageSquareText,
  Mic,
  Plus,
  Trash2,
  Video,
  X,
} from 'lucide-react';
import { AUDIENCE_CONTENT, CAREERS_DATA, TRAINING_PROGRAMS } from '../../data/mockData';
import {
  AppView,
  AudienceSegment,
  BookedSession,
  CounselorRecommendation,
  DevelopmentStep,
  PartnerOpportunity,
  RiasecKey,
  RiasecScores,
} from '../../types/platform';
import {
  calculateCareerMatch,
  calculateReadinessPercent,
  getHollandCode,
  RIASEC_LABELS,
} from '../../utils/riasec';
import { AffinityRing } from '../AffinityRing';
import { RolePortalSwitcher } from '../RolePortalSwitcher';
import { usePreferences } from '../../context/PreferencesContext';
import { SavedAssessmentRecord } from '../../utils/assessments';
import {
  getLocalizedAudiencePersona,
  getLocalizedCareer,
  getLocalizedIdpStep,
  getLocalizedOpportunity,
  getLocalizedProgram,
  getLocalizedRecommendation,
  getLocalizedSession,
  translateTerm,
} from '../../data/enCatalog';

interface DashboardViewProps {
  audience: AudienceSegment;
  onAudienceChange: (seg: AudienceSegment) => void;
  hollandCode: string;
  riasecScores: RiasecScores;
  assessmentCompleted: boolean;
  savedAssessment?: SavedAssessmentRecord | null;
  sharedAssessments?: SavedAssessmentRecord[];
  counselorRecommendations: CounselorRecommendation[];
  onAcknowledgeRecommendation: (recId: string) => void;
  onAddRecommendationToIdp: (rec: CounselorRecommendation) => void;
  idpSteps: DevelopmentStep[];
  onToggleIdpStep: (stepId: string) => void;
  onAddIdpStep: (title: string, category: DevelopmentStep['category']) => void;
  onDeleteIdpStep: (stepId: string) => void;
  enrolledProgramIds: string[];
  partnerOpportunities: PartnerOpportunity[];
  sessions: BookedSession[];
  onCancelSession: (sessionId: string) => void;
  savedCareerIds: string[];
  onNavigate: (view: AppView) => void;
}

const BENEFICIARY_PERSONA_OPTIONS: {
  id: AudienceSegment;
  ar: string;
  en: string;
}[] = [
  { id: 'high_school', ar: 'طالب ثانوي', en: 'High School Student' },
  { id: 'university', ar: 'طالب جامعي', en: 'University Student' },
  { id: 'professional', ar: 'باحث عن عمل / مطور مسار', en: 'Job Seeker / Switcher' },
  { id: 'military', ar: 'منتقل من المسار العسكري', en: 'Military Transition' },
];

export const DashboardView: React.FC<DashboardViewProps> = ({
  audience,
  onAudienceChange,
  hollandCode,
  riasecScores,
  assessmentCompleted,
  savedAssessment = null,
  sharedAssessments = [],
  counselorRecommendations,
  onAcknowledgeRecommendation,
  onAddRecommendationToIdp,
  idpSteps,
  onToggleIdpStep,
  onAddIdpStep,
  onDeleteIdpStep,
  enrolledProgramIds,
  partnerOpportunities,
  sessions,
  onCancelSession,
  savedCareerIds,
  onNavigate,
}) => {
  const { t, language } = usePreferences();
  const isEn = language === 'en';
  const persona = getLocalizedAudiencePersona(audience, AUDIENCE_CONTENT[audience], language);
  const [newStepTitle, setNewStepTitle] = useState('');
  const [newStepCategory, setNewStepCategory] = useState<DevelopmentStep['category']>('تأهيل');
  const [activeSessionRoom, setActiveSessionRoom] = useState<BookedSession | null>(null);
  const [micMuted, setMicMuted] = useState(false);
  const [sessionNotesOverride, setSessionNotesOverride] = useState<string | null>(null);
  const sessionNotes =
    sessionNotesOverride ??
    (isEn
      ? 'Review assessment outcomes and select the best-fit professional credential for the upcoming quarter.'
      : 'مراجعة مخرجات اختبار الميول المهنية وتحديد الشهادة الاحترافية الأنسب للربع القادم.');

  const readinessPercent = useMemo(
    () => calculateReadinessPercent(idpSteps, enrolledProgramIds.length, assessmentCompleted),
    [idpSteps, enrolledProgramIds.length, assessmentCompleted],
  );

  const { topThree } = useMemo(() => getHollandCode(riasecScores), [riasecScores]);

  const enrolledPrograms = useMemo(
    () => TRAINING_PROGRAMS.filter((p) => enrolledProgramIds.includes(p.id)),
    [enrolledProgramIds],
  );

  const savedCareers = useMemo(
    () => CAREERS_DATA.filter((c) => savedCareerIds.includes(c.id)),
    [savedCareerIds],
  );

  const recommendedTracks = useMemo(() => {
    return [...CAREERS_DATA]
      .filter((c) => !savedCareerIds.includes(c.id))
      .map((c) => ({ career: c, match: calculateCareerMatch(c, riasecScores) }))
      .sort((a, b) => b.match - a.match)
      .slice(0, 3);
  }, [savedCareerIds, riasecScores]);

  const activeSessions = useMemo(
    () => sessions.filter((s) => s.status !== 'ملغاة'),
    [sessions],
  );

  const handleCreateStep = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStepTitle.trim()) return;
    onAddIdpStep(newStepTitle.trim(), newStepCategory);
    setNewStepTitle('');
  };

  return (
    <div className="max-w-[1360px] mx-auto px-4 md:px-10 py-10 space-y-8">
      <RolePortalSwitcher currentView="dashboard" onNavigate={onNavigate} />

      {/* Beneficiary Profile Header */}
      <section className="hero-navy-surface text-white rounded-2xl p-7 md:p-9 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-8 space-y-4">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#89f5e7]">
            <span>{t.sections.dashboard.kickerPrefix}</span>
            <span aria-hidden="true">·</span>
            <span>{t.audienceLabels[audience]}</span>
            <span aria-hidden="true">·</span>
            <span>{persona.userRoleLabel}</span>
          </div>

          <h1 className="text-2xl md:text-3xl font-bold text-white leading-snug">
            {t.sections.dashboard.welcomePrefix} {persona.userPersonaName}
          </h1>

          {/* Role / Beneficiary Segment Switcher */}
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            <span className="text-xs text-[#b0c9e8] me-1">
              {language === 'en' ? 'Beneficiary Profile:' : 'نمط المستفيد:'}
            </span>
            {BENEFICIARY_PERSONA_OPTIONS.map((opt) => {
              const active = audience === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onAudienceChange(opt.id)}
                  aria-pressed={active}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#0d9488] text-white'
                      : 'bg-white/10 text-[#d3e3f5] hover:bg-white/20'
                  }`}
                >
                  {language === 'en' ? opt.en : opt.ar}
                </button>
              );
            })}
          </div>

          <p className="text-sm text-[#c7daf0]">
            {language === 'en' ? 'Target Pathway:' : 'المسار المستهدف:'}{' '}
            <strong className="text-white">{persona.defaultCareerTarget}</strong> ·{' '}
            {language === 'en' ? 'Holland Code:' : 'رمز هولاند المهني:'}{' '}
            <strong dir="ltr" className="text-[#ffb77d] tabular-nums">
              {hollandCode}
            </strong>
          </p>

          <div className="flex flex-wrap gap-3 pt-1">
            <button
              type="button"
              onClick={() => onNavigate('assessments')}
              className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white text-xs font-bold transition-colors whitespace-nowrap shrink-0"
            >
              {language === 'en' ? 'Update Scale Assessment' : 'تحديث المقياس والاختبار'}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('counselors')}
              className="px-4 py-2.5 rounded-xl bg-[#d97706] hover:bg-[#b45309] text-white text-xs font-bold transition-colors whitespace-nowrap shrink-0"
            >
              {language === 'en' ? 'Open Counselor Workspace' : 'الانتقال لبوابة المرشد المهني'}
            </button>
          </div>
        </div>

        <div className="lg:col-span-4 bg-[#0b1f34]/90 border border-white/15 rounded-2xl p-6 flex items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-medium text-[#b0c9e8]">{t.sections.dashboard.readinessLabel}</div>
            <div className="text-3xl font-bold text-white tabular-nums">{readinessPercent}%</div>
            <div className="text-xs font-medium text-[#89f5e7] tabular-nums">
              {language === 'en'
                ? `${idpSteps.filter((s) => s.completed).length} of ${idpSteps.length} IDP steps completed`
                : `مكتمل ${idpSteps.filter((s) => s.completed).length} من ${idpSteps.length} خطوات`}
            </div>
          </div>
          <AffinityRing
            percentage={readinessPercent}
            size={74}
            label={language === 'en' ? 'Readiness' : 'الجاهزية'}
            dark
          />
        </div>
      </section>

      {/* Latest Step 3 Assessment Result Summary */}
      <section className="card-elevated rounded-2xl p-6 md:p-7 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#ebeef1] dark:border-[#1e3550] pb-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#0d9488]/10 dark:bg-[#0d9488]/20 text-[#0d9488] dark:text-[#5eead4] flex items-center justify-center shrink-0">
              <ClipboardCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-semibold text-[#006a61] dark:text-[#5eead4]">
                {savedAssessment
                  ? isEn
                    ? `Saved from Assessments · ${translateTerm(savedAssessment.savedAtLabel, language)}`
                    : `نتيجة محفوظة من المحاكي · ${savedAssessment.savedAtLabel}`
                  : isEn
                    ? 'Active RIASEC Baseline Profile (Sample + Live Answers)'
                    : 'نتيجة التقييم المهني النشطة (بيانات المحاكي الحالية)'}
              </div>
              <h2 className="text-lg font-bold text-[#001428] dark:text-white mt-0.5">
                {savedAssessment
                  ? savedAssessment.scaleTitle
                  : isEn
                    ? 'Validated Holland Career Interests Scale (RIASEC)'
                    : 'مقياس الميول المهنية المعتمد (هولاند RIASEC)'}
              </h2>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs">
            <span className="font-bold text-[#0f2942] dark:text-[#e2e8f0] tabular-nums">
              {isEn ? 'Result Code:' : 'الرمز / النتيجة:'}{' '}
              <strong dir="ltr" className="text-[#0d9488] dark:text-[#5eead4]">
                {savedAssessment ? savedAssessment.scoreCode : hollandCode}
              </strong>
            </span>
            <span aria-hidden="true" className="text-[#94a3b8]">
              ·
            </span>
            <span className="font-bold text-[#b45309] dark:text-[#ffb77d] tabular-nums">
              {isEn ? 'Alignment:' : 'نسبة المواءمة:'}{' '}
              {savedAssessment ? savedAssessment.alignmentScore : readinessPercent}%
            </span>
            {sharedAssessments.length > 0 && (
              <>
                <span aria-hidden="true" className="text-[#94a3b8]">
                  ·
                </span>
                <span className="font-semibold text-[#006a61] dark:text-[#5eead4]">
                  {isEn ? 'Shared with Counselor' : 'مُرسل للمرشد المهني'}
                </span>
              </>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 space-y-2">
            <div className="text-sm font-bold text-[#001428] dark:text-white">
              {savedAssessment
                ? savedAssessment.profileLabel
                : isEn
                  ? `Holland Profile ${hollandCode} · Analytical & Execution Alignment`
                  : `الملف الشخصي (${hollandCode}) · جاهز للمسارات التقنية والتشغيلية`}
            </div>
            <p className="text-sm text-[#43474d] dark:text-[#a8bdd6] leading-relaxed">
              {savedAssessment
                ? savedAssessment.counselorBrief
                : isEn
                  ? 'Your assessment highlights top strengths across Investigative, Realistic, and Conventional dimensions. You can retake or switch scales anytime in Assessments.'
                  : 'تُظهر إجاباتك تفوقاً في الأبعاد التحليلية والتطبيقية والتنظيمية، ويمكنك استعراض مقاييس إضافية أو إعادة التقييم في صفحة المحاكي.'}
            </p>
          </div>

          <div className="lg:col-span-5 grid grid-cols-3 gap-3">
            {topThree.map((dimKey: RiasecKey) => (
              <div
                key={dimKey}
                className="bg-[#f4f7fa] dark:bg-[#0b1b2e] border border-[#dce4ee] dark:border-[#1e3550] rounded-xl p-3 text-center"
              >
                <div className="text-xs text-[#43474d] dark:text-[#a8bdd6]">
                  {language === 'en' ? RIASEC_LABELS[dimKey].en : RIASEC_LABELS[dimKey].ar}
                </div>
                <div className="text-lg font-bold text-[#001428] dark:text-white tabular-nums mt-0.5">
                  {riasecScores[dimKey]}%
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Main 2-Column Dashboard Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Right Column (7 cols): Counselor Recommendations + Individual Development Plan (IDP) */}
        <div className="lg:col-span-7 space-y-8">
          {/* Counselor Recommendations Received */}
          <section className="card-elevated rounded-2xl p-6 md:p-8 space-y-5">
            <div className="flex items-center justify-between border-b border-[#ebeef1] dark:border-[#1e3550] pb-4">
              <div className="flex items-center gap-2.5">
                <MessageSquareText className="w-5 h-5 text-[#0d9488] dark:text-[#5eead4]" />
                <div>
                  <h2 className="text-xl font-bold text-[#001428] dark:text-white">
                    {language === 'en'
                      ? 'Counselor Recommendations Received'
                      : 'توصيات المرشد المهني الواردة'}
                  </h2>
                  <p className="text-xs text-[#43474d] dark:text-[#a8bdd6] mt-0.5">
                    {language === 'en'
                      ? 'Notes and pathway guidance sent live from the Career Counselor Portal.'
                      : 'توصيات وملاحظات محدثة فورياً من بوابة المرشد المهني مع خيار إدراجها في خطة التطوير.'}
                  </p>
                </div>
              </div>
              <span className="text-xs font-bold text-[#006a61] dark:text-[#5eead4] tabular-nums">
                {counselorRecommendations.length}
              </span>
            </div>

            {counselorRecommendations.length === 0 ? (
              <p className="text-sm text-[#43474d] dark:text-[#a8bdd6]">
                {language === 'en'
                  ? 'No counselor recommendations yet.'
                  : 'لا توجد توصيات مرسلة من المرشدين بعد.'}
              </p>
            ) : (
              <div className="divide-y divide-[#ebeef1] dark:divide-[#1e3550]">
                {counselorRecommendations.map((rawRec) => {
                  const rec = getLocalizedRecommendation(rawRec, language);
                  return (
                    <article key={rec.id} className="py-4 first:pt-0 last:pb-0 space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div className="flex flex-wrap items-center gap-2 text-[#43474d] dark:text-[#a8bdd6]">
                          <span className="font-bold text-[#001428] dark:text-white">
                            {rec.counselorName}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{rec.beneficiaryName}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{rec.createdAt}</span>
                        </div>
                        <span
                          className={`text-xs font-bold ${
                            rawRec.priority === 'عاجل'
                              ? 'text-[#b45309] dark:text-[#ffb77d]'
                              : 'text-[#006a61] dark:text-[#5eead4]'
                          }`}
                        >
                          {isEn ? `Priority: ${rec.priority}` : `الأولوية: ${rec.priority}`}
                        </span>
                      </div>

                      <div className="text-sm font-bold text-[#0f2942] dark:text-[#5eead4]">
                        {isEn ? 'Recommended Track:' : 'المسار الموصى به:'} {rec.targetTrack}
                      </div>

                      <p className="text-sm text-[#181c1e] dark:text-[#e2e8f0] leading-relaxed">
                        {rec.note}
                      </p>

                      <div className="flex flex-wrap items-center gap-3 pt-1">
                        {rec.acknowledged ? (
                          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#006a61] dark:text-[#5eead4]">
                            <CheckCircle2 className="w-4 h-4" />
                            <span>{isEn ? 'Acknowledged' : 'تم الاطلاع والاستلام'}</span>
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onAcknowledgeRecommendation(rec.id)}
                            className="px-3 py-1.5 rounded-lg border border-[#dce4ee] dark:border-[#1e3550] text-xs font-bold text-[#0f2942] dark:text-[#e2e8f0] hover:border-[#0d9488] transition-colors"
                          >
                            {isEn ? 'Acknowledge' : 'تأكيد الاستلام'}
                          </button>
                        )}

                        {rec.addedToIdp ? (
                          <span className="text-xs font-semibold text-[#43474d] dark:text-[#a8bdd6]">
                            {isEn ? '· Included in IDP' : '· مضافة في خطة التطوير (IDP)'}
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onAddRecommendationToIdp(rawRec)}
                            className="px-3 py-1.5 rounded-lg bg-[#0f2942] dark:bg-[#0d9488] text-white text-xs font-bold hover:opacity-90 transition-opacity"
                          >
                            {isEn ? 'Add to IDP' : 'إضافة لخطة التطوير'}
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          {/* Individual Development Plan (IDP) */}
          <section className="card-elevated rounded-2xl p-6 md:p-8 space-y-6">
            <div className="flex items-center justify-between border-b border-[#ebeef1] dark:border-[#1e3550] pb-4">
              <div>
                <h2 className="text-xl font-bold text-[#001428] dark:text-white">
                  {t.sections.dashboard.idpTitle}
                </h2>
                <p className="text-xs text-[#43474d] dark:text-[#a8bdd6] mt-1 max-w-[65ch]">
                  {t.sections.dashboard.idpSubtitle}
                </p>
              </div>
              <span className="text-sm font-bold text-[#0d9488] dark:text-[#2dd4bf] tabular-nums">
                {idpSteps.filter((s) => s.completed).length}/{idpSteps.length}
              </span>
            </div>

            {/* Add Custom Step Form */}
            <form onSubmit={handleCreateStep} className="flex flex-col sm:flex-row gap-2.5">
              <label htmlFor="new-idp-step" className="sr-only">
                {isEn ? 'Add new development milestone' : 'إضافة خطوة تطوير جديدة'}
              </label>
              <input
                id="new-idp-step"
                type="text"
                value={newStepTitle}
                onChange={(e) => setNewStepTitle(e.target.value)}
                placeholder={
                  isEn
                    ? 'Add a new development milestone...'
                    : 'أضف خطوة تطوير جديدة (مثال: إتمام مشروع تحليل بيانات)...'
                }
                className="w-full sm:flex-1 h-11 min-h-[44px] px-3.5 rounded-lg border border-[#dce4ee] dark:border-[#1e3550] bg-[#f7fafd] dark:bg-[#0b1b2e] text-sm text-[#181c1e] dark:text-[#f1f5f9] placeholder:text-[#64748b] dark:placeholder:text-[#7a92ae] focus:outline-none focus:border-[#0d9488]"
              />
              <select
                aria-label={isEn ? 'Milestone category' : 'تصنيف الخطوة'}
                value={newStepCategory}
                onChange={(e) => setNewStepCategory(e.target.value as DevelopmentStep['category'])}
                className="h-11 px-3 rounded-lg border border-[#dce4ee] dark:border-[#1e3550] bg-[#f7fafd] dark:bg-[#0b1b2e] text-xs font-semibold text-[#0f2942] dark:text-[#e2e8f0]"
              >
                <option value="تقييم">{translateTerm('تقييم', language)}</option>
                <option value="تأهيل">{translateTerm('تأهيل', language)}</option>
                <option value="إرشاد">{translateTerm('إرشاد', language)}</option>
                <option value="جاهزية سوق العمل">{translateTerm('جاهزية سوق العمل', language)}</option>
              </select>
              <button
                type="submit"
                className="h-11 px-4 rounded-lg bg-[#0f2942] dark:bg-[#0d9488] hover:bg-[#1b3b5d] dark:hover:bg-[#006a61] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>{isEn ? 'Add' : 'إضافة'}</span>
              </button>
            </form>

            {/* Checklist Items */}
            <div className="divide-y divide-[#ebeef1] dark:divide-[#1e3550]">
              {idpSteps.map((rawStep) => {
                const step = getLocalizedIdpStep(rawStep, language);
                return (
                  <div key={step.id} className="py-3.5 flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={step.completed}
                        aria-label={step.title}
                        onClick={() => onToggleIdpStep(step.id)}
                        className={`mt-0.5 w-5 h-5 rounded border-2 flex items-center justify-center shrink-0 transition-colors ${
                          step.completed
                            ? 'bg-[#0d9488] border-[#0d9488] text-white'
                            : 'border-[#c3c6ce] dark:border-[#355170] bg-white dark:bg-[#0b1b2e] hover:border-[#0d9488]'
                        }`}
                      >
                        {step.completed && <Check className="w-3.5 h-3.5" />}
                      </button>
                      <div>
                        <div
                          className={`text-sm font-semibold ${
                            step.completed
                              ? 'line-through text-[#74777e] dark:text-[#64748b]'
                              : 'text-[#001428] dark:text-white'
                          }`}
                        >
                          {step.title}
                        </div>
                        <div className="text-xs text-[#43474d] dark:text-[#a8bdd6] mt-0.5 tabular-nums">
                          {step.category} · {isEn ? 'Due:' : 'الاستحقاق:'} {step.dueDate}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteIdpStep(step.id)}
                      aria-label={isEn ? `Delete ${step.title}` : `حذف ${step.title}`}
                      className="p-1.5 text-[#74777e] dark:text-[#8ea5c0] hover:text-[#ba1a1a] dark:hover:text-[#ffb4ab] transition-colors shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* Left Column (5 cols): Sessions, Saved & Recommended Tracks, Enrolled Programs & Live Partner Feed */}
        <div className="lg:col-span-5 space-y-6">
          {/* Upcoming Advisory Sessions */}
          <section className="card-elevated rounded-2xl p-6 md:p-7 space-y-4">
            <div className="flex items-center justify-between border-b border-[#ebeef1] dark:border-[#1e3550] pb-3">
              <h2 className="text-lg font-bold text-[#001428] dark:text-white">
                {isEn ? 'Counseling Sessions' : 'جلسات الإرشاد والمتابعة'}
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('counselors')}
                className="text-xs font-bold text-[#0d9488] dark:text-[#2dd4bf] hover:underline"
              >
                {isEn ? '+ Manage / Book' : '+ حجز أو إدارة'}
              </button>
            </div>

            {activeSessions.length === 0 ? (
              <div className="py-6 text-center space-y-3">
                <p className="text-sm text-[#43474d] dark:text-[#a8bdd6]">
                  {isEn
                    ? 'No counseling sessions scheduled right now.'
                    : 'لا توجد جلسات إرشادية محجوزة حالياً.'}
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('counselors')}
                  className="px-4 py-2 rounded-lg bg-[#0f2942] dark:bg-[#0d9488] text-white text-xs font-bold"
                >
                  {isEn ? 'Browse Certified Advisors' : 'استعراض المرشدين المعتمدين'}
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {activeSessions.map((rawSes) => {
                  const ses = getLocalizedSession(rawSes, language);
                  return (
                    <div
                      key={ses.id}
                      className="bg-[#f7fafd] dark:bg-[#0b1b2e] border border-[#dce4ee] dark:border-[#1e3550] rounded-xl p-4 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-sm font-bold text-[#001428] dark:text-white">
                            {ses.counselorName}
                          </div>
                          <div className="text-xs text-[#43474d] dark:text-[#a8bdd6] tabular-nums">
                            {ses.dateLabel} · {ses.timeSlot} · {ses.sessionType}
                          </div>
                        </div>
                        <span
                          className={`text-xs font-bold shrink-0 ${
                            rawSes.status === 'جارية الآن'
                              ? 'text-[#b45309] dark:text-[#ffb77d]'
                              : rawSes.status === 'مكتملة'
                                ? 'text-[#059669] dark:text-[#34d399]'
                                : 'text-[#006a61] dark:text-[#5eead4]'
                          }`}
                        >
                          {ses.status}
                        </span>
                      </div>

                      <p className="text-xs text-[#43474d] dark:text-[#a8bdd6]">{ses.topic}</p>

                      <div className="flex items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => setActiveSessionRoom(rawSes)}
                          className="flex-1 py-2 px-3 rounded-lg bg-[#d97706] hover:bg-[#b45309] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5"
                        >
                          <Video className="w-3.5 h-3.5" />
                          <span>{isEn ? 'Join Session Room' : 'انضمام لغرفة الجلسة'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onCancelSession(ses.id)}
                          className="py-2 px-3 rounded-lg border border-[#dce4ee] dark:border-[#1e3550] text-xs font-semibold text-[#43474d] dark:text-[#a8bdd6] hover:text-[#ba1a1a] dark:hover:text-[#ffb4ab]"
                        >
                          {isEn ? 'Cancel' : 'إلغاء'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Saved & Recommended Tracks */}
          <section className="card-elevated rounded-2xl p-6 md:p-7 space-y-5">
            <div className="flex items-center justify-between border-b border-[#ebeef1] dark:border-[#1e3550] pb-3">
              <h2 className="text-lg font-bold text-[#001428] dark:text-white">
                {isEn ? 'Saved & Recommended Tracks' : 'المسارات المحفوظة والمقترحة'}
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('careers')}
                className="text-xs font-bold text-[#0d9488] dark:text-[#2dd4bf] hover:underline"
              >
                {isEn ? 'Directory' : 'دليل المهن'}
              </button>
            </div>

            {savedCareers.length > 0 && (
              <div className="space-y-2">
                <div className="text-xs font-bold text-[#43474d] dark:text-[#a8bdd6]">
                  {isEn ? 'Saved Tracks' : 'المسارات المحفوظة'}
                </div>
                <div className="divide-y divide-[#ebeef1] dark:divide-[#1e3550]">
                  {savedCareers.map((rawCareer) => {
                    const c = getLocalizedCareer(rawCareer, language);
                    const matchPct = calculateCareerMatch(rawCareer, riasecScores);
                    return (
                      <div key={c.id} className="py-2.5 flex items-center justify-between gap-3">
                        <div>
                          <div className="text-sm font-bold text-[#001428] dark:text-white">
                            {c.title}
                          </div>
                          <div className="text-xs text-[#43474d] dark:text-[#a8bdd6]">{c.sector}</div>
                        </div>
                        <span className="text-xs font-bold text-[#006a61] dark:text-[#5eead4] tabular-nums shrink-0">
                          {isEn ? `${matchPct}% Match` : `توافق ${matchPct}%`}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="space-y-2 pt-2 border-t border-[#ebeef1] dark:border-[#1e3550]">
              <div className="text-xs font-bold text-[#43474d] dark:text-[#a8bdd6]">
                {isEn ? 'Recommended Based on Assessment' : 'مسارات مقترحة حسب نتائج التقييم'}
              </div>
              <div className="divide-y divide-[#ebeef1] dark:divide-[#1e3550]">
                {recommendedTracks.map(({ career: rawCareer, match }) => {
                  const career = getLocalizedCareer(rawCareer, language);
                  return (
                    <div key={career.id} className="py-2.5 flex items-center justify-between gap-3">
                      <div>
                        <div className="text-sm font-bold text-[#001428] dark:text-white">
                          {career.title}
                        </div>
                        <div className="text-xs text-[#43474d] dark:text-[#a8bdd6]">
                          {career.sector} · {isEn ? `Code ${career.riasecCode}` : `رمز ${career.riasecCode}`}
                        </div>
                      </div>
                      <span className="text-xs font-bold text-[#b45309] dark:text-[#ffb77d] tabular-nums shrink-0">
                        {match}%
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Enrolled Programs & Live Partner Opportunities */}
          <section className="card-elevated rounded-2xl p-6 md:p-7 space-y-4">
            <div className="flex items-center justify-between border-b border-[#ebeef1] dark:border-[#1e3550] pb-3">
              <h2 className="text-lg font-bold text-[#001428] dark:text-white">
                {isEn
                  ? 'Enrolled Training & Partner Opportunities'
                  : 'التدريب المسجل وفرص الشركاء الحية'}
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('partners')}
                className="text-xs font-bold text-[#0d9488] dark:text-[#2dd4bf] hover:underline inline-flex items-center gap-1"
              >
                <span>{isEn ? 'Partners' : 'بوابة الشركاء'}</span>
                <ArrowLeft className="w-3.5 h-3.5 ltr:rotate-180" />
              </button>
            </div>

            {enrolledPrograms.map((rawProg) => {
              const prog = getLocalizedProgram(rawProg, language);
              return (
                <div
                  key={prog.id}
                  className="border border-[#dce4ee] dark:border-[#1e3550] dark:bg-[#0b1b2e] rounded-xl p-4 space-y-1.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="text-sm font-bold text-[#001428] dark:text-white">
                      {prog.title}
                    </div>
                    <GraduationCap className="w-4 h-4 text-[#0d9488] dark:text-[#2dd4bf] shrink-0" />
                  </div>
                  <div className="text-xs text-[#43474d] dark:text-[#a8bdd6] flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5 text-[#74777e] dark:text-[#8ea5c0]" />
                    <span>
                      {prog.provider} · {isEn ? 'Starts' : 'يبدأ في'} {prog.startDate}
                    </span>
                  </div>
                </div>
              );
            })}

            <div className="pt-2 border-t border-[#ebeef1] dark:border-[#1e3550] space-y-2.5">
              <div className="text-xs font-bold text-[#43474d] dark:text-[#a8bdd6]">
                {isEn
                  ? `Latest Opportunities & Funding (${partnerOpportunities.length})`
                  : `أحدث الفرص والبرامج المضافة من الشركاء (${partnerOpportunities.length})`}
              </div>
              {partnerOpportunities.slice(0, 3).map((rawOpp) => {
                const opp = getLocalizedOpportunity(rawOpp, language);
                return (
                  <div
                    key={opp.id}
                    className="bg-[#f4f7fa] dark:bg-[#0b1b2e] border border-[#dce4ee] dark:border-[#1e3550] rounded-xl p-3.5 space-y-1"
                  >
                    <div className="text-xs font-bold text-[#006a61] dark:text-[#5eead4]">
                      {opp.type} · {opp.city}
                    </div>
                    <div className="text-sm font-bold text-[#001428] dark:text-white">
                      {opp.title}
                    </div>
                    <div className="text-xs text-[#43474d] dark:text-[#a8bdd6] tabular-nums">
                      {opp.organization} · {opp.salaryRange}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </div>

      {/* Virtual Consultation Room Modal */}
      {activeSessionRoom && (() => {
        const room = getLocalizedSession(activeSessionRoom, language);
        const roomInitials = room.counselorName
          .split(' ')
          .filter((w) => !/^(د\.|أ\.|م\.|Dr\.|Maj\.|Gen\.|\(Ret\.\)|Eng\.)$/.test(w))
          .slice(0, 2)
          .map((w) => w[0])
          .join('');
        return (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="virtual-room-title"
            className="fixed inset-0 z-50 bg-[#001428]/70 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <div className="bg-white dark:bg-[#10243b] border border-[#dce4ee] dark:border-[#1e3550] rounded-2xl max-w-2xl w-full p-6 md:p-8 space-y-5">
              <div className="flex items-start justify-between gap-4 border-b border-[#ebeef1] dark:border-[#1e3550] pb-4">
                <div>
                  <div className="text-xs font-semibold text-[#0d9488] dark:text-[#5eead4]">
                    {isEn ? 'Live Advisory Room' : 'غرفة الاستشارة المباشرة'} · {room.sessionType}
                  </div>
                  <h2
                    id="virtual-room-title"
                    className="text-xl font-bold text-[#001428] dark:text-white mt-1"
                  >
                    {isEn ? `Session with ${room.counselorName}` : `جلسة مع ${room.counselorName}`}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveSessionRoom(null)}
                  aria-label={isEn ? 'Leave session room' : 'مغادرة الجلسة'}
                  className="p-2 rounded-lg border border-[#dce4ee] dark:border-[#1e3550] text-[#43474d] dark:text-[#a8bdd6] hover:text-[#001428] dark:hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="bg-[#001428] text-white rounded-xl p-8 text-center space-y-3">
                <div className="w-16 h-16 mx-auto rounded-full bg-[#0f2942] border border-[#0d9488] flex items-center justify-center text-xl font-bold text-[#89f5e7]">
                  {roomInitials || room.counselorName.slice(0, 2)}
                </div>
                <div className="text-base font-bold">{room.counselorName}</div>
                <div className="text-xs text-[#b0c9e8]">{room.topic}</div>
                <div className="pt-3 flex items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => setMicMuted((m) => !m)}
                    className={`px-4 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 ${
                      micMuted ? 'bg-[#ba1a1a] text-white' : 'bg-white/15 text-white'
                    }`}
                  >
                    <Mic className="w-4 h-4" />
                    <span>
                      {micMuted
                        ? isEn
                          ? 'Mic Muted'
                          : 'الميكروفون مكتوم'
                        : isEn
                          ? 'Mic Active'
                          : 'الميكروفون نشط'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveSessionRoom(null)}
                    className="px-4 py-2 rounded-lg bg-[#d97706] text-white text-xs font-bold"
                  >
                    {isEn ? 'End Session' : 'إنهاء الاتصال'}
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="session-notes-box"
                  className="block text-xs font-bold text-[#0f2942] dark:text-[#cbd5e1]"
                >
                  {isEn ? 'Shared Session Notes & Action Items' : 'ملاحظات وتوصيات الجلسة المشتركة'}
                </label>
                <textarea
                  id="session-notes-box"
                  rows={3}
                  value={sessionNotes}
                  onChange={(e) => setSessionNotesOverride(e.target.value)}
                  className="w-full p-3 rounded-lg border border-[#dce4ee] dark:border-[#1e3550] bg-[#f7fafd] dark:bg-[#0b1b2e] text-sm text-[#181c1e] dark:text-[#f1f5f9] focus:outline-none focus:border-[#0d9488]"
                />
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
};
