import assert from 'node:assert/strict';
import test from 'node:test';
import { computeReadiness } from './readiness.js';

test('computeReadiness returns Rookie score when profile and garage are empty', () => {
  const result = computeReadiness({ user: {}, carCount: 0, docTypesPresent: new Set() });
  assert.equal(result.securityScore, 10);
  assert.equal(result.securityRank, 'Rookie');
  assert.ok(result.recommendations.some((r) => r.link === '/my-cars'));
});

test('computeReadiness returns Fleet Master at 100% with complete records', () => {
  const result = computeReadiness({
    user: { phone: '+91 90000 00000', address: 'Mumbai' },
    carCount: 1,
    docTypesPresent: new Set(['License', 'RC', 'Insurance', 'PUC']),
  });
  assert.equal(result.securityScore, 100);
  assert.equal(result.securityRank, 'Fleet Master');
  assert.equal(result.recommendations.length, 0);
});

test('computeReadiness returns Road Ready when only License is missing', () => {
  const result = computeReadiness({
    user: { phone: '+91 90000 00000', address: 'Mumbai' },
    carCount: 1,
    docTypesPresent: new Set(['RC', 'Insurance', 'PUC']),
  });
  assert.equal(result.securityScore, 80);
  assert.equal(result.securityRank, 'Road Ready');
  assert.equal(result.recommendations[0].text, 'Upload your Driving License');
});
