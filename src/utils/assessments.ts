import { AppView, Career, RiasecKey, RiasecQuestion, RiasecScores } from '../types/platform';
import { getLocalizedCareer } from '../data/enCatalog';
import { AppLanguage } from './preferences';
import { calculateCareerMatch, getHollandCode, RIASEC_LABELS } from './riasec';

export type ScaleId =
  | 'riasec'
  | 'work_values'
  | 'academic_readiness'
  | 'military_transition'
  | 'tvet_applied';

export type ScaleCategory = 'all' | 'interests' | 'values' | 'academic' | 'transition';

export type ScaleStageFilter =
  | 'all'
  | 'students'
  | 'job_seekers'
  | 'university_students'
  | 'vocational_students'
  | 'military_transition';

export interface ScaleDefinition {
  id: ScaleId;
  category: Exclude<ScaleCategory, 'all'>;
  stages: Exclude<ScaleStageFilter, 'all'>[];
  questionCount: number;
  durationMinutes: number;
  ar: {
    title: string;
    categoryLabel: string;
    targetLabel: string;
    summary: string;
  };
  en: {
    title: string;
    categoryLabel: string;
    targetLabel: string;
    summary: string;
  };
}

export interface ScaleQuestionItem {
  id: string;
  axisKey: string;
  ar: {
    prompt: string;
    contextHint: string;
    axisLabel: string;
  };
  en: {
    prompt: string;
    contextHint: string;
    axisLabel: string;
  };
}

export interface RecommendedTrackMatch {
  title: string;
  trackType: string;
  alignmentPercent: number;
  detailNote: string;
  targetView: AppView;
}

export interface ScaleResultSummary {
  scaleId: ScaleId;
  scaleTitle: string;
  scoreCode: string;
  alignmentScore: number;
  profileLabel: string;
  summaryText: string;
  strengthHighlights: { label: string; score: number }[];
  recommendedTracks: RecommendedTrackMatch[];
  counselorBrief: string;
}

export interface SavedAssessmentRecord {
  scaleId: ScaleId;
  scaleTitle: string;
  scoreCode: string;
  alignmentScore: number;
  profileLabel: string;
  counselorBrief: string;
  savedAtLabel: string;
}

