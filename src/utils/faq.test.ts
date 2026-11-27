import test from 'node:test';
import assert from 'node:assert/strict';
import { FAQ_CATEGORIES, FAQ_ITEMS, filterFaqItems } from './faq';

test('FAQ_ITEMS covers methodology, assessments, role portals, training, and support', () => {
  assert.ok(FAQ_ITEMS.length >= 8);
  const categories = new Set(FAQ_ITEMS.map((item) => item.category));
  assert.equal(categories.has('methodology'), true);
  assert.equal(categories.has('portals'), true);
  assert.equal(categories.has('training_support'), true);

  for (const item of FAQ_ITEMS) {
    assert.ok(item.ar.question.length > 5 && item.ar.answer.length > 20);
    assert.ok(item.en.question.length > 5 && item.en.answer.length > 20);
  }
});

test('filterFaqItems filters cleanly by category and bilingual search query', () => {
  const all = filterFaqItems(FAQ_ITEMS, 'all', '', 'ar');
  assert.equal(all.length, FAQ_ITEMS.length);

  const portals = filterFaqItems(FAQ_ITEMS, 'portals', '', 'ar');
  assert.ok(portals.length >= 3);
  assert.ok(portals.every((item) => item.category === 'portals'));

  const militarySearch = filterFaqItems(FAQ_ITEMS, 'all', 'العسكري', 'ar');
  assert.ok(militarySearch.some((item) => item.id === 'faq-assessments'));

  const englishSearch = filterFaqItems(FAQ_ITEMS, 'all', 'RIASEC', 'en');
  assert.ok(englishSearch.length >= 2);
  assert.equal(FAQ_CATEGORIES.length, 4);
});
