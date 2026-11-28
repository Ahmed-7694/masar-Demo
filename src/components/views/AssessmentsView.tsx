import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  RotateCcw,
  Send,
  Sparkles,
} from 'lucide-react';
import { CAREERS_DATA, RIASEC_QUESTIONS } from '../../data/mockData';
import { getLocalizedCareer, getLocalizedRiasecQuestion } from '../../data/enCatalog';
import { usePreferences } from '../../context/PreferencesContext';
import { AppView, RiasecKey, RiasecScores } from '../../types/platform';
import {
  ASSESSMENT_SCALES,
  evaluateScaleResult,
  filterAssessmentScales,
  getSampleAnswersForScale,
  NON_RIASEC_QUESTIONS,
  SavedAssessmentRecord,
  SCALE_CATEGORY_OPTIONS,
  SCALE_STAGE_OPTIONS,
  ScaleCategory,
  ScaleId,
  ScaleStageFilter,
} from '../../utils/assessments';
import {
  calculateCareerMatch,
  computeRiasecScores,
  getHollandCode,
  RIASEC_LABELS,
} from '../../utils/riasec';
import { AffinityRing } from '../AffinityRing';
import { RiasecRadarChart } from '../RiasecRadarChart';

interface AssessmentsViewProps {
  activeScaleId: ScaleId;
  onActiveScaleChange: (scaleId: ScaleId) => void;
  answers: Record<string, number>;
  extraScaleAnswers: Record<Exclude<ScaleId, 'riasec'>, Record<string, number>>;
  onUpdateAnswer: (questionId: string, value: number) => void;
  onUpdateExtraScaleAnswer: (
    scaleId: Exclude<ScaleId, 'riasec'>,
    questionId: string,
    value: number,
  ) => void;
  onApplyExtraScalePreset: (
    scaleId: Exclude<ScaleId, 'riasec'>,
    presetAnswers: Record<string, number>,
  ) => void;
  onResetExtraScale: (scaleId: Exclude<ScaleId, 'riasec'>) => void;
  onApplyPreset: (presetAnswers: Record<string, number>) => void;
  onResetAnswers: () => void;
  onSaveReportToDashboard: (hollandCode: string, record?: SavedAssessmentRecord) => void;
  onSendResultToCounselor: (record: SavedAssessmentRecord) => void;
  reportSaved: boolean;
  sentScaleIds: ScaleId[];
  onNavigate: (view: AppView) => void;
}

const LIKERT_OPTIONS: { value: number; ar: string; en: string }[] = [
  { value: 5, ar: 'ينطبق بشدة', en: 'Strongly Applies' },
  { value: 4, ar: 'ينطبق غالباً', en: 'Mostly Applies' },
  { value: 3, ar: 'محايد / أحياناً', en: 'Neutral / Sometimes' },
  { value: 2, ar: 'ينطبق بدرجة قليلة', en: 'Slightly Applies' },
  { value: 1, ar: 'لا ينطبق', en: 'Does Not Apply' },
];

const ALL_DIMS: RiasecKey[] = ['R', 'I', 'A', 'S', 'E', 'C'];

