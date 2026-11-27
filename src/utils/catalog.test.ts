import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createOrgTrainingRequest,
  filterCareerDirectory,
  filterKnowledgeHub,
  filterTrainingCatalog,
} from './catalog';
import {
  CAREERS_DATA,
  KNOWLEDGE_RESOURCES_DATA,
  TRAINING_PROGRAMS,
} from '../data/mockData';

const sampleScores = { R: 60, I: 95, A: 40, S: 50, E: 70, C: 85 };

test('filterCareerDirectory filters by sector, demand, search and sorts by growth/salary/match', () => {
  const tech = filterCareerDirectory(
    CAREERS_DATA,
    {
      searchQuery: '',
      sector: 'التقنية والذكاء الاصطناعي',
      demand: 'الكل',
      qualification: 'الكل',
      sortBy: 'growth',
    },
    sampleScores,
  );
  assert.ok(tech.length >= 2);
  assert.ok(tech[0].growthRate >= tech[1].growthRate);

  const keywordMatch = filterCareerDirectory(
    CAREERS_DATA,
    {
      searchQuery: 'NEBOSH',
      sector: 'الكل',
      demand: 'الكل',
      qualification: 'الكل',
    },
    sampleScores,
  );
  assert.equal(keywordMatch.length, 1);
  assert.equal(keywordMatch[0].id, 'career-industrial-safety');
});

test('filterKnowledgeHub supports unified search across all categories and TVET level filtering', () => {
  const allItems = filterKnowledgeHub(KNOWLEDGE_RESOURCES_DATA, 'all', '');
  assert.ok(allItems.length >= 14);

  const laborStats = filterKnowledgeHub(KNOWLEDGE_RESOURCES_DATA, 'labor_stats', '');
  assert.ok(laborStats.length >= 2);

  const tvetLevel3 = filterKnowledgeHub(KNOWLEDGE_RESOURCES_DATA, 'tvet', '', 'NQF-3');
  assert.ok(tvetLevel3.length >= 1);
  assert.ok(tvetLevel3.every((item) => item.vocationalLevelCode === 'NQF-3'));
});

test('filterTrainingCatalog filters programs accurately by category, mode, and search keyword', () => {
  const remoteBootcamps = filterTrainingCatalog(
    TRAINING_PROGRAMS,
    'معسكرات تقنية',
    'عن بُعد',
    'الأمن',
  );
  assert.equal(remoteBootcamps.length, 1);
  assert.equal(remoteBootcamps[0].id, 'prog-cloud-sec');
});

test('createOrgTrainingRequest validates fields and returns structured request record', () => {
  const invalid = createOrgTrainingRequest({
    organizationName: 'أ',
    contactName: 'خالد',
    contactEmail: 'invalid',
    packageId: 'org-pkg-1',
    packageTitle: 'باقة التحول الرقمي',
    traineesCount: 2,
    preferredMode: 'مدمج تفاعلي',
    notes: '',
  });
  assert.equal(invalid.ok, false);

  const valid = createOrgTrainingRequest({
    organizationName: 'شركة المدار اللوجستية',
    contactName: 'سعد الدوسري',
    contactEmail: 'hr@madar.sa',
    packageId: 'org-pkg-2',
    packageTitle: 'مسار التوطين وتأهيل سلاسل الإمداد',
    traineesCount: 25,
    preferredMode: 'مدمج تفاعلي',
    notes: 'تأهيل دفعة الربع الأول',
  });
  assert.equal(valid.ok, true);
  if (valid.ok) {
    assert.equal(valid.request.traineesCount, 25);
    assert.equal(valid.request.status, 'تم تأكيد استلام الطلب');
  }
});
