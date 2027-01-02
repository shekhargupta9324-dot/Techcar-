import assert from 'node:assert/strict';
import test from 'node:test';
import { validatePaymentInput } from '../controllers/paymentController.js';

test('validatePaymentInput accepts valid records and trims notes', () => {
  const res = validatePaymentInput({
    amount: '4500',
    paymentType: 'Service',
    status: 'completed',
    note: '  Oil change  ',
    date: '2026-12-20',
  });
  assert.equal(res.error, undefined);
  assert.equal(res.value.amount, 4500);
  assert.equal(res.value.paymentType, 'Service');
  assert.equal(res.value.note, 'Oil change');
  assert.equal(res.value.currency, 'INR');
});

test('validatePaymentInput rejects invalid amounts, types, statuses, and dates', () => {
  assert.ok(validatePaymentInput({ amount: -10, paymentType: 'Service' }).error);
  assert.ok(validatePaymentInput({ amount: 'not-a-num', paymentType: 'Service' }).error);
  assert.ok(validatePaymentInput({ amount: 100, paymentType: 'Crypto' }).error);
  assert.ok(validatePaymentInput({ amount: 100, paymentType: 'Service', status: 'refunded' }).error);
  assert.ok(validatePaymentInput({ amount: 100, paymentType: 'Service', date: 'bad-date' }).error);
});