export const AssessmentsView: React.FC<AssessmentsViewProps> = ({
  activeScaleId,
  onActiveScaleChange,
  answers,
  extraScaleAnswers,
  onUpdateAnswer,
  onUpdateExtraScaleAnswer,
  onApplyExtraScalePreset,
  onResetExtraScale,
  onApplyPreset,
  onResetAnswers,
  onSaveReportToDashboard,
  onSendResultToCounselor,
  reportSaved,
  sentScaleIds,
  onNavigate,
}) => {
  const { t, language } = usePreferences();
  const [stageFilter, setStageFilter] = useState<ScaleStageFilter>('all');
  const [categoryFilter, setCategoryFilter] = useState<ScaleCategory>('all');
  const [viewMode, setViewMode] = useState<'quiz' | 'results'>('quiz');
  const [currentIndex, setCurrentIndex] = useState(0);
  const quizWorkspaceRef = useRef<HTMLDivElement | null>(null);

  const filteredScales = useMemo(
    () => filterAssessmentScales(ASSESSMENT_SCALES, stageFilter, categoryFilter),
    [stageFilter, categoryFilter],
  );

  const activeScaleDef = useMemo(
    () => ASSESSMENT_SCALES.find((s) => s.id === activeScaleId) ?? ASSESSMENT_SCALES[0],
    [activeScaleId],
  );

  // Unified current questions + answers map for whichever scale is active
  const currentQuestions = useMemo(() => {
    if (activeScaleId === 'riasec') {
      return RIASEC_QUESTIONS.map((q) => {
        const locQ = getLocalizedRiasecQuestion(q, language);
        return {
          id: q.id,
          axisLabel:
            language === 'en'
              ? `${RIASEC_LABELS[q.dimension].en} (${q.dimension})`
              : `${RIASEC_LABELS[q.dimension].ar} (${q.dimension})`,
          contextHint: locQ.contextHint,
          prompt: locQ.prompt,
        };
      });
    }
    return NON_RIASEC_QUESTIONS[activeScaleId].map((q) => ({
      id: q.id,
      axisLabel: q[language].axisLabel,
      contextHint: q[language].contextHint,
      prompt: q[language].prompt,
    }));
  }, [activeScaleId, language]);

  const activeAnswersMap = useMemo(() => {
    if (activeScaleId === 'riasec') return answers;
    return extraScaleAnswers[activeScaleId] ?? {};
  }, [activeScaleId, answers, extraScaleAnswers]);

  const safeIndex = Math.min(currentIndex, Math.max(0, currentQuestions.length - 1));
  const currentQuestion = currentQuestions[safeIndex];
  const answeredCount = currentQuestions.filter(
    (q) => typeof activeAnswersMap[q.id] === 'number',
  ).length;
  const progressPct = Math.round((answeredCount / Math.max(1, currentQuestions.length)) * 100);

  const riasecScores: RiasecScores = useMemo(
    () => computeRiasecScores(answers, RIASEC_QUESTIONS),
    [answers],
  );
  const { code: hollandCode, topThree } = useMemo(
    () => getHollandCode(riasecScores),
    [riasecScores],
  );

  const rankedCareers = useMemo(() => {
    return [...CAREERS_DATA]
      .map((career) => ({
        career,
        match: calculateCareerMatch(career, riasecScores),
      }))
      .sort((a, b) => b.match - a.match);
  }, [riasecScores]);

  const structuredResult = useMemo(
    () =>
      evaluateScaleResult(
        activeScaleId,
        activeAnswersMap,
        riasecScores,
        CAREERS_DATA,
        language,
      ),
    [activeScaleId, activeAnswersMap, riasecScores, language],
  );

  const isSentToCounselor = sentScaleIds.includes(activeScaleId);

  const scrollToWorkspace = () => {
    quizWorkspaceRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleLaunchScale = (scaleId: ScaleId) => {
    onActiveScaleChange(scaleId);
    setCurrentIndex(0);
    setViewMode('quiz');
    setTimeout(scrollToWorkspace, 40);
  };

  const handlePreviewSampleResult = (scaleId: ScaleId) => {
    const sample = getSampleAnswersForScale(scaleId, RIASEC_QUESTIONS);
    if (scaleId === 'riasec') {
      onApplyPreset(sample);
    } else {
      onApplyExtraScalePreset(scaleId, sample);
    }
    onActiveScaleChange(scaleId);
    setCurrentIndex(0);
    setViewMode('results');
    setTimeout(scrollToWorkspace, 40);
  };

  const handleSelectOption = (val: number) => {
    if (!currentQuestion) return;
    if (activeScaleId === 'riasec') {
      onUpdateAnswer(currentQuestion.id, val);
    } else {
      onUpdateExtraScaleAnswer(activeScaleId, currentQuestion.id, val);
    }
    if (safeIndex < currentQuestions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    }
  };

  const handleQuickFillActiveScale = () => {
    const sample = getSampleAnswersForScale(activeScaleId, RIASEC_QUESTIONS);
    if (activeScaleId === 'riasec') {
      onApplyPreset(sample);
    } else {
      onApplyExtraScalePreset(activeScaleId, sample);
    }
  };

  const handleResetActiveScale = () => {
    if (activeScaleId === 'riasec') {
      onResetAnswers();
    } else {
      onResetExtraScale(activeScaleId);
    }
    setCurrentIndex(0);
    setViewMode('quiz');
  };

  const applyRiasecPreset = (profile: 'tech' | 'leadership' | 'creative') => {
    const preset: Record<string, number> = {};
    RIASEC_QUESTIONS.forEach((q) => {
      if (profile === 'tech') {
        preset[q.id] = q.dimension === 'I' || q.dimension === 'R' ? 5 : q.dimension === 'C' ? 4 : 2;
      } else if (profile === 'leadership') {
        preset[q.id] = q.dimension === 'E' || q.dimension === 'C' ? 5 : q.dimension === 'S' ? 4 : 3;
      } else {
        preset[q.id] = q.dimension === 'A' || q.dimension === 'S' ? 5 : q.dimension === 'I' ? 4 : 2;
      }
    });
    onActiveScaleChange('riasec');
    onApplyPreset(preset);
  };

  const buildSavedRecord = (): SavedAssessmentRecord => ({
    scaleId: activeScaleId,
    scaleTitle: structuredResult.scaleTitle,
    scoreCode: structuredResult.scoreCode,
    alignmentScore: structuredResult.alignmentScore,
    profileLabel: structuredResult.profileLabel,
    counselorBrief: structuredResult.counselorBrief,
    savedAtLabel: language === 'en' ? 'Just now' : 'الآن',
  });

  return (
    <div className="max-w-[1360px] mx-auto px-4 md:px-10 py-12 space-y-12">
      {/* Page Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#dce4ee] dark:border-[#1e3550] pb-7">
        <div className="space-y-2.5">
          <p className="text-xs font-bold text-[#006a61] dark:text-[#5eead4]">
            {t.sections.assessments.kicker}
          </p>
          <h1 className="text-3xl md:text-4xl font-bold text-[#001428] dark:text-white leading-tight text-balance">
            {t.sections.assessments.title}
          </h1>
          <p className="text-base text-[#43474d] dark:text-[#a8bdd6] max-w-[65ch]">
            {t.sections.assessments.subtitle}
          </p>
        </div>

        {/* Quick Preset Scenarios for RIASEC testing */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <span className="text-xs font-semibold text-[#43474d] dark:text-[#a8bdd6]">
            {t.sections.assessments.quickPresetLabel}
          </span>
          <button
            type="button"
            onClick={() => applyRiasecPreset('tech')}
            className="px-3.5 py-2 rounded-xl border border-[#dce4ee] dark:border-[#1e3550] bg-white dark:bg-[#10243b] text-xs font-bold text-[#0f2942] dark:text-[#e2e8f0] hover:border-[#0d9488] hover:text-[#006a61] dark:hover:text-[#5eead4] transition-colors whitespace-nowrap shrink-0"
          >
            {language === 'en' ? 'Tech & Research' : 'نمط تقني بحثي'}
          </button>
          <button
            type="button"
            onClick={() => applyRiasecPreset('leadership')}
            className="px-3.5 py-2 rounded-xl border border-[#dce4ee] dark:border-[#1e3550] bg-white dark:bg-[#10243b] text-xs font-bold text-[#0f2942] dark:text-[#e2e8f0] hover:border-[#0d9488] hover:text-[#006a61] dark:hover:text-[#5eead4] transition-colors whitespace-nowrap shrink-0"
          >
            {language === 'en' ? 'Leadership & Ops' : 'نمط قيادي تشغيلي'}
          </button>
          <button
            type="button"
            onClick={() => applyRiasecPreset('creative')}
            className="px-3.5 py-2 rounded-xl border border-[#dce4ee] dark:border-[#1e3550] bg-white dark:bg-[#10243b] text-xs font-bold text-[#0f2942] dark:text-[#e2e8f0] hover:border-[#0d9488] hover:text-[#006a61] dark:hover:text-[#5eead4] transition-colors whitespace-nowrap shrink-0"
          >
            {language === 'en' ? 'Creative & Advisory' : 'نمط إبداعي إرشادي'}
          </button>
        </div>
      </div>

      {/* SECTION 1: ASSESSMENT CATALOG & FILTERS */}
      <section className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <h2 className="text-2xl font-bold text-[#001428] dark:text-white">
              {t.sections.assessments.catalogTitle}
            </h2>
            <p className="text-sm md:text-base text-[#43474d] dark:text-[#a8bdd6] max-w-[65ch]">
              {t.sections.assessments.catalogSubtitle}
            </p>
          </div>
          <span className="text-xs font-bold text-[#43474d] dark:text-[#a8bdd6] tabular-nums shrink-0">
            {language === 'en'
              ? `${filteredScales.length} of ${ASSESSMENT_SCALES.length} scales shown`
              : `عرض ${filteredScales.length} من أصل ${ASSESSMENT_SCALES.length} مقاييس`}
          </span>
        </div>

        {/* Interactive Filter Controls */}
        <div className="card-elevated rounded-2xl p-5 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center gap-3">
            <span className="text-xs font-bold text-[#0f2942] dark:text-[#e2e8f0] min-w-[115px] shrink-0">
              {t.sections.assessments.stageFilterLabel}
            </span>
            <div className="flex flex-wrap gap-2" role="group" aria-label={t.sections.assessments.stageFilterLabel}>
              {SCALE_STAGE_OPTIONS.map((opt) => {
                const active = stageFilter === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setStageFilter(opt.id)}
                    className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#0f2942] dark:bg-[#0d9488] text-white'
                        : 'bg-[#f4f7fa] dark:bg-[#0b1b2e] text-[#43474d] dark:text-[#a8bdd6] hover:text-[#001428] dark:hover:text-white'
                    }`}
                  >
                    {opt[language]}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="border-t border-[#eef2f6] dark:border-[#1e3550] pt-4 flex flex-col lg:flex-row lg:items-center gap-3">
            <span className="text-xs font-bold text-[#0f2942] dark:text-[#e2e8f0] min-w-[115px] shrink-0">
              {t.sections.assessments.typeFilterLabel}
            </span>
            <div className="flex flex-wrap gap-2" role="group" aria-label={t.sections.assessments.typeFilterLabel}>
              {SCALE_CATEGORY_OPTIONS.map((opt) => {
                const active = categoryFilter === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setCategoryFilter(opt.id)}
                    className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#0d9488] text-white'
                        : 'bg-[#f4f7fa] dark:bg-[#0b1b2e] text-[#43474d] dark:text-[#a8bdd6] hover:text-[#001428] dark:hover:text-white'
                    }`}
                  >
                    {opt[language]}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Scale Catalog Grid or Empty State */}
        {filteredScales.length === 0 ? (
          <div className="card-elevated rounded-2xl p-10 text-center space-y-4">
            <p className="text-base font-bold text-[#001428] dark:text-white">
              {language === 'en'
                ? 'No assessment scales match the selected audience and type filter combination.'
                : 'لا توجد مقاييس مطابقة لخيارات الفلترة المحددة حالياً.'}
            </p>
            <button
              type="button"
              onClick={() => {
                setStageFilter('all');
                setCategoryFilter('all');
              }}
              className="px-5 py-2.5 rounded-xl bg-[#0f2942] dark:bg-[#0d9488] text-white text-sm font-bold"
            >
              {language === 'en' ? 'Reset All Filters' : 'إعادة ضبط الفلاتر'}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredScales.map((scale) => {
              const isSelected = scale.id === activeScaleId;
              const copy = scale[language];
              const isShared = sentScaleIds.includes(scale.id);

              return (
                <div
                  key={scale.id}
                  className={`rounded-2xl p-6 flex flex-col justify-between space-y-5 border transition-all duration-150 ${
                    isSelected
                      ? 'bg-[#f8fbfd] dark:bg-[#122b47] border-[#0d9488] shadow-[0_8px_24px_-8px_rgba(13,148,136,0.22)]'
                      : 'card-elevated card-interactive'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-bold text-[#006a61] dark:text-[#5eead4]">
                        {copy.categoryLabel} ·{' '}
                        <span className="tabular-nums">
                          {scale.questionCount} {language === 'en' ? 'items' : 'أسئلة'}
                        </span>{' '}
                        ·{' '}
                        <span className="tabular-nums">
                          {scale.durationMinutes} {language === 'en' ? 'min' : 'د'}
                        </span>
                      </span>
                      {isSelected && (
                        <span className="text-[11px] font-bold text-[#b45309] dark:text-[#ffb77d]">
                          {t.sections.assessments.activeScaleBadge}
                        </span>
                      )}
                    </div>

                    <h3 className="text-lg font-bold text-[#001428] dark:text-white leading-snug">
                      {copy.title}
                    </h3>

                    <p className="text-sm text-[#43474d] dark:text-[#a8bdd6] leading-relaxed">
                      {copy.summary}
                    </p>

                    <div className="text-xs font-medium text-[#43474d] dark:text-[#9bb5d4]">
                      {copy.targetLabel}
                      {isShared && (
                        <span className="text-[#006a61] dark:text-[#5eead4] font-bold">
                          {' '}
                          · {language === 'en' ? 'Sent to Counselor' : 'مرسل للمرشد'}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-[#eef2f6] dark:border-[#1e3550] flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => handleLaunchScale(scale.id)}
                      className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                        isSelected
                          ? 'bg-[#d97706] hover:bg-[#b45309] text-white'
                          : 'bg-[#0f2942] dark:bg-[#0d9488] hover:bg-[#1b3b5d] dark:hover:bg-[#006a61] text-white'
                      }`}
                    >
                      {t.sections.assessments.launchScaleBtn}
                    </button>

                    <button
                      type="button"
                      onClick={() => handlePreviewSampleResult(scale.id)}
                      className="text-xs font-bold text-[#006a61] dark:text-[#5eead4] hover:underline whitespace-nowrap shrink-0"
                    >
                      {t.sections.assessments.previewSampleBtn}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* SECTION 2: LIVE INTERACTIVE QUIZ FLOW OR STRUCTURED RESULTS */}
      <section ref={quizWorkspaceRef} className="space-y-6 scroll-mt-24">
        {/* Active Scale Workspace Header */}
        <div className="card-elevated rounded-2xl p-5 md:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-bold text-[#006a61] dark:text-[#5eead4]">
              {activeScaleDef[language].categoryLabel} · {activeScaleDef[language].targetLabel}
            </div>
            <h2 className="text-xl md:text-2xl font-bold text-[#001428] dark:text-white">
              {activeScaleDef[language].title}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setViewMode(viewMode === 'quiz' ? 'results' : 'quiz')}
              className="px-4 py-2 rounded-xl border border-[#dce4ee] dark:border-[#1e3550] bg-[#f4f7fa] dark:bg-[#0b1b2e] text-xs font-bold text-[#0f2942] dark:text-[#e2e8f0] hover:border-[#0d9488] transition-colors whitespace-nowrap shrink-0"
            >
              {viewMode === 'quiz'
                ? language === 'en'
                  ? 'View Instant Results'
                  : 'معاينة النتيجة الحالية'
                : language === 'en'
                  ? 'Return to Quiz Questions'
                  : 'العودة لأسئلة المقياس'}
            </button>

            <button
              type="button"
              onClick={handleQuickFillActiveScale}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0d9488]/12 dark:bg-[#0d9488]/25 text-xs font-bold text-[#006a61] dark:text-[#5eead4] hover:bg-[#0d9488]/20 transition-colors whitespace-nowrap shrink-0"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{language === 'en' ? 'Auto-Fill Sample' : 'تعبئة نموذجية سريعة'}</span>
            </button>
          </div>
        </div>

        {viewMode === 'quiz' ? (
          /* LIVE QUIZ FLOW */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Interactive Question Runner */}
            <div className="lg:col-span-7 card-elevated rounded-2xl p-6 md:p-8 space-y-6">
              {/* Progress Header */}
              <div className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-bold text-[#001428] dark:text-white tabular-nums">
                    {language === 'en'
                      ? `Question ${safeIndex + 1} of ${currentQuestions.length}`
                      : `السؤال ${safeIndex + 1} من ${currentQuestions.length}`}
                  </span>
                  <span className="font-semibold text-[#0d9488] dark:text-[#2dd4bf] tabular-nums">
                    {language === 'en'
                      ? `Completed ${answeredCount} / ${currentQuestions.length} (${progressPct}%)`
                      : `مكتمل ${answeredCount} / ${currentQuestions.length} (${progressPct}%)`}
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-[#ebeef1] dark:bg-[#1e3550] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#0d9488] transition-all duration-300"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>

                {/* Question Step Buttons */}
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {currentQuestions.map((q, idx) => {
                    const isAnswered = typeof activeAnswersMap[q.id] === 'number';
                    const isCurrent = idx === safeIndex;
                    return (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => setCurrentIndex(idx)}
                        aria-label={
                          language === 'en'
                            ? `Jump to question ${idx + 1}`
                            : `الانتقال إلى السؤال ${idx + 1}`
                        }
                        className={`w-8 h-8 rounded-lg text-xs font-bold tabular-nums transition-colors ${
                          isCurrent
                            ? 'bg-[#0f2942] dark:bg-[#0d9488] text-white'
                            : isAnswered
                              ? 'bg-[#0d9488]/15 dark:bg-[#0d9488]/25 text-[#006a61] dark:text-[#5eead4] border border-[#0d9488]/40'
                              : 'bg-[#f1f4f7] dark:bg-[#0b1b2e] text-[#43474d] dark:text-[#a8bdd6] hover:bg-[#e5e8eb] dark:hover:bg-[#17304d]'
                        }`}
                      >
                        {idx + 1}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Active Statement */}
              {currentQuestion && (
                <div className="bg-[#f7fafd] dark:bg-[#0b1b2e] border border-[#dce4ee] dark:border-[#1e3550] rounded-xl p-6 space-y-2.5">
                  <div className="text-xs font-semibold text-[#006a61] dark:text-[#5eead4]">
                    {currentQuestion.axisLabel} · {currentQuestion.contextHint}
                  </div>
                  <h3 className="text-xl md:text-2xl font-bold text-[#001428] dark:text-white leading-snug">
                    {currentQuestion.prompt}
                  </h3>
                </div>
              )}

              {/* Clickable Answer Options */}
              <div
                className="space-y-2.5"
                role="radiogroup"
                aria-label={language === 'en' ? 'Response scale' : 'مستوى الموافقة'}
              >
                {LIKERT_OPTIONS.map((opt) => {
                  const selected = currentQuestion
                    ? activeAnswersMap[currentQuestion.id] === opt.value
                    : false;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => handleSelectOption(opt.value)}
                      className={`w-full px-5 py-3.5 rounded-xl border rtl:text-right ltr:text-left flex items-center justify-between transition-all duration-150 ${
                        selected
                          ? 'bg-[#0f2942] dark:bg-[#0d9488] border-[#0f2942] dark:border-[#0d9488] text-white font-bold shadow-sm'
                          : 'bg-white dark:bg-[#10243b] border-[#dce4ee] dark:border-[#1e3550] text-[#181c1e] dark:text-[#e2e8f0] hover:border-[#0d9488] hover:bg-[#f7fafd] dark:hover:bg-[#17304d]'
                      }`}
                    >
                      <span className="text-sm md:text-base">{opt[language]}</span>
                      <span
                        className={`w-6 h-6 rounded-full border flex items-center justify-center text-xs tabular-nums ${
                          selected
                            ? 'border-[#89f5e7] bg-[#0d9488] dark:bg-[#001428]/50 text-white'
                            : 'border-[#c3c6ce] dark:border-[#355170] text-[#43474d] dark:text-[#a8bdd6]'
                        }`}
                      >
                        {opt.value}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Quiz Footer Controls */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#ebeef1] dark:border-[#1e3550]">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={safeIndex === 0}
                    onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-[#dce4ee] dark:border-[#1e3550] text-sm font-semibold text-[#0f2942] dark:text-[#e2e8f0] hover:bg-[#f1f4f7] dark:hover:bg-[#17304d] disabled:opacity-40"
                  >
                    <ArrowRight className="w-4 h-4 ltr:rotate-180" />
                    <span>{language === 'en' ? 'Previous' : 'السابق'}</span>
                  </button>
                  <button
                    type="button"
                    disabled={safeIndex === currentQuestions.length - 1}
                    onClick={() =>
                      setCurrentIndex((i) => Math.min(currentQuestions.length - 1, i + 1))
                    }
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-[#dce4ee] dark:border-[#1e3550] text-sm font-semibold text-[#0f2942] dark:text-[#e2e8f0] hover:bg-[#f1f4f7] dark:hover:bg-[#17304d] disabled:opacity-40"
                  >
                    <span>{language === 'en' ? 'Next' : 'التالي'}</span>
                    <ArrowLeft className="w-4 h-4 ltr:rotate-180" />
                  </button>
                  <button
                    type="button"
                    onClick={handleResetActiveScale}
                    className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-lg text-xs font-semibold text-[#43474d] dark:text-[#a8bdd6] hover:text-[#ba1a1a] dark:hover:text-[#ffb4ab]"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{language === 'en' ? 'Reset' : 'إعادة ضبط'}</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setViewMode('results')}
                  className="px-6 py-2.5 rounded-lg bg-[#d97706] hover:bg-[#b45309] text-white text-sm font-bold shadow-[0_4px_14px_rgba(217,119,6,0.28)] transition-colors whitespace-nowrap shrink-0"
                >
                  {t.sections.assessments.createReportBtn}
                </button>
              </div>
            </div>

            {/* Live Side Telemetry: Radar for RIASEC or Live Axis Preview for other scales */}
            <div className="lg:col-span-5 space-y-6">
              {activeScaleId === 'riasec' ? (
                <>
                  <div className="card-elevated rounded-2xl p-7 space-y-4">
                    <div className="flex items-center justify-between border-b border-[#eef2f6] dark:border-[#1e3550] pb-4">
                      <div>
                        <div className="text-xs font-medium text-[#43474d] dark:text-[#a8bdd6]">
                          {language === 'en' ? 'Live Result' : 'النتيجة الفورية'}
                        </div>
                        <h3 className="text-lg font-bold text-[#001428] dark:text-white">
                          {language === 'en'
                            ? 'Career Footprint (Holland Code)'
                            : 'البصمة المهنية (Holland Code)'}
                        </h3>
                      </div>
                      <div
                        dir="ltr"
                        className="px-4 py-1.5 rounded-xl bg-[#0f2942] dark:bg-[#0b1b2e] border border-transparent dark:border-[#1e3550] text-[#ffb77d] font-bold text-base tabular-nums"
                      >
                        {hollandCode}
                      </div>
                    </div>

                    <RiasecRadarChart scores={riasecScores} size={295} />

                    <div className="grid grid-cols-2 gap-3 pt-2">
                      {ALL_DIMS.map((dim) => (
                        <div key={dim} className="space-y-1">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-semibold text-[#181c1e] dark:text-[#e2e8f0]">
                              {language === 'en'
                                ? RIASEC_LABELS[dim].en
                                : RIASEC_LABELS[dim].ar.split(' / ')[0]}{' '}
                              ({dim})
                            </span>
                            <span className="font-bold text-[#0f2942] dark:text-[#5eead4] tabular-nums">
                              {riasecScores[dim]}%
                            </span>
                          </div>
                          <div className="h-1.5 rounded-full bg-[#ebeef1] dark:bg-[#1e3550] overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all duration-300 ${
                                topThree.includes(dim) ? 'bg-[#0d9488]' : 'bg-[#7991af]'
                              }`}
                              style={{ width: `${riasecScores[dim]}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="card-elevated rounded-2xl p-7 space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-base font-bold text-[#001428] dark:text-white">
                        {language === 'en'
                          ? 'Top Matched Careers'
                          : 'أعلى المهن توافقاً مع إجاباتك'}
                      </h3>
                      <span className="text-xs font-bold text-[#006a61] dark:text-[#5eead4]">
                        {language === 'en' ? 'Live Update' : 'تحديث مباشر'}
                      </span>
                    </div>

                    <div className="divide-y divide-[#ebeef1] dark:divide-[#1e3550]">
                      {rankedCareers.slice(0, 3).map(({ career, match }) => {
                        const locCareer = getLocalizedCareer(career, language);
                        return (
                          <div
                            key={career.id}
                            className="py-3 flex items-center justify-between gap-3"
                          >
                            <div>
                              <div className="text-sm font-bold text-[#001428] dark:text-white">
                                {locCareer.title}
                              </div>
                              <div className="text-xs text-[#43474d] dark:text-[#a8bdd6]">
                                {locCareer.sector} · {career.riasecCode}
                              </div>
                            </div>
                            <AffinityRing percentage={match} size={48} label="" />
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </>
              ) : (
                /* Live Preview for Values / Academic / Military Transition / TVET Scales */
                <div className="card-elevated rounded-2xl p-7 space-y-6">
                  <div className="flex items-center justify-between border-b border-[#eef2f6] dark:border-[#1e3550] pb-4">
                    <div>
                      <div className="text-xs font-medium text-[#43474d] dark:text-[#a8bdd6]">
                        {language === 'en' ? 'Live Scale Indicator' : 'المؤشر الفوري للمقياس'}
                      </div>
                      <h3 className="text-lg font-bold text-[#001428] dark:text-white mt-0.5">
                        {structuredResult.profileLabel}
                      </h3>
                    </div>
                    <AffinityRing
                      percentage={structuredResult.alignmentScore}
                      size={64}
                      label={language === 'en' ? 'Readiness' : 'الجاهزية'}
                    />
                  </div>

                  <div className="space-y-3.5">
                    <div className="text-xs font-bold text-[#006a61] dark:text-[#5eead4]">
                      {language === 'en' ? 'Top Weighted Dimensions' : 'أعلى المحاور وزناً'}
                    </div>
                    {structuredResult.strengthHighlights.map((item) => (
                      <div key={item.label} className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-[#181c1e] dark:text-[#e2e8f0]">
                            {item.label}
                          </span>
                          <span className="font-bold text-[#0f2942] dark:text-[#5eead4] tabular-nums">
                            {item.score}%
                          </span>
                        </div>
                        <div className="h-2 rounded-full bg-[#ebeef1] dark:bg-[#1e3550] overflow-hidden">
                          <div
                            className="h-full rounded-full bg-[#0d9488] transition-all duration-300"
                            style={{ width: `${item.score}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="pt-4 border-t border-[#eef2f6] dark:border-[#1e3550] space-y-2.5">
                    <div className="text-xs font-bold text-[#43474d] dark:text-[#a8bdd6]">
                      {language === 'en' ? 'Leading Pathway Match' : 'المسار الأعلى ترشيحاً'}
                    </div>
                    <div className="p-4 rounded-xl bg-[#f7fafd] dark:bg-[#0b1b2e] border border-[#dce4ee] dark:border-[#1e3550]">
                      <div className="text-sm font-bold text-[#001428] dark:text-white">
                        {structuredResult.recommendedTracks[0]?.title}
                      </div>
                      <div className="text-xs text-[#43474d] dark:text-[#a8bdd6] mt-1">
                        {structuredResult.recommendedTracks[0]?.detailNote}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          /* SECTION 3: INSTANT STRUCTURED RESULTS & ACTION HOOKS */
          <div className="space-y-6">
            <div className="card-elevated rounded-2xl p-6 md:p-8 space-y-8">
              {/* Summary Header */}
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 border-b border-[#eef2f6] dark:border-[#1e3550] pb-6">
                <div className="space-y-2 max-w-[65ch]">
                  <div className="text-xs font-bold text-[#006a61] dark:text-[#5eead4]">
                    {language === 'en'
                      ? `Completed Summary · ${answeredCount} of ${currentQuestions.length} items answered`
                      : `ملخص النتيجة والتوصيات · ${answeredCount} من ${currentQuestions.length} أسئلة`}
                  </div>
                  <h3 className="text-2xl md:text-3xl font-bold text-[#001428] dark:text-white">
                    {structuredResult.profileLabel}
                  </h3>
                  <p className="text-sm md:text-base text-[#43474d] dark:text-[#a8bdd6] leading-relaxed">
                    {structuredResult.summaryText}
                  </p>
                </div>

                <div className="flex items-center gap-5 shrink-0">
                  <div className="text-center px-5 py-3 rounded-xl bg-[#0f2942] dark:bg-[#0b1b2e] border border-[#dce4ee]/20">
                    <div className="text-[11px] text-[#b0c9e8]">
                      {language === 'en' ? 'Scale Index' : 'مؤشر النتيجة'}
                    </div>
                    <div
                      dir="ltr"
                      className="text-2xl font-bold text-[#ffb77d] tabular-nums mt-0.5"
                    >
                      {structuredResult.scoreCode}
                    </div>
                  </div>
                  <AffinityRing
                    percentage={structuredResult.alignmentScore}
                    size={76}
                    label={language === 'en' ? 'Alignment' : 'توافق'}
                  />
                </div>
              </div>

              {/* Strength Highlights */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {structuredResult.strengthHighlights.map((item, idx) => (
                  <div
                    key={item.label}
                    className="rounded-xl bg-[#f7fafd] dark:bg-[#0b1b2e] border border-[#dce4ee] dark:border-[#1e3550] p-4 space-y-2"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-[#006a61] dark:text-[#5eead4] tabular-nums">
                        {language === 'en' ? `Dimension 0${idx + 1}` : `المحور الأعلى 0${idx + 1}`}
                      </span>
                      <span className="font-bold text-[#b45309] dark:text-[#ffb77d] tabular-nums">
                        {item.score}%
                      </span>
                    </div>
                    <div className="text-base font-bold text-[#001428] dark:text-white">
                      {item.label}
                    </div>
                    <div className="h-1.5 rounded-full bg-[#dce4ee] dark:bg-[#1e3550] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#0d9488]"
                        style={{ width: `${item.score}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Top Career & Study Track Recommendations */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-lg font-bold text-[#001428] dark:text-white">
                    {language === 'en'
                      ? 'Recommended Career, Study & Training Tracks'
                      : 'المسارات المهنية والدراسية والتدريبية الأعلى توافقاً'}
                  </h4>
                  <span className="text-xs font-semibold text-[#43474d] dark:text-[#a8bdd6]">
                    {language === 'en' ? 'Top 3 Matches' : 'أعلى 3 ترشيحات'}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  {structuredResult.recommendedTracks.map((track) => (
                    <div
                      key={track.title}
                      className="rounded-2xl border border-[#dce4ee] dark:border-[#1e3550] bg-white dark:bg-[#0b1b2e] p-5 flex flex-col justify-between space-y-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="space-y-1">
                          <div className="text-xs font-semibold text-[#006a61] dark:text-[#5eead4]">
                            {track.trackType}
                          </div>
                          <h5 className="text-base font-bold text-[#001428] dark:text-white leading-snug">
                            {track.title}
                          </h5>
                        </div>
                        <AffinityRing percentage={track.alignmentPercent} size={50} label="" />
                      </div>

                      <div className="text-xs text-[#43474d] dark:text-[#a8bdd6]">
                        {track.detailNote}
                      </div>

                      <button
                        type="button"
                        onClick={() => onNavigate(track.targetView)}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0f2942] dark:text-[#5eead4] hover:text-[#0d9488] transition-colors"
                      >
                        <Compass className="w-3.5 h-3.5" />
                        <span>
                          {language === 'en' ? 'Open Recommended Track' : 'استعراض المسار'}
                        </span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Counselor / Dashboard Shared App State Action Hooks */}
              <div className="pt-6 border-t border-[#eef2f6] dark:border-[#1e3550] space-y-4">
                {isSentToCounselor && (
                  <div
                    role="status"
                    className="rounded-xl bg-[#059669]/10 dark:bg-[#059669]/20 border border-[#059669]/30 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-2 text-sm font-bold text-[#006a61] dark:text-[#5eead4]">
                      <CheckCircle2 className="w-5 h-5 shrink-0" />
                      <span>{t.sections.assessments.sentToCounselorMsg}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onNavigate('counselors')}
                      className="px-4 py-2 rounded-lg bg-[#006a61] text-white text-xs font-bold shrink-0"
                    >
                      {language === 'en' ? 'Open Counselors Portal' : 'الانتقال لبوابة المرشدين'}
                    </button>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => onSendResultToCounselor(buildSavedRecord())}
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#d97706] hover:bg-[#b45309] text-white text-sm font-bold transition-colors shadow-[0_4px_14px_rgba(217,119,6,0.28)] whitespace-nowrap shrink-0"
                    >
                      <Send className="w-4 h-4" />
                      <span>{t.sections.assessments.sendToCounselorBtn}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        onSaveReportToDashboard(hollandCode, buildSavedRecord());
                        onNavigate('dashboard');
                      }}
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#0f2942] dark:bg-[#0d9488] hover:bg-[#1b3b5d] dark:hover:bg-[#006a61] text-white text-sm font-bold transition-colors whitespace-nowrap shrink-0"
                    >
                      <ClipboardCheck className="w-4 h-4" />
                      <span>{t.sections.assessments.saveAndGoDashboardBtn}</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-3">
                    {reportSaved && (
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#059669] dark:text-[#34d399]">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>{language === 'en' ? 'Saved in Hub' : 'محفوظ في لوحة المستفيد'}</span>
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => setViewMode('quiz')}
                      className="px-4 py-2.5 rounded-xl border border-[#dce4ee] dark:border-[#1e3550] text-xs font-bold text-[#43474d] dark:text-[#a8bdd6] hover:text-[#001428] dark:hover:text-white transition-colors"
                    >
                      {language === 'en' ? 'Modify Answers' : 'تعديل الإجابات'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