export const ASSESSMENT_SCALES: ScaleDefinition[] = [
  {
    id: 'riasec',
    category: 'interests',
    stages: [
      'students',
      'job_seekers',
      'university_students',
      'vocational_students',
      'military_transition',
    ],
    questionCount: 12,
    durationMinutes: 6,
    ar: {
      title: 'مقياس الميول المهنية المعتمد (هولاند RIASEC)',
      categoryLabel: 'الميول المهنية',
      targetLabel: 'جميع الفئات والمراحل',
      summary: 'يحدد بصمتك المهنية السداسية ويربط ميولك الفردية مباشرة بالتخصصات والمهن الأعلى توافقاً.',
    },
    en: {
      title: 'Validated Holland Career Interests Scale (RIASEC)',
      categoryLabel: 'Vocational Interests',
      targetLabel: 'All Audiences & Stages',
      summary: 'Maps your six-dimension career footprint and pairs inclinations directly with aligned occupations.',
    },
  },
  {
    id: 'work_values',
    category: 'values',
    stages: ['job_seekers', 'university_students', 'military_transition'],
    questionCount: 5,
    durationMinutes: 4,
    ar: {
      title: 'مقياس القيم والاعتبارات المهنية',
      categoryLabel: 'القيم والاعتبارات',
      targetLabel: 'الباحثون عن عمل · الجامعيون · المتحولون',
      summary: 'يقيس أولوياتك في بيئة العمل مثل الاستقرار الوظيفي، القيادة، الأثر المجتمعي، والمرونة التشغيلية.',
    },
    en: {
      title: 'Work Values & Career Considerations Scale',
      categoryLabel: 'Work Values',
      targetLabel: 'Job Seekers · University · Transition',
      summary: 'Measures core workplace priorities including stability, leadership autonomy, social impact, and flexibility.',
    },
  },
  {
    id: 'academic_readiness',
    category: 'academic',
    stages: ['students', 'university_students'],
    questionCount: 5,
    durationMinutes: 4,
    ar: {
      title: 'مقياس الجاهزية الأكاديمية واختيار التخصص',
      categoryLabel: 'الجاهزية الأكاديمية',
      targetLabel: 'الطلبة · طلاب الجامعات',
      summary: 'يقيّم مهارات التعلم الذاتي، الاستعداد للتخصصات التقنية والهندسية، والقدرة على التخطيط الدراسي.',
    },
    en: {
      title: 'Academic Readiness & Major Selection Scale',
      categoryLabel: 'Academic Readiness',
      targetLabel: 'Students · University Learners',
      summary: 'Evaluates self-directed study habits, STEM & analytical readiness, and structured academic planning.',
    },
  },
  {
    id: 'military_transition',
    category: 'transition',
    stages: ['military_transition', 'job_seekers'],
    questionCount: 5,
    durationMinutes: 5,
    ar: {
      title: 'مقياس جاهزية الانتقال من الحياة العسكرية إلى المدنية',
      categoryLabel: 'الانتقال المهني المدني',
      targetLabel: 'المنتقلون من العسكرية · الباحثون عن عمل',
      summary: 'يترجم خبرات القيادة الميدانية وإدارة الأزمات إلى مؤشر جاهزية لقطاعات اللوجستيات والأمن الصناعي.',
    },
    en: {
      title: 'Military-to-Civilian Career Transition Readiness',
      categoryLabel: 'Civilian Transition',
      targetLabel: 'Military Transition · Job Seekers',
      summary: 'Translates command, discipline, and operational safety experience into civilian logistics and safety readiness.',
    },
  },
  {
    id: 'tvet_applied',
    category: 'academic',
    stages: ['vocational_students', 'students', 'job_seekers'],
    questionCount: 5,
    durationMinutes: 4,
    ar: {
      title: 'مقياس المهارات التطبيقية والتدريب المهني (TVET)',
      categoryLabel: 'التأهيل المهني والتقني',
      targetLabel: 'طلاب التدريب المهني · الطلبة',
      summary: 'يقيس الجاهزية للمسارات التطبيقية في المعاهد التقنية، الصيانة المتقدمة، وسوق العمل الصناعي.',
    },
    en: {
      title: 'Applied Vocational & TVET Readiness Scale',
      categoryLabel: 'Vocational & TVET',
      targetLabel: 'Vocational Students · Youth',
      summary: 'Assesses hands-on technical aptitude, safety discipline, and readiness for certified TVET pathways.',
    },
  },
];

export const SCALE_STAGE_OPTIONS: { id: ScaleStageFilter; ar: string; en: string }[] = [
  { id: 'all', ar: 'جميع الفئات', en: 'All Audiences' },
  { id: 'students', ar: 'الطلبة', en: 'Students' },
  { id: 'job_seekers', ar: 'الباحثون عن عمل', en: 'Job Seekers' },
  { id: 'university_students', ar: 'طلاب الجامعات', en: 'University' },
  { id: 'vocational_students', ar: 'التدريب المهني', en: 'Vocational TVET' },
  { id: 'military_transition', ar: 'المنتقلون من العسكرية', en: 'Military Transition' },
];

export const SCALE_CATEGORY_OPTIONS: { id: ScaleCategory; ar: string; en: string }[] = [
  { id: 'all', ar: 'جميع المقاييس', en: 'All Scales' },
  { id: 'interests', ar: 'الميول المهنية', en: 'Career Interests' },
  { id: 'values', ar: 'القيم المهنية', en: 'Work Values' },
  { id: 'academic', ar: 'الجاهزية الأكاديمية والمهنية', en: 'Academic & TVET' },
  { id: 'transition', ar: 'الانتقال المدني', en: 'Civilian Transition' },
];

