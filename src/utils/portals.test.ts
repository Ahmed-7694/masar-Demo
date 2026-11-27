import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computePartnerMetrics,
  createCounselorRecommendation,
  createParentConsultationRequest,
  createPartnerOpportunityRecord,
  filterBeneficiaryCases,
  filterPartnerOpportunities,
  updateSessionStatusInList,
} from './portals';
import { BeneficiaryCase, BookedSession, PartnerCandidate, PartnerOpportunity } from '../types/platform';

const SAMPLE_CASES: BeneficiaryCase[] = [
  {
    id: 'bc-1',
    name: 'فيصل العتيبي',
    stageKey: 'student',
    stageLabel: 'طالب ثانوي',
    stageLabelEn: 'High School Student',
    assessmentScale: 'مقياس هولاند RIASEC',
    hollandCode: 'I-R-C',
    readinessScore: 76,
    targetTrack: 'هندسة البيانات',
    lastActivity: 'اليوم',
    summaryNote: 'ميول علمية وتطبيقية مرتفعة.',
  },
  {
    id: 'bc-2',
    name: 'سلمان الحربي',
    stageKey: 'military_transition',
    stageLabel: 'منتقل من العسكرية',
    stageLabelEn: 'Military Transition',
    assessmentScale: 'مقياس جاهزية الانتقال المدني',
    hollandCode: 'E-C-R',
    readinessScore: 88,
    targetTrack: 'سلاسل الإمداد والأمن الصناعي',
    lastActivity: 'أمس',
    summaryNote: 'خبرة قيادية 14 عاماً.',
  },
];

test('filterBeneficiaryCases filters by stageKey and search query', () => {
  assert.equal(filterBeneficiaryCases(SAMPLE_CASES, 'all', '').length, 2);
  const milOnly = filterBeneficiaryCases(SAMPLE_CASES, 'military_transition', '');
  assert.equal(milOnly.length, 1);
  assert.equal(milOnly[0].id, 'bc-2');

  const queryMatch = filterBeneficiaryCases(SAMPLE_CASES, 'all', 'سلاسل');
  assert.equal(queryMatch.length, 1);
  assert.equal(queryMatch[0].name, 'سلمان الحربي');
});

test('createCounselorRecommendation validates required fields and builds record', () => {
  const invalid = createCounselorRecommendation({
    beneficiaryId: 'bc-1',
    beneficiaryName: 'فيصل العتيبي',
    counselorName: 'د. عبدالعزيز السبيعي',
    targetTrack: 'معسكر الذكاء الاصطناعي',
    note: 'قصير',
    priority: 'قياسي',
    addedToIdp: true,
  });
  assert.equal(invalid.ok, false);

  const valid = createCounselorRecommendation({
    beneficiaryId: 'bc-2',
    beneficiaryName: 'سلمان الحربي',
    counselorName: 'اللواء م. طارق الغامدي',
    targetTrack: 'برنامج التحول المهني: سلاسل الإمداد',
    note: 'يوصى بالالتحاق ببرنامج معادلة الخبرات اللوجستية قبل نهاية الشهر.',
    priority: 'عاجل',
    addedToIdp: true,
  });
  assert.equal(valid.ok, true);
  if (valid.ok) {
    assert.equal(valid.value.priority, 'عاجل');
    assert.equal(valid.value.addedToIdp, true);
    assert.equal(valid.value.acknowledged, false);
  }
});

test('updateSessionStatusInList transitions targeted session status only', () => {
  const sessions: BookedSession[] = [
    {
      id: 's1',
      counselorId: 'c1',
      counselorName: 'د. سبيعي',
      counselorTitle: 'مستشار',
      dateLabel: 'اليوم',
      timeSlot: '04:00 م',
      sessionType: 'جلسة مرئية عن بُعد',
      topic: 'مراجعة المسار',
      status: 'مؤكدة',
    },
    {
      id: 's2',
      counselorId: 'c2',
      counselorName: 'أ. ريم',
      counselorTitle: 'مستشارة',
      dateLabel: 'غداً',
      timeSlot: '05:00 م',
      sessionType: 'مراجعة السيرة والمسار',
      topic: 'تحديث السيرة',
      status: 'مؤكدة',
    },
  ];
  const updated = updateSessionStatusInList(sessions, 's1', 'مكتملة');
  assert.equal(updated[0].status, 'مكتملة');
  assert.equal(updated[1].status, 'مؤكدة');
});

test('createParentConsultationRequest validates input and returns confirmed request', () => {
  const missingContact = createParentConsultationRequest({
    parentName: 'خالد المنصور',
    contactInfo: '12',
    dependentId: 'dep-1',
    dependentName: 'فيصل',
    topic: 'اختيار التخصص',
    preferredChannel: 'جلسة مرئية عن بُعد',
    preferredTime: 'المساء',
    notes: 'استفسار',
  });
  assert.equal(missingContact.ok, false);

  const valid = createParentConsultationRequest({
    parentName: 'خالد بن صالح المنصور',
    contactInfo: '0501234567',
    dependentId: 'dep-1',
    dependentName: 'فيصل بن خالد المنصور',
    topic: 'مواءمة التخصص الجامعي مع نتائج هولاند',
    preferredChannel: 'جلسة مرئية عن بُعد',
    preferredTime: 'غداً 6:00 مساءً',
    notes: 'نرغب في مقارنة الهندسة الصناعية مع علوم البيانات.',
  });
  assert.equal(valid.ok, true);
  if (valid.ok) {
    assert.equal(valid.value.status, 'تم تأكيد الموعد');
  }
});

test('createPartnerOpportunityRecord & computePartnerMetrics calculate live breakdown', () => {
  const created = createPartnerOpportunityRecord({
    title: 'مبادرة دعم شهادات الأمن السيبراني',
    organization: 'صندوق تمكين المهارات الوطنية',
    sector: 'التقنية والذكاء الاصطناعي',
    type: 'مبادرة دعم وتمويل',
    city: 'عن بُعد',
    salaryRange: 'منحة تغطية 100%',
    skillsRaw: 'Security+, شبكات, حديثو التخرج',
  });
  assert.equal(created.ok, true);
  if (!created.ok) return;

  const baseOpp: PartnerOpportunity = {
    id: 'o1',
    title: 'مهندس بيانات',
    organization: 'شركة وطنية',
    sector: 'التقنية',
    type: 'توظيف مباشر',
    city: 'الرياض',
    salaryRange: '18,000 ر.س',
    skills: ['Python'],
    applicantsCount: 10,
    status: 'نشط',
    postedDate: 'أمس',
  };
  const allOpps = [created.value, baseOpp];
  const candidates: PartnerCandidate[] = [
    {
      id: 'c1',
      initials: 'أ.ق',
      codeName: 'مرشح #1',
      track: 'البيانات',
      riasecCode: 'I-R-C',
      readinessScore: 90,
      qualification: 'بكالوريوس',
      topSkills: ['Python'],
      invited: true,
    },
  ];
  const metrics = computePartnerMetrics(allOpps, candidates, []);
  assert.equal(metrics.totalOpportunities, 2);
  assert.equal(metrics.jobsCount, 1);
  assert.equal(metrics.fundingCount, 1);
  assert.equal(metrics.trainingCount, 0);
  assert.equal(metrics.invitedCandidatesCount, 1);
  assert.equal(filterPartnerOpportunities(allOpps, 'funding').length, 1);
  assert.equal(filterPartnerOpportunities(allOpps, 'jobs').length, 1);
});
