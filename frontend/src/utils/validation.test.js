import assert from 'node:assert/strict';
import test from 'node:test';
import { MAX_UPLOAD_BYTES, validateCarForm, validateDocumentFile } from './validation.js';

test('validateDocumentFile accepts valid JPG, PNG, and PDF files within 5 MB', () => {
  assert.equal(validateDocumentFile({ name: 'rc.jpg', type: 'image/jpeg', size: 1024 }), null);
  assert.equal(validateDocumentFile({ name: 'policy.PNG', type: 'image/png', size: MAX_UPLOAD_BYTES }), null);
  assert.equal(validateDocumentFile({ name: 'puc.pdf', type: 'application/pdf', size: 50000 }), null);
});

test('validateDocumentFile rejects invalid types, extensions, and oversized files', () => {
  assert.ok(validateDocumentFile(null));
  assert.ok(validateDocumentFile({ name: 'script.exe', type: 'application/octet-stream', size: 500 }));
  assert.ok(validateDocumentFile({ name: 'fake.pdf', type: 'image/jpeg', size: 500 }));
  assert.ok(validateDocumentFile({ name: 'huge.pdf', type: 'application/pdf', size: MAX_UPLOAD_BYTES + 1 }));
});

test('validateCarForm trims fields, uppercases registration, and rejects blank values', () => {
  const valid = validateCarForm({
    brand: '  Hyundai ',
    model: ' Creta ',
    year: '2024',
    registrationNumber: ' mh01ab4821 ',
  });
  assert.equal(valid.error, undefined);
  assert.deepEqual(valid.value, {
    brand: 'Hyundai',
    model: 'Creta',
    year: 2024,
    registrationNumber: 'MH01AB4821',
  });

  assert.ok(validateCarForm({ brand: '   ', model: 'Creta', year: '2024', registrationNumber: 'MH01' }).error);
  assert.ok(validateCarForm({ brand: 'Hyundai', model: 'Creta', year: '1920', registrationNumber: 'MH01' }).error);
});