export const NON_RIASEC_QUESTIONS: Record<Exclude<ScaleId, 'riasec'>, ScaleQuestionItem[]> = {
  work_values: [
    {
      id: 'wv-1',
      axisKey: 'autonomy',
      ar: {
        prompt: 'أفضّل بيئة عمل تمنحني صلاحية اتخاذ القرار وقيادة المبادرات التشغيلية.',
        contextHint: 'الاستقلالية والقيادة',
        axisLabel: 'القيادة والاستقلالية',
      },
      en: {
        prompt: 'I prefer a workplace that gives me autonomy to make decisions and lead initiatives.',
        contextHint: 'Leadership & Autonomy',
        axisLabel: 'Autonomy & Leadership',
      },
    },
    {
      id: 'wv-2',
      axisKey: 'stability',
      ar: {
        prompt: 'يمثل الاستقرار الوظيفي ووضوح المسار الترقوي أولوية قصوى في اختياري للمهنة.',
        contextHint: 'الأمان الوظيفي والنمو',
        axisLabel: 'الاستقرار والوضوح المؤسسي',
      },
      en: {
        prompt: 'Long-term job stability and transparent progression tracks are top priorities for me.',
        contextHint: 'Stability & Growth',
        axisLabel: 'Career Stability',
      },
    },
    {
      id: 'wv-3',
      axisKey: 'innovation',
      ar: {
        prompt: 'أبحث عن مهام متجددة تتطلب حل مشكلات غير تقليدية وتبني أدوات رقمية حديثة.',
        contextHint: 'التطور التقني والابتكار',
        axisLabel: 'الابتكار والتعلم المستمر',
      },
      en: {
        prompt: 'I seek dynamic roles that involve non-routine problem solving and modern digital tools.',
        contextHint: 'Digital Innovation',
        axisLabel: 'Innovation & Growth',
      },
    },
    {
      id: 'wv-4',
      axisKey: 'impact',
      ar: {
        prompt: 'يزداد دافعي المهني عندما ألمس أثراً مباشراً لعملي على خدمة المجتمع أو المستفيدين.',
        contextHint: 'الأثر المجتمعي',
        axisLabel: 'الأثر والخدمة',
      },
      en: {
        prompt: 'My motivation increases when I see direct tangible impact on society and beneficiaries.',
        contextHint: 'Social Impact',
        axisLabel: 'Purpose & Impact',
      },
    },
    {
      id: 'wv-5',
      axisKey: 'balance',
      ar: {
        prompt: 'أقدّر المرونة التنظيمية وتوازن ساعات العمل مع التزاماتي الأسرية والشخصية.',
        contextHint: 'توازن الحياة والعمل',
        axisLabel: 'المرونة والتوازن',
      },
      en: {
        prompt: 'I value structured flexibility and sustainable balance between work and personal commitments.',
        contextHint: 'Work-Life Balance',
        axisLabel: 'Flexibility & Balance',
      },
    },
  ],
  academic_readiness: [
    {
      id: 'ar-1',
      axisKey: 'planning',
      ar: {
        prompt: 'أضع جدولاً واضحاً لمراجعة مقرراتي أو مشاريعي الدراسية وألتزم بمواعيد التسليم.',
        contextHint: 'إدارة الوقت الأكاديمي',
        axisLabel: 'التخطيط والانضباط الدراسي',
      },
      en: {
        prompt: 'I organize a structured study plan for coursework and consistently meet academic deadlines.',
        contextHint: 'Academic Time Management',
        axisLabel: 'Study Planning',
      },
    },
    {
      id: 'ar-2',
      axisKey: 'analytical',
      ar: {
        prompt: 'أستطيع فهم المفاهيم الكمية والمنطقية وتطبيقها لحل المسائل الجديدة بسهولة.',
        contextHint: 'الاستعداد الكمي والتحليلي',
        axisLabel: 'الكفاءة التحليلية والرقمية',
      },
      en: {
        prompt: 'I grasp quantitative and logical concepts well and apply them to unfamiliar problems.',
        contextHint: 'Quantitative Aptitude',
        axisLabel: 'Analytical Readiness',
      },
    },
    {
      id: 'ar-3',
      axisKey: 'self_study',
      ar: {
        prompt: 'أستخدم مصادر التعلم الذاتي والمنصات الرقمية لتعميق فهمي خارج قاعة الدراسة.',
        contextHint: 'التعلم المستقل',
        axisLabel: 'مهارات التعلم الذاتي',
      },
      en: {
        prompt: 'I proactively use online courses and reference guides to deepen understanding beyond lectures.',
        contextHint: 'Independent Learning',
        axisLabel: 'Self-Directed Learning',
      },
    },
    {
      id: 'ar-4',
      axisKey: 'major_fit',
      ar: {
        prompt: 'لدي تصور واضح عن التخصصات الجامعية المرتبطة بنمو سوق العمل حتى عام 2030.',
        contextHint: 'الوعي بسوق العمل',
        axisLabel: 'مواءمة التخصص والسوق',
      },
      en: {
        prompt: 'I understand which university majors align strongest with 2030 labor-market demand.',
        contextHint: 'Market Awareness',
        axisLabel: 'Major-to-Market Fit',
      },
    },
    {
      id: 'ar-5',
      axisKey: 'teamwork',
      ar: {
        prompt: 'أشارك بفاعلية في العروض التقديمية والمشاريع الجماعية وتبادل المعرفة مع الزملاء.',
        contextHint: 'التواصل الأكاديمي',
        axisLabel: 'التواصل والعمل الجماعي',
      },
      en: {
        prompt: 'I contribute effectively in group projects, presentations, and peer problem-solving.',
        contextHint: 'Academic Communication',
        axisLabel: 'Collaboration',
      },
    },
  ],
  military_transition: [
    {
      id: 'mt-1',
      axisKey: 'leadership',
      ar: {
        prompt: 'امتلكت خلال خدمتي خبرة في قيادة الفرق وتنفيذ المهام تحت ضغط الأزمات والمواقف الحرجة.',
        contextHint: 'القيادة وإدارة الأزمات',
        axisLabel: 'القيادة وإدارة الأزمات',
      },
      en: {
        prompt: 'During service, I led teams and executed mission-critical tasks under high-pressure conditions.',
        contextHint: 'Command & Crisis Response',
        axisLabel: 'Leadership & Crisis Ops',
      },
    },
    {
      id: 'mt-2',
      axisKey: 'operations',
      ar: {
        prompt: 'شاركت في تخطيط الإمدادات، الجاهزية اللوجستية، أو متابعة سلاسل التوريد والمعدات.',
        contextHint: 'العمليات واللوجستيات',
        axisLabel: 'سلاسل الإمداد والعمليات',
      },
      en: {
        prompt: 'I handled supply readiness, fleet logistics, or operational inventory coordination.',
        contextHint: 'Logistics & Operations',
        axisLabel: 'Supply Chain Operations',
      },
    },
    {
      id: 'mt-3',
      axisKey: 'safety',
      ar: {
        prompt: 'ألتزم بتطبيق بروتوكولات السلامة، فحص المخاطر الميدانية، وحماية المنشآت والأفراد.',
        contextHint: 'الأمن الصناعي والسلامة',
        axisLabel: 'الأمن والسلامة الصناعية',
      },
      en: {
        prompt: 'I strictly enforce safety protocols, field risk inspections, and facility security standards.',
        contextHint: 'Industrial Safety & Security',
        axisLabel: 'Industrial Safety',
      },
    },
    {
      id: 'mt-4',
      axisKey: 'equivalency',
      ar: {
        prompt: 'أرغب في معادلة خبراتي العسكرية بشهادة مدنية معتمدة (مثل PMP أو NEBOSH أو CSCP).',
        contextHint: 'معادلة الخبرات بالشهادات',
        axisLabel: 'الاعتماد والمعادلة المهنية',
      },
      en: {
        prompt: 'I am ready to equate my service track record with civilian credentials (PMP, NEBOSH, CSCP).',
        contextHint: 'Credential Equivalency',
        axisLabel: 'Civilian Credentialing',
      },
    },
    {
      id: 'mt-5',
      axisKey: 'digital',
      ar: {
        prompt: 'أجيد استخدام الأنظمة الرقمية والتقارير الإدارية وأستعد لتعلم برامج إدارة الموارد المؤسسية.',
        contextHint: 'التكيف الرقمي المؤسسي',
        axisLabel: 'الجاهزية الرقمية المدنية',
      },
      en: {
        prompt: 'I am comfortable with digital reporting tools and ready to adopt civilian enterprise platforms.',
        contextHint: 'Digital Adaptation',
        axisLabel: 'Enterprise Readiness',
      },
    },
  ],
  tvet_applied: [
    {
      id: 'tv-1',
      axisKey: 'hands_on',
      ar: {
        prompt: 'أفضّل التدريب العملي في الورش والمعامل التطبيقية على الدراسة النظرية المجردة.',
        contextHint: 'التطبيق الميداني والمهني',
        axisLabel: 'المهارة التطبيقية المباشرة',
      },
      en: {
        prompt: 'I learn fastest through hands-on workshops, labs, and practical equipment operation.',
        contextHint: 'Practical Lab Execution',
        axisLabel: 'Hands-on Execution',
      },
    },
    {
      id: 'tv-2',
      axisKey: 'diagnostics',
      ar: {
        prompt: 'أستمتع بتتبع الأعطال الفنية، صيانة الأنظمة الذكية، ورفع كفاءة التشغيل.',
        contextHint: 'التشخيص والصيانة التقنية',
        axisLabel: 'التشخيص الفني والصيانة',
      },
      en: {
        prompt: 'I enjoy troubleshooting technical faults, maintaining smart equipment, and optimizing uptime.',
        contextHint: 'Technical Diagnostics',
        axisLabel: 'Systems Diagnostics',
      },
    },
    {
      id: 'tv-3',
      axisKey: 'standards',
      ar: {
        prompt: 'أحرص على قراءة أدلة التشغيل الفنية واتباع معايير الجودة والسلامة بدقة متناهية.',
        contextHint: 'الجودة والسلامة المهنية',
        axisLabel: 'معايير الجودة والسلامة',
      },
      en: {
        prompt: 'I follow technical manuals, quality checklists, and occupational safety rules carefully.',
        contextHint: 'Quality & Safety Standards',
        axisLabel: 'Standards & Compliance',
      },
    },
    {
      id: 'tv-4',
      axisKey: 'certification',
      ar: {
        prompt: 'أسعى للحصول على رخص مهنية معتمدة أو دبلوم تطبيقي يسرّع دخولي لسوق العمل.',
        contextHint: 'الاعتماد المهني السريع',
        axisLabel: 'الاعتماد التطبيقي السريع',
      },
      en: {
        prompt: 'I aim to earn accredited technical licenses or an applied diploma for fast job entry.',
        contextHint: 'Applied Licensing',
        axisLabel: 'TVET Licensing Readiness',
      },
    },
    {
      id: 'tv-5',
      axisKey: 'adaptability',
      ar: {
        prompt: 'أتأقلم بمرونة مع الأدوات التقنية الحديثة مثل أنظمة الطاقة النظيفة والأتمتة الصناعية.',
        contextHint: 'التقنيات الصناعية الحديثة',
        axisLabel: 'مواكبة التقنيات الحديثة',
      },
      en: {
        prompt: 'I adapt readily to modern industrial technologies such as clean energy and automation.',
        contextHint: 'Modern Industrial Tech',
        axisLabel: 'Tech Adaptability',
      },
    },
  ],
};

