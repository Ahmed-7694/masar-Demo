import {
  Career,
  DevelopmentStep,
  EligibilityInput,
  EligibilityResult,
  KnowledgeResourceItem,
  KnowledgeResourceTab,
  RiasecKey,
  RiasecQuestion,
  RiasecScores,
  TrainingProgram,
} from '../types/platform';

export const RIASEC_LABELS: Record<RiasecKey, { ar: string; en: string; description: string }> = {
  R: {
    ar: 'العملي / الواقعي',
    en: 'Realistic',
    description: 'تفضيل العمل الميداني، الأنظمة الهندسية، التقنيات التطبيقية، وبناء الحلول الملموسة.',
  },
  I: {
    ar: 'الاستقصائي / التحليلي',
    en: 'Investigative',
    description: 'شغف البحث العلمي، تحليل البيانات، حل المشكلات المعقدة، والاستدلال المنطقي.',
  },
  A: {
    ar: 'الإبداعي / الفني',
    en: 'Artistic',
    description: 'الابتكار التصميمي، صياغة التجارب البصرية، التفكير غير التقليدي، وإنتاج المحتوى.',
  },
  S: {
    ar: 'الاجتماعي / الإرشادي',
    en: 'Social',
    description: 'تمكين الآخرين، التعليم والتدريب، الاستشارات البشرية، والعمل الجماعي المؤثر.',
  },
  E: {
    ar: 'القيادي / الريادي',
    en: 'Enterprising',
    description: 'إدارة المشاريع، قيادة الفرق، اتخاذ القرارات الاستراتيجية، وتطوير الأعمال.',
  },
  C: {
    ar: 'التنظيمي / المنهجي',
    en: 'Conventional',
    description: 'الحوكمة، الدقة الرقمية، إدارة الجودة، الامتثال المؤسسي، وتنظيم العمليات.',
  },
};

const ALL_KEYS: RiasecKey[] = ['R', 'I', 'A', 'S', 'E', 'C'];

/**
 * Computes normalized 0-100 scores for each RIASEC dimension from a map of questionId -> rating (1..5).
 */
export function computeRiasecScores(
  answers: Record<string, number>,
  questions: RiasecQuestion[],
): RiasecScores {
  const sums: Record<RiasecKey, number> = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };
  const counts: Record<RiasecKey, number> = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };

  for (const q of questions) {
    const val = answers[q.id];
    if (typeof val === 'number' && val >= 1 && val <= 5) {
      sums[q.dimension] += val;
      counts[q.dimension] += 1;
    }
  }

  const result: RiasecScores = { R: 35, I: 35, A: 35, S: 35, E: 35, C: 35 };
  for (const key of ALL_KEYS) {
    if (counts[key] > 0) {
      // Scale 1..5 average into 20..100 score
      const avg = sums[key] / counts[key];
      result[key] = Math.round(avg * 20);
    }
  }
  return result;
}

/**
 * Returns the top 3 RIASEC dimension keys sorted descending (e.g. "I-E-C").
 */
export function getHollandCode(scores: RiasecScores): { code: string; topThree: RiasecKey[] } {
  const sorted = [...ALL_KEYS].sort((a, b) => scores[b] - scores[a]);
  const topThree = sorted.slice(0, 3);
  return {
    code: topThree.join('-'),
    topThree,
  };
}

/**
 * Calculates a deterministic 55-98% career match score based on overlap between user RIASEC scores and career dimensions.
 */
export function calculateCareerMatch(career: Career, scores: RiasecScores): number {
  if (!career.primaryDimensions.length) return 75;
  const weights = [0.5, 0.32, 0.18];
  let weightedSum = 0;
  let totalWeight = 0;

  career.primaryDimensions.forEach((dim, idx) => {
    const w = weights[idx] ?? 0.15;
    weightedSum += (scores[dim] ?? 50) * w;
    totalWeight += w;
  });

  const raw = totalWeight > 0 ? weightedSum / totalWeight : 70;
  const demandBonus = career.demandLevel === 'مرتفع جداً' ? 4 : career.demandLevel === 'متنامي' ? 2 : 0;
  return Math.max(52, Math.min(98, Math.round(raw + demandBonus)));
}

import { getLocalizedProgram, getLocalizedResource } from '../data/enCatalog';
import { AppLanguage } from './preferences';

/**
 * Evaluates beneficiary eligibility for national training support and matches programs.
 */
