import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateCareerMatch,
  calculateParentSupportScore,
  calculateReadinessPercent,
  computeRiasecScores,
  evaluateTrainingEligibility,
  filterKnowledgeResources,
  getHollandCode,
} from './riasec';
import {
  Career,
  DevelopmentStep,
  KnowledgeResourceItem,
  RiasecQuestion,
  TrainingProgram,
} from '../types/platform';

const sampleQuestions: RiasecQuestion[] = [
  { id: 'q1', dimension: 'I', prompt: 'تحليل البيانات', contextHint: '' },
  { id: 'q2', dimension: 'I', prompt: 'البحث العلمي', contextHint: '' },
  { id: 'q3', dimension: 'E', prompt: 'قيادة الفرق', contextHint: '' },
  { id: 'q4', dimension: 'C', prompt: 'تدقيق الجودة', contextHint: '' },
  { id: 'q5', dimension: 'R', prompt: 'تشغيل الأنظمة', contextHint: '' },
  { id: 'q6', dimension: 'S', prompt: 'توجيه الأفراد', contextHint: '' },
  { id: 'q7', dimension: 'A', prompt: 'تصميم الحلول', contextHint: '' },
];

test('computeRiasecScores scales Likert 1..5 averages to 20..100', () => {
  const scores = computeRiasecScores(
    { q1: 5, q2: 4, q3: 5, q4: 3, q5: 2, q6: 1, q7: 3 },
    sampleQuestions,
  );
  assert.equal(scores.I, 90);
  assert.equal(scores.E, 100);
  assert.equal(scores.C, 60);
  assert.equal(scores.R, 40);
  assert.equal(scores.S, 20);
  assert.equal(scores.A, 60);
});

test('getHollandCode sorts top three dimensions descending', () => {
  const { code, topThree } = getHollandCode({
    R: 50,
    I: 92,
    A: 45,
    S: 74,
    E: 88,
    C: 80,
  });
  assert.equal(code, 'I-E-C');
  assert.deepEqual(topThree, ['I', 'E', 'C']);
});

test('calculateCareerMatch prioritizes primary dimension overlap and stays bounded', () => {
  const mockCareer: Career = {
    id: 'c1',
    title: 'مهندس ذكاء اصطناعي',
    sector: 'التقنية والذكاء الاصطناعي',
    demandLevel: 'مرتفع جداً',
    qualification: 'بكالوريوس',
    salaryMin: 18000,
    salaryMax: 34000,
    growthRate: 34,
    riasecCode: 'I-R-C',
    primaryDimensions: ['I', 'R', 'C'],
    summary: '',
    dailyTasks: [],
    requiredSkills: [],
    certifications: [],
    openRolesCount: 120,
    relatedProgramIds: [],
  };

  const highMatch = calculateCareerMatch(mockCareer, { R: 88, I: 95, A: 40, S: 50, E: 60, C: 82 });
  const lowMatch = calculateCareerMatch(mockCareer, { R: 30, I: 30, A: 90, S: 90, E: 80, C: 30 });
  assert.ok(highMatch > lowMatch);
  assert.ok(highMatch <= 98);
  assert.ok(lowMatch >= 52);
});

test('evaluateTrainingEligibility grants 100% coverage for military transition and filters requirements', () => {
  const programs: TrainingProgram[] = [
    {
      id: 'p1',
      title: 'برنامج التحول القيادي وإدارة المشاريع للعسكريين',
      provider: 'الأكاديمية الوطنية',
      category: 'تأهيل العسكريين',
      studyMode: 'مدمج',
      durationWeeks: 12,
      startDate: '2026-12-15',
      seatsRemaining: 18,
      fundingStatus: 'مدعوم 100%',
      targetAudience: ['military'],
      minQualification: 'دبلوم',
      riasecFocus: ['E', 'C'],
      outcomes: [],
    },
    {
      id: 'p2',
      title: 'معسكر هندسة البيانات المتقدمة',
      provider: 'أكاديمية التقنية',
      category: 'معسكرات تقنية',
      studyMode: 'عن بُعد',
      durationWeeks: 16,
      startDate: '2027-01-05',
      seatsRemaining: 10,
      fundingStatus: 'مدعوم 100%',
      targetAudience: ['university'],
      minQualification: 'بكالوريوس',
      riasecFocus: ['I', 'C'],
      outcomes: [],
    },
  ];

  const militaryRes = evaluateTrainingEligibility(
    { education: 'ثانوية', status: 'عسكري متقاعد / منسرح', yearsExperience: 12, preferredSector: 'الكل' },
    programs,
  );
  assert.equal(militaryRes.supportCoveragePercent, 100);
  assert.ok(militaryRes.recommendedProgramIds.includes('p1'));
  assert.ok(!militaryRes.recommendedProgramIds.includes('p2'));
});

test('calculateReadinessPercent reflects completed IDP steps, assessment status, and enrolled programs', () => {
  const steps: DevelopmentStep[] = [
    { id: 's1', title: 'اختبار الميول', category: 'تقييم', dueDate: '', completed: true },
    { id: 's2', title: 'إتمام المعسكر', category: 'تأهيل', dueDate: '', completed: false },
  ];
  const initial = calculateReadinessPercent(steps, 0, false);
  const completedAll = calculateReadinessPercent(
    steps.map((s) => ({ ...s, completed: true })),
    2,
    true,
  );
  assert.equal(initial, Math.round(32.5 + 8));
  assert.equal(completedAll, 100);
});

test('filterKnowledgeResources filters by tab and search keyword', () => {
  const sampleItems: KnowledgeResourceItem[] = [
    {
      id: 'k1',
      tab: 'scholarships',
      title: 'برنامج الابتعاث للذكاء الاصطناعي',
      provider: 'وزارة التعليم',
      badge: 'منحة كاملة',
      levelOrFormat: 'بكالوريوس',
      durationOrDeadline: '2027',
      coverageOrCost: '100%',
      summary: 'دعم دراسة التقنيات الناشئة',
      highlights: ['تغطية الرسوم'],
      targetAudience: 'خريجو الثانوية',
    },
    {
      id: 'k2',
      tab: 'video',
      title: 'رحلة مهندس طاقة متجددة',
      provider: 'مرصد مسار',
      badge: 'فيديو إرشادي',
      levelOrFormat: 'مرئي',
      durationOrDeadline: '10 دقائق',
      coverageOrCost: 'مجاني',
      summary: 'تجربة ميدانية',
      highlights: ['مقابلة'],
      targetAudience: 'الجميع',
    },
  ];
  assert.equal(filterKnowledgeResources(sampleItems, 'scholarships', '').length, 1);
  assert.equal(filterKnowledgeResources(sampleItems, 'scholarships', 'طاقة').length, 0);
  assert.equal(filterKnowledgeResources(sampleItems, 'video', 'طاقة').length, 1);
});

test('calculateParentSupportScore calculates bounded percentage', () => {
  assert.equal(calculateParentSupportScore([], 4), 0);
  assert.equal(calculateParentSupportScore(['c1', 'c2'], 4), 50);
  assert.equal(calculateParentSupportScore(['c1', 'c2', 'c3', 'c4', 'c5'], 4), 100);
});