export function filterAssessmentScales(
  scales: ScaleDefinition[],
  stageFilter: ScaleStageFilter,
  categoryFilter: ScaleCategory,
): ScaleDefinition[] {
  return scales.filter((scale) => {
    if (categoryFilter !== 'all' && scale.category !== categoryFilter) return false;
    if (stageFilter !== 'all' && !scale.stages.includes(stageFilter)) return false;
    return true;
  });
}

export function getSampleAnswersForScale(
  scaleId: ScaleId,
  riasecQuestions: RiasecQuestion[],
): Record<string, number> {
  const sample: Record<string, number> = {};
  if (scaleId === 'riasec') {
    riasecQuestions.forEach((q) => {
      sample[q.id] = q.dimension === 'I' || q.dimension === 'R' ? 5 : q.dimension === 'E' ? 4 : 3;
    });
    return sample;
  }
  const questions = NON_RIASEC_QUESTIONS[scaleId];
  questions.forEach((q, idx) => {
    sample[q.id] = idx % 2 === 0 ? 5 : 4;
  });
  return sample;
}

export function evaluateScaleResult(
  scaleId: ScaleId,
  scaleAnswers: Record<string, number>,
  riasecScores: RiasecScores,
  careers: Career[],
  language: AppLanguage,
): ScaleResultSummary {
  const def = ASSESSMENT_SCALES.find((s) => s.id === scaleId) ?? ASSESSMENT_SCALES[0];
  const scaleTitle = def[language].title;

  if (scaleId === 'riasec') {
    const { code, topThree } = getHollandCode(riasecScores);
    const ranked = [...careers]
      .map((c) => ({ career: c, match: calculateCareerMatch(c, riasecScores) }))
      .sort((a, b) => b.match - a.match)
      .slice(0, 3);

    const avgTop = Math.round(
      topThree.reduce((sum, key) => sum + riasecScores[key], 0) / topThree.length,
    );

    const highlights = topThree.map((key) => ({
      label: language === 'ar' ? `${RIASEC_LABELS[key].ar} (${key})` : `${RIASEC_LABELS[key].en} (${key})`,
      score: riasecScores[key],
    }));

    return {
      scaleId,
      scaleTitle,
      scoreCode: code,
      alignmentScore: Math.max(60, Math.min(98, avgTop)),
      profileLabel:
        language === 'ar'
          ? `نمط هولاند ${code} · أعلى توافق مهني`
          : `Holland Code ${code} · Top Career Profile`,
      summaryText:
        language === 'ar'
          ? `تُظهر إجاباتك تركيزاً قيادياً وتحليلياً في محاور (${code})، ما يفتح مسارات قوية في التقنية والعمليات الحديثة.`
          : `Your responses highlight strong ${code} inclinations aligned with high-demand technology and operations pathways.`,
      strengthHighlights: highlights,
      recommendedTracks: ranked.map(({ career, match }) => {
        const loc = getLocalizedCareer(career, language);
        return {
          title: loc.title,
          trackType:
            language === 'ar' ? `مسار مهني · ${loc.sector}` : `Career Track · ${loc.sector}`,
          alignmentPercent: match,
          detailNote:
            language === 'ar'
              ? `متوسط الراتب ${career.salaryMin.toLocaleString('en-US')} - ${career.salaryMax.toLocaleString('en-US')} ر.س`
              : `Est. salary ${career.salaryMin.toLocaleString('en-US')} - ${career.salaryMax.toLocaleString('en-US')} SAR`,
          targetView: 'careers',
        };
      }),
      counselorBrief:
        language === 'ar'
          ? `نتيجة مقياس هولاند (${code}) بنسبة توافق ${avgTop}% — يوصى بمراجعة التخصصات المرتبطة وربطها ببرنامج تأهيل.`
          : `RIASEC profile (${code}) with ${avgTop}% alignment — recommended for counselor pathway alignment review.`,
    };
  }

  const questions = NON_RIASEC_QUESTIONS[scaleId];
  const answeredValues = questions.map((q) => {
    const raw = scaleAnswers[q.id];
    return typeof raw === 'number' && raw >= 1 && raw <= 5 ? raw : 3;
  });
  const avgRaw =
    answeredValues.reduce((acc, v) => acc + v, 0) / Math.max(1, answeredValues.length);
  const alignmentScore = Math.max(45, Math.min(98, Math.round(avgRaw * 20)));

  const highlights = questions
    .map((q, idx) => ({
      label: q[language].axisLabel,
      score: Math.round(answeredValues[idx] * 20),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  if (scaleId === 'work_values') {
    return {
      scaleId,
      scaleTitle,
      scoreCode: `${alignmentScore}%`,
      alignmentScore,
      profileLabel:
        language === 'ar'
          ? 'قيم قيادية واستقرار مؤسسي عالٍ'
          : 'Leadership & Institutional Stability Values',
      summaryText:
        language === 'ar'
          ? 'تمنح أولوية عالية للاستقرار المؤسسي وتطوير المهارات مع أثر عملي واضح في بيئات العمل المنظمة.'
          : 'You prioritize institutional stability, continuous digital growth, and meaningful operational impact.',
      strengthHighlights: highlights,
      recommendedTracks: [
        {
          title:
            language === 'ar'
              ? 'إدارة مشاريع التحول والعمليات المؤسسية'
              : 'Enterprise Transformation & Operations Management',
          trackType: language === 'ar' ? 'مسار وظيفي قيادي' : 'Leadership Career Track',
          alignmentPercent: Math.min(97, alignmentScore + 3),
          detailNote:
            language === 'ar'
              ? 'بيئة منظمة · نمو مستمر وحوكمة واضحة'
              : 'Structured governance · steady upward mobility',
          targetView: 'careers',
        },
        {
          title:
            language === 'ar'
              ? 'شهادات القيادة والحوكمة التنفيذية المدعومة'
              : 'Funded Executive Governance & PMP Credentials',
          trackType: language === 'ar' ? 'مسار تدريبي مدعوم' : 'Funded Training Track',
          alignmentPercent: Math.max(76, alignmentScore - 2),
          detailNote:
            language === 'ar'
              ? 'تغطية دعم تدريبي تصل إلى 85% - 100%'
              : 'Up to 85% - 100% training subsidy coverage',
          targetView: 'training',
        },
        {
          title:
            language === 'ar'
              ? 'جلسة مواءمة القيم المهنية مع العروض الوظيفية'
              : 'Values-to-Offer Alignment Advisory Session',
          trackType: language === 'ar' ? 'إرشاد مهني متخصص' : '1-on-1 Advisory',
          alignmentPercent: Math.max(78, alignmentScore),
          detailNote:
            language === 'ar' ? 'جلسة فردية 45 دقيقة مع مستشار' : '45-min certified counselor review',
          targetView: 'counselors',
        },
      ],
      counselorBrief:
        language === 'ar'
          ? `مقياس القيم المهنية (${alignmentScore}%) — أولوية في ${highlights[0]?.label ?? 'الاستقرار والتطوير'}.`
          : `Work Values Scale (${alignmentScore}%) — top priority in ${highlights[0]?.label ?? 'Growth & Stability'}.`,
    };
  }

  if (scaleId === 'academic_readiness') {
    return {
      scaleId,
      scaleTitle,
      scoreCode: `${alignmentScore}%`,
      alignmentScore,
      profileLabel:
        language === 'ar'
          ? 'جاهزية عالية للتخصصات الهندسية والرقمية'
          : 'Strong STEM & Digital Major Readiness',
      summaryText:
        language === 'ar'
          ? 'تظهر نتائجك انضباطاً دراسياً وقدرة تحليلية تؤهلك للتخصصات التقنية والهندسية وبرامج المنح.'
          : 'Your profile demonstrates analytical discipline suited for engineering, AI, and scholarship tracks.',
      strengthHighlights: highlights,
      recommendedTracks: [
        {
          title:
            language === 'ar'
              ? 'بكالوريوس علوم البيانات والذكاء الاصطناعي'
              : 'B.Sc. in Data Science & Artificial Intelligence',
          trackType: language === 'ar' ? 'مسار أكاديمي جامعي' : 'University Major Track',
          alignmentPercent: Math.min(97, alignmentScore + 2),
          detailNote:
            language === 'ar' ? 'نمو طلب سنوي +38% حتى 2030' : '+38% annual sector demand through 2030',
          targetView: 'careers',
        },
        {
          title:
            language === 'ar'
              ? 'دليل المنح الدراسية والتأهيل الجامعي المبكر'
              : 'National Scholarships & Academic Prep Hub',
          trackType: language === 'ar' ? 'مسار منح وتمويل تعليمي' : 'Scholarship & Funding Hub',
          alignmentPercent: Math.max(80, alignmentScore - 1),
          detailNote:
            language === 'ar' ? 'منح داخلية وخارجية متاحة للتقديم' : 'Domestic & international scholarship tracks',
          targetView: 'resources',
        },
        {
          title:
            language === 'ar'
              ? 'معسكر التأسيس البرمجي للطلبة والخريجين'
              : 'Applied Coding Bootcamp for Students',
          trackType: language === 'ar' ? 'مسار تأهيل مساند' : 'Preparatory Bootcamp',
          alignmentPercent: Math.max(76, alignmentScore - 4),
          detailNote:
            language === 'ar' ? 'دعم حكومي بنسبة 90%' : '90% student training coverage',
          targetView: 'training',
        },
      ],
      counselorBrief:
        language === 'ar'
          ? `مقياس الجاهزية الأكاديمية (${alignmentScore}%) — يوصى بتحديد التخصص الجامعي والمنح المناسبة.`
          : `Academic Readiness (${alignmentScore}%) — advised to finalize university major and scholarship plan.`,
    };
  }

  if (scaleId === 'military_transition') {
    return {
      scaleId,
      scaleTitle,
      scoreCode: `${alignmentScore}%`,
      alignmentScore,
      profileLabel:
        language === 'ar'
          ? 'كفاءة قيادية وميدانية مؤهلة للقطاع المدني'
          : 'Verified Field Leadership Ready for Civilian Placement',
      summaryText:
        language === 'ar'
          ? 'تمنحك خبرتك القيادية والانضباطية أفضلية مباشرة في وظائف إدارة سلاسل الإمداد والأمن الصناعي وإدارة الأزمات.'
          : 'Your field command and safety discipline give you a strong advantage in logistics, industrial safety, and operations.',
      strengthHighlights: highlights,
      recommendedTracks: [
        {
          title:
            language === 'ar'
              ? 'مسار معادلة الخبرات العسكرية والعمليات اللوجستية'
              : 'Military Equivalency & Supply Chain Operations Track',
          trackType: language === 'ar' ? 'برنامج تأهيل ممول 100%' : '100% Funded Transition Track',
          alignmentPercent: Math.min(98, alignmentScore + 4),
          detailNote:
            language === 'ar' ? 'تغطية شاملة لشهادات CSCP و NEBOSH' : 'Full coverage for CSCP & NEBOSH credentials',
          targetView: 'training',
        },
        {
          title:
            language === 'ar'
              ? 'مدير عمليات سلاسل الإمداد / مسؤول الأمن الصناعي'
              : 'Supply Chain Operations / Industrial Safety Lead',
          trackType: language === 'ar' ? 'مسار توظيف مدني مباشر' : 'Civilian Career Placement',
          alignmentPercent: Math.max(82, alignmentScore),
          detailNote:
            language === 'ar' ? '545+ فرصة شاغرة حالياً لدى الشركاء' : '545+ open roles with partner employers',
          targetView: 'careers',
        },
        {
          title:
            language === 'ar'
              ? 'استشارة تحويل السيرة العسكرية إلى سيرة تنفيذية مدنية'
              : 'Military-to-Civilian Executive Resume Advisory',
          trackType: language === 'ar' ? 'جلسة مرشد انتقال مهني' : 'Transition Counselor Session',
          alignmentPercent: Math.max(80, alignmentScore - 2),
          detailNote:
            language === 'ar' ? 'بإشراف مرشد متخصص في التحول المدني' : 'Led by certified transition specialists',
          targetView: 'counselors',
        },
      ],
      counselorBrief:
        language === 'ar'
          ? `جاهزية الانتقال من العسكرية للمدنية (${alignmentScore}%) — مرشح لمسار المعادلة 100% واللوجستيات والأمن الصناعي.`
          : `Military Transition Readiness (${alignmentScore}%) — eligible for 100% credential equivalency in logistics & safety.`,
    };
  }

  // tvet_applied
  return {
    scaleId,
    scaleTitle,
    scoreCode: `${alignmentScore}%`,
    alignmentScore,
    profileLabel:
      language === 'ar'
        ? 'استعداد تطبيقي قوي للمسارات التقنية والصناعية'
        : 'Strong Applied Aptitude for Technical & TVET Tracks',
    summaryText:
      language === 'ar'
        ? 'يميزك التعلم العملي والقدرة على تشخيص الأنظمة الفنية، ما يؤهلك لبرامج الدبلوم التطبيقي والشهادات التقنية.'
        : 'Your hands-on execution and systems diagnostics fit applied technical diplomas and industry licensing.',
    strengthHighlights: highlights,
    recommendedTracks: [
      {
        title:
          language === 'ar'
            ? 'دبلوم أنظمة الطاقة المتجددة والصيانة الصناعية'
            : 'Applied Renewable Energy & Industrial Maintenance Diploma',
        trackType: language === 'ar' ? 'مسار تدريب تقني TVET' : 'TVET Applied Track',
        alignmentPercent: Math.min(97, alignmentScore + 3),
        detailNote:
          language === 'ar' ? 'تأهيل عملي منتهي بالاعتماد المهني' : 'Hands-on training with industry licensing',
        targetView: 'resources',
      },
      {
        title:
          language === 'ar'
            ? 'مسؤول الأمن الصناعي وإدارة الأزمات / فني شبكات ذكية'
            : 'Industrial Safety & Smart Grid Operations Specialist',
        trackType: language === 'ar' ? 'مسار مهني تطبيقي' : 'Applied Career Track',
        alignmentPercent: Math.max(79, alignmentScore),
        detailNote:
          language === 'ar' ? 'توظيف مباشر في المشاريع الصناعية' : 'Direct placement across industrial sites',
        targetView: 'careers',
      },
      {
        title:
          language === 'ar'
            ? 'حاسبة الدعم والتمويل لبرامج التدريب التقني'
            : 'Training Subsidy & TVET Funding Eligibility',
          trackType: language === 'ar' ? 'دعم وتمويل تدريبي' : 'Training Funding Support',
          alignmentPercent: Math.max(78, alignmentScore - 2),
          detailNote:
            language === 'ar' ? 'تحقق من نسبة التغطية والدعم المتاحة' : 'Verify public funding & stipend coverage',
          targetView: 'training',
        },
      ],
    counselorBrief:
      language === 'ar'
        ? `مقياس المهارات التطبيقية TVET (${alignmentScore}%) — جاهز للربط بالمسارات التقنية والشهادات الصناعية.`
        : `Applied TVET Scale (${alignmentScore}%) — ready for technical diploma & industry licensing pathways.`,
  };
}
