import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getTargetAudienceGroup,
  METHODOLOGY_STEPS,
  resolveDefaultTargetGroupForSegment,
  TARGET_AUDIENCE_GROUPS,
} from './landing';

test('TARGET_AUDIENCE_GROUPS defines all 5 requested groups in AR and EN', () => {
  assert.equal(TARGET_AUDIENCE_GROUPS.length, 5);
  const arLabels = TARGET_AUDIENCE_GROUPS.map((g) => g.ar.label);
  assert.deepEqual(arLabels, [
    'الطلبة',
    'الباحثون عن عمل',
    'طلاب الجامعات',
    'طلاب التدريب المهني',
    'المنتقلون من الحياة العسكرية إلى الحياة المدنية',
  ]);
  for (const group of TARGET_AUDIENCE_GROUPS) {
    assert.ok(group.en.label.length > 0);
    assert.ok(group.metricValue.length > 0);
  }
});

test('METHODOLOGY_STEPS defines the exact 4 numbered steps', () => {
  assert.equal(METHODOLOGY_STEPS.length, 4);
  assert.deepEqual(
    METHODOLOGY_STEPS.map((s) => s.number),
    ['01', '02', '03', '04'],
  );
  assert.deepEqual(
    METHODOLOGY_STEPS.map((s) => s.ar.title),
    [
      'إجراء مقياس التوجيه المهني',
      'تحليل الميول والقيم والقدرات',
      'جلسة وتوصيات المرشد المهني',
      'الربط بالمسار التعليمي أو التدريبي أو الوظيفي أو التمويلي',
    ],
  );
});

test('getTargetAudienceGroup returns localized copy and falls back safely', () => {
  const militaryEn = getTargetAudienceGroup('military_transition', 'en');
  assert.equal(militaryEn.mappedSegment, 'military');
  assert.equal(militaryEn.localized.label, 'Military-to-Civilian Transition');

  assert.equal(resolveDefaultTargetGroupForSegment('high_school'), 'students');
  assert.equal(resolveDefaultTargetGroupForSegment('military'), 'military_transition');
  assert.equal(resolveDefaultTargetGroupForSegment('professional'), 'job_seekers');
});
