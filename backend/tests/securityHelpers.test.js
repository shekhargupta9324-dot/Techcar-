import assert from 'node:assert/strict';
import test from 'node:test';
import { pickCarFields } from '../controllers/carController.js';
import { sanitizeTags } from '../controllers/forumController.js';
import { escapeHtml } from '../jobs/reminderCron.js';

test('pickCarFields strips unexpected fields and normalizes registration plates', () => {
  const result = pickCarFields({
    user: 'victim-id',
    _id: 'override-id',
    role: 'admin',
    brand: '  Hyundai ',
    model: ' Creta ',
    year: '2024',
    registrationNumber: ' mh01ab4821 ',
    mileage: 'not-a-number',
  });
  assert.deepEqual(result, {
    brand: 'Hyundai',
    model: 'Creta',
    year: 2024,
    registrationNumber: 'MH01AB4821',
  });
});

test('pickCarFields ignores non-string registrationNumber values', () => {
  const result = pickCarFields({ registrationNumber: { $ne: '' }, brand: 'Tata' });
  assert.deepEqual(result, { brand: 'Tata' });
});

test('sanitizeTags deduplicates, trims, truncates, and caps tag count', () => {
  const longTag = 'a'.repeat(50);
  const result = sanitizeTags([
    ' insurance ',
    123,
    '',
    'insurance',
    longTag,
    't1',
    't2',
    't3',
    't4',
    't5',
    't6',
    't7',
    't8',
  ]);
  assert.equal(result.length, 8);
  assert.equal(result[0], 'insurance');
  assert.equal(result[1].length, 30);
});

test('escapeHtml encodes markup characters for email templates', () => {
  assert.equal(
    escapeHtml(`<script>alert("x&'y")</script>`),
    '&lt;script&gt;alert(&quot;x&amp;&#39;y&quot;)&lt;/script&gt;'
  );
});
