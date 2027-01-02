import assert from 'node:assert/strict';
import test from 'node:test';
import { buildPaymentsCsv, escapeCsvCell, sortPayments } from './payments.js';

test('escapeCsvCell neutralizes spreadsheet formula prefixes', () => {
  assert.equal(escapeCsvCell('=SUM(A1:A2)'), `"'=SUM(A1:A2)"`);
  assert.equal(escapeCsvCell('+cmd|calc'), `"'+cmd|calc"`);
  assert.equal(escapeCsvCell('-1+2'), `"'-1+2"`);
  assert.equal(escapeCsvCell('@RISK'), `"'@RISK"`);
  assert.equal(escapeCsvCell('\tcell'), `"'\tcell"`);
  assert.equal(escapeCsvCell('\rcell'), `"'\rcell"`);
});

test('escapeCsvCell quotes commas and escapes double quotes', () => {
  assert.equal(escapeCsvCell('Oil, "synthetic"'), `"Oil, ""synthetic"""`);
  assert.equal(escapeCsvCell(8500), '"8500"');
  assert.equal(escapeCsvCell(null), '""');
});

test('sortPayments supports newest, oldest, highest, and lowest without mutating input', () => {
  const sample = [
    { _id: 'a', date: '2026-12-10', amount: 4000 },
    { _id: 'b', date: '2026-12-20', amount: 1500 },
    { _id: 'c', date: '2026-12-01', amount: 9000 },
  ];
  assert.deepEqual(sortPayments(sample, 'newest').map((x) => x._id), ['b', 'a', 'c']);
  assert.deepEqual(sortPayments(sample, 'oldest').map((x) => x._id), ['c', 'a', 'b']);
  assert.deepEqual(sortPayments(sample, 'highest').map((x) => x._id), ['c', 'a', 'b']);
  assert.deepEqual(sortPayments(sample, 'lowest').map((x) => x._id), ['b', 'a', 'c']);
  assert.deepEqual(sample.map((x) => x._id), ['a', 'b', 'c']);
});

test('buildPaymentsCsv emits CRLF header and sanitized rows', () => {
  const csv = buildPaymentsCsv([
    {
      date: '2026-12-29T00:00:00.000Z',
      paymentType: 'Service',
      car: { brand: 'Hyundai', model: 'Creta', registrationNumber: 'MH01AB4821' },
      amount: 8500,
      status: 'completed',
      transactionId: 'TXN-1',
      note: '=HYPERLINK("http://evil")',
    },
  ]);
  const lines = csv.split('\r\n');
  assert.equal(lines.length, 2);
  assert.equal(
    lines[0],
    '"Date","Type","Vehicle","Registration","Amount (INR)","Status","Transaction ID","Note"'
  );
  assert.ok(lines[1].includes(`"'=HYPERLINK(""http://evil"")"`));
});
