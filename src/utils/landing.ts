import { AppView, AudienceSegment } from '../types/platform';
import { AppLanguage } from './preferences';

export type TargetGroupId =
  | 'students'
  | 'job_seekers'
  | 'university_students'
  | 'vocational_students'
  | 'military_transition';

export interface TargetAudienceGroup {
  id: TargetGroupId;
  mappedSegment: AudienceSegment;
  recommendedView: AppView;
  metricValue: string;
  ar: {
    label: string;
    metricLabel: string;
    summary: string;
    recommendedPath: string;
    ctaLabel: string;
  };
  en: {
    label: string;
    metricLabel: string;
    summary: string;
    recommendedPath: string;
    ctaLabel: string;
  };
}

export interface MethodologyStep {
  number: string;
  targetView: AppView;
  ar: {
    title: string;
    description: string;
    actionLabel: string;
  };
  en: {
    title: string;
    description: string;
    actionLabel: string;
  };
}

export const TARGET_AUDIENCE_GROUPS: TargetAudienceGroup[] = [
  {
    id: 'students',
    mappedSegment: 'high_school',
    recommendedView: 'assessments',
    metricValue: '48+',
    ar: {
      label: 'الطلبة',
      metricLabel: 'مساراً وتخصصاً موجهاً',
      summary: 'توجيه مبكر لطلبة التعليم العام لاكتشاف الميول الأكاديمية واختيار التخصص المستقبلي بثقة.',
      recommendedPath: 'مقياس الميول المبكر واستكشاف التخصصات الجامعية الواعدة',
      ctaLabel: 'ابدأ مقياس الطلبة',
    },
    en: {
      label: 'Students',
      metricLabel: 'Guided Pathways',
      summary: 'Early inclination discovery to help school students align strengths with future majors.',
      recommendedPath: 'Early RIASEC Discovery & High-Demand Academic Majors',
      ctaLabel: 'Start Student Assessment',
    },
  },
  {
    id: 'job_seekers',
    mappedSegment: 'professional',
    recommendedView: 'careers',
    metricValue: '1,450+',
    ar: {
      label: 'الباحثون عن عمل',
      metricLabel: 'فرصة ومؤشر طلب نشط',
      summary: 'تحديد الفجوات المهارية وربط الباحثين عن عمل بالمسارات التدريبية والوظيفية الأعلى نمواً.',
      recommendedPath: 'تحليل الجاهزية المهنية والربط المباشر ببرامج التوطين والتوظيف',
      ctaLabel: 'استكشف الفرص والمسارات',
    },
    en: {
      label: 'Job Seekers',
      metricLabel: 'Active Demand Roles',
      summary: 'Close skill gaps with market-aligned diagnostics and direct routes to hiring tracks.',
      recommendedPath: 'Readiness Diagnostics & Direct Employment Placement Tracks',
      ctaLabel: 'Explore Opportunities',
    },
  },
  {
    id: 'university_students',
    mappedSegment: 'university',
    recommendedView: 'training',
    metricValue: '84%',
    ar: {
      label: 'طلاب الجامعات',
      metricLabel: 'نسبة المواءمة مع السوق',
      summary: 'جسر عملي يحول المعرفة الأكاديمية إلى مهارات تطبيقية وشهادات احترافية مطلوبة.',
      recommendedPath: 'المعسكرات التخصصية وبرامج التمهير والتأهيل قبل التخرج',
      ctaLabel: 'تصفح برامج التأهيل',
    },
    en: {
      label: 'University Students',
      metricLabel: 'Market Alignment',
      summary: 'Bridge academic coursework with applied industry bootcamps and verified credentials.',
      recommendedPath: 'Specialized Tech Bootcamps & Pre-Graduation Apprenticeships',
      ctaLabel: 'Browse Qualification Tracks',
    },
  },
  {
    id: 'vocational_students',
    mappedSegment: 'university',
    recommendedView: 'resources',
    metricValue: '32',
    ar: {
      label: 'طلاب التدريب المهني',
      metricLabel: 'مساراً تقنياً وتطبيقياً',
      summary: 'تمكين متدربي المعاهد التقنية والمهنية بمسارات اعتماد مهني وتطوير وظيفي متدرج.',
      recommendedPath: 'الشهادات التقنية التطبيقية TVET ومسارات الترقّي المهني',
      ctaLabel: 'مسارات التدريب التقني',
    },
    en: {
      label: 'Vocational Training Students',
      metricLabel: 'Applied TVET Tracks',
      summary: 'Empower technical & vocational learners with recognized industry credentials and upward mobility.',
      recommendedPath: 'Applied TVET Certifications & Technical Advancement Tracks',
      ctaLabel: 'View TVET Pathways',
    },
  },
  {
    id: 'military_transition',
    mappedSegment: 'military',
    recommendedView: 'training',
    metricValue: '100%',
    ar: {
      label: 'المنتقلون من الحياة العسكرية إلى الحياة المدنية',
      metricLabel: 'تغطية لبرامج المعادلة والتأهيل',
      summary: 'معادلة الخبرات القيادية والميدانية العسكرية وتوجيهها لقطاعات اللوجستيات والأمن الصناعي والإدارة.',
      recommendedPath: 'برنامج معادلة الخبرات العسكرية والانتقال للقطاع المدني',
      ctaLabel: 'مسار الانتقال المدني',
    },
    en: {
      label: 'Military-to-Civilian Transition',
      metricLabel: 'Equivalency Coverage',
      summary: 'Translate military leadership and field experience into civilian logistics, safety, and operations roles.',
      recommendedPath: 'Military Experience Equivalency & Civilian Placement Track',
      ctaLabel: 'Start Transition Track',
    },
  },
];