export function evaluateTrainingEligibility(
  input: EligibilityInput,
  programs: TrainingProgram[],
  language: AppLanguage = 'ar',
): EligibilityResult {
  let supportCoveragePercent = 75;
  let tierLabel =
    language === 'en'
      ? 'Partial Skills Development Subsidy'
      : 'دعم جزئي لتطوير المهارات';
  const notes: string[] = [];

  if (input.status === 'عسكري متقاعد / منسرح') {
    supportCoveragePercent = 100;
    tierLabel =
      language === 'en'
        ? 'Priority Localization & Civilian Transition (100% Coverage)'
        : 'أولوية التوطين والتحول المهني (تغطية 100%)';
    notes.push(
      language === 'en'
        ? 'Eligible for full-funding military equivalency and specialized transition tracks.'
        : 'مؤهل لمسارات معادلة الخبرات العسكرية والتأهيل التخصصي الممول بالكامل.',
    );
  } else if (input.status === 'باحث عن عمل') {
    supportCoveragePercent = 100;
    tierLabel =
      language === 'en'
        ? 'Full Job-Seeker Training Grant (100% Coverage)'
        : 'دعم كامل للباحثين عن عمل (تغطية 100%)';
    notes.push(
      language === 'en'
        ? 'Includes a monthly training stipend for accredited in-person and hybrid cohorts.'
        : 'يشمل الدعم مكافأة تدريب شهرية للبرامج الحضورية والمدمجة المعتمدة.',
    );
  } else if (input.status === 'طالب') {
    supportCoveragePercent = 90;
    tierLabel =
      language === 'en'
        ? 'Student Career-Readiness Grant (90% Coverage)'
        : 'منحة تأهيل مساند للطلاب (تغطية 90%)';
    notes.push(
      language === 'en'
        ? 'Eligible for evening bootcamps and flexible professional credentials.'
        : 'متاح الالتحاق بالمعسكرات المسائية والشهادات الاحترافية المرنة.',
    );
  } else {
    supportCoveragePercent = input.yearsExperience >= 5 ? 80 : 85;
    tierLabel =
      language === 'en' ? 'Working Professional Upskilling Track' : 'مسار رفع الكفاءة للموظفين';
    notes.push(
      language === 'en'
        ? 'Flexible online programs designed around standard full-time work schedules.'
        : 'برامج مرنة عن بُعد متوافقة مع ساعات العمل الرسمية.',
    );
  }

  if (input.education === 'بكالوريوس' || input.education === 'ماجستير') {
    notes.push(
      language === 'en'
        ? 'Academic degree grants direct entry into advanced bootcamps and executive diplomas.'
        : 'المؤهل الأكاديمي يتيح القبول المباشر في المسارات المتقدمة والدبلومات التنفيذية.',
    );
  } else {
    notes.push(
      language === 'en'
        ? 'Foundational and applied pathways available toward high-demand industry credentials.'
        : 'تتوفر مسارات تأسيسية وتطبيقية مؤهلة للشهادات المهنية المطلوبة.',
    );
  }

  const matched = programs.filter((p) => {
    const loc = getLocalizedProgram(p, language);
    if (input.status === 'عسكري متقاعد / منسرح' && p.category === 'تأهيل العسكريين') return true;
    if (
      input.preferredSector !== 'الكل' &&
      (p.title.includes(input.preferredSector) || loc.title.includes(input.preferredSector))
    ) {
      return true;
    }
    if (input.education === 'ثانوية' && p.minQualification === 'بكالوريوس') return false;
    return true;
  });

  return {
    eligible: true,
    supportCoveragePercent,
    tierLabel,
    notes,
    recommendedProgramIds: matched.slice(0, 4).map((p) => p.id),
  };
}

/**
 * Calculates overall readiness percentage for the Beneficiary Dashboard IDP.
 */
export function calculateReadinessPercent(
  steps: DevelopmentStep[],
  enrolledProgramsCount: number,
  assessmentCompleted: boolean,
): number {
  const completedSteps = steps.filter((s) => s.completed).length;
  const stepRatio = steps.length > 0 ? completedSteps / steps.length : 0;
  const baseFromSteps = stepRatio * 65;
  const assessmentBonus = assessmentCompleted ? 20 : 8;
  const trainingBonus = Math.min(15, enrolledProgramsCount * 7.5);
  return Math.min(100, Math.round(baseFromSteps + assessmentBonus + trainingBonus));
}

/**
 * Filters knowledge resource items by active tab and optional search query.
 */
export function filterKnowledgeResources(
  items: KnowledgeResourceItem[],
  tab: KnowledgeResourceTab,
  query: string,
  language: AppLanguage = 'ar',
): KnowledgeResourceItem[] {
  const q = query.trim().toLowerCase();
  return items.filter((item) => {
    if (item.tab !== tab) return false;
    if (!q) return true;
    const loc = getLocalizedResource(item, language);
    const haystack = `${item.title} ${item.provider} ${item.badge} ${item.summary} ${item.highlights.join(' ')} ${loc.title} ${loc.provider} ${loc.badge} ${loc.summary} ${loc.highlights.join(' ')}`.toLowerCase();
    return haystack.includes(q);
  });
}

/**
 * Computes family career-support readiness percentage from completed parent checklist items.
 */
export function calculateParentSupportScore(completedChecks: string[], totalChecks: number): number {
  if (totalChecks <= 0) return 0;
  const clamped = Math.min(totalChecks, Math.max(0, completedChecks.length));
  return Math.round((clamped / totalChecks) * 100);
}
