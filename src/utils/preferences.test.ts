import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getDirectionForLanguage,
  isSecondaryPortalView,
  normalizeLanguage,
  normalizeTheme,
} from './preferences';

test('getDirectionForLanguage returns rtl for Arabic and ltr for English', () => {
  assert.equal(getDirectionForLanguage('ar'), 'rtl');
  assert.equal(getDirectionForLanguage('en'), 'ltr');
});

test('normalizeLanguage and normalizeTheme safely default invalid values', () => {
  assert.equal(normalizeLanguage('en'), 'en');
  assert.equal(normalizeLanguage('fr'), 'ar');
  assert.equal(normalizeLanguage(null), 'ar');

  assert.equal(normalizeTheme('dark'), 'dark');
  assert.equal(normalizeTheme('unknown'), 'light');
  assert.equal(normalizeTheme(undefined), 'light');
});

test('isSecondaryPortalView identifies dropdown portals vs primary views', () => {
  assert.equal(isSecondaryPortalView('parents'), true);
  assert.equal(isSecondaryPortalView('counselors'), true);
  assert.equal(isSecondaryPortalView('partners'), true);

  assert.equal(isSecondaryPortalView('landing'), false);
  assert.equal(isSecondaryPortalView('careers'), false);
  assert.equal(isSecondaryPortalView('assessments'), false);
  assert.equal(isSecondaryPortalView('training'), false);
  assert.equal(isSecondaryPortalView('resources'), false);
  assert.equal(isSecondaryPortalView('dashboard'), false);
});