export const METHODOLOGY_STEPS: MethodologyStep[] = [
  {
    number: '01',
    targetView: 'assessments',
    ar: {
      title: 'إجراء مقياس التوجيه المهني',
      description: 'إتمام مقياس التوجيه المهني المعتمد لتحديد بصمتك الأساسية وفق معايير قياس علمية دقيقة.',
      actionLabel: 'ابدأ المقياس الآن',
    },
    en: {
      title: 'Take the Career Guidance Assessment',
      description: 'Complete the validated career guidance scale to establish an accurate baseline profile.',
      actionLabel: 'Start Assessment',
    },
  },
  {
    number: '02',
    targetView: 'assessments',
    ar: {
      title: 'تحليل الميول والقيم والقدرات',
      description: 'قراءة شاملة لمحاور الميول المهنية والقيم الشخصية والقدرات التطبيقية ومواءمتها مع السوق.',
      actionLabel: 'معاينة التحليل',
    },
    en: {
      title: 'Analyze Inclinations, Values & Capabilities',
      description: 'Synthesize your interests, core work values, and practical aptitudes against live market demand.',
      actionLabel: 'Preview Analysis',
    },
  },
  {
    number: '03',
    targetView: 'counselors',
    ar: {
      title: 'جلسة وتوصيات المرشد المهني',
      description: 'لقاء إرشادي مع مرشد مهني معتمد لمراجعة النتائج واعتماد خطة تطوير فردية واضحة المعالم.',
      actionLabel: 'استعراض المرشدين',
    },
    en: {
      title: 'Career Counselor Session & Recommendations',
      description: 'Meet with a certified career counselor to review findings and finalize your development plan.',
      actionLabel: 'Meet Counselors',
    },
  },
  {
    number: '04',
    targetView: 'training',
    ar: {
      title: 'الربط بالمسار التعليمي أو التدريبي أو الوظيفي أو التمويلي',
      description: 'توجيه عملي نحو التخصص الأكاديمي، التدريب المؤهل، الفرص الوظيفية، أو برامج الدعم والتمويل.',
      actionLabel: 'استكشاف المسارات',
    },
    en: {
      title: 'Connect to Education, Training, Career, or Funding',
      description: 'Direct transition to academic majors, vocational training, employment openings, or funding support.',
      actionLabel: 'Explore Pathways',
    },
  },
];

export function getTargetAudienceGroup(
  id: TargetGroupId,
  language: AppLanguage,
): TargetAudienceGroup & { localized: TargetAudienceGroup['ar'] } {
  const group = TARGET_AUDIENCE_GROUPS.find((item) => item.id === id) ?? TARGET_AUDIENCE_GROUPS[0];
  return {
    ...group,
    localized: group[language],
  };
}

export function resolveDefaultTargetGroupForSegment(segment: AudienceSegment): TargetGroupId {
  switch (segment) {
    case 'high_school':
      return 'students';
    case 'university':
      return 'university_students';
    case 'military':
      return 'military_transition';
    case 'professional':
    case 'parents':
    default:
      return 'job_seekers';
  }
}
