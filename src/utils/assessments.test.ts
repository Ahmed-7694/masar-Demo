import test from 'node:test';
import assert from 'node:assert/strict';
import { CAREERS_DATA, RIASEC_QUESTIONS } from '../data/mockData';
import {
  ASSESSMENT_SCALES,
  evaluateScaleResult,
  filterAssessmentScales,
  getSampleAnswersForScale,
  NON_RIASEC_QUESTIONS,
} from './assessments';
import { computeRiasecScores } from './riasec';

test('filterAssessmentScales filters accurately by target stage and scale category', () => {
  const all = filterAssessmentScales(ASSESSMENT_SCALES, 'all', 'all');
  assert.equal(all.length, 5);

  const militaryOnly = filterAssessmentScales(ASSESSMENT_SCALES, 'military_transition', 'all');
  assert.ok(militaryOnly.some((s) => s.id === 'military_transition'));
  assert.ok(militaryOnly.some((s) => s.id === 'riasec'));
  assert.ok(!militaryOnly.some((s) => s.id === 'academic_readiness'));

  const valuesOnly = filterAssessmentScales(ASSESSMENT_SCALES, 'all', 'values');
  assert.equal(valuesOnly.length, 1);
  assert.equal(valuesOnly[0].id, 'work_values');
});

test('getSampleAnswersForScale populates valid 1..5 answers for every scale', () => {
  const riasecSample = getSampleAnswersForScale('riasec', RIASEC_QUESTIONS);
  assert.equal(Object.keys(riasecSample).length, RIASEC_QUESTIONS.length);

  const transitionSample = getSampleAnswersForScale('military_transition', RIASEC_QUESTIONS);
  assert.equal(
    Object.keys(transitionSample).length,
    NON_RIASEC_QUESTIONS.military_transition.length,
  );
  for (const val of Object.values(transitionSample)) {
    assert.ok(val >= 1 && val <= 5);
  }
});

test('evaluateScaleResult generates bounded scores and structured action recommendations', () => {
  const riasecSample = getSampleAnswersForScale('riasec', RIASEC_QUESTIONS);
  const scores = computeRiasecScores(riasecSample, RIASEC_QUESTIONS);
  const riasecRes = evaluateScaleResult('riasec', riasecSample, scores, CAREERS_DATA, 'ar');

  assert.ok(riasecRes.alignmentScore >= 60 && riasecRes.alignmentScore <= 98);
  assert.equal(riasecRes.recommendedTracks.length, 3);
  assert.equal(riasecRes.strengthHighlights.length, 3);

  const milSample = getSampleAnswersForScale('military_transition', RIASEC_QUESTIONS);
  const milRes = evaluateScaleResult('military_transition', milSample, scores, CAREERS_DATA, 'en');
  assert.ok(milRes.alignmentScore >= 80);
  assert.equal(milRes.recommendedTracks.length, 3);
  assert.ok(milRes.counselorBrief.includes('%'));
});
