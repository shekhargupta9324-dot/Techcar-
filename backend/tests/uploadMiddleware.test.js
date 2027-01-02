import assert from 'node:assert/strict';
import test from 'node:test';
import { isAllowedUpload } from '../middleware/uploadMiddleware.js';

test('isAllowedUpload accepts matching image and PDF extensions and MIME types', () => {
  assert.equal(isAllowedUpload('rc.jpg', 'image/jpeg'), true);
  assert.equal(isAllowedUpload('rc.JPEG', 'image/jpeg'), true);
  assert.equal(isAllowedUpload('policy.png', 'image/png'), true);
  assert.equal(isAllowedUpload('puc.pdf', 'application/pdf'), true);
});

test('isAllowedUpload rejects disguised extensions and mismatched MIME types', () => {
  assert.equal(isAllowedUpload('evil.jpg.exe', 'application/octet-stream'), false);
  assert.equal(isAllowedUpload('evil.jpgx', 'image/jpeg'), false);
  assert.equal(isAllowedUpload('script.pdf', 'application/notpdf'), false);
  assert.equal(isAllowedUpload('photo.png', 'image/jpeg'), false);
  assert.equal(isAllowedUpload('page.html', 'text/html'), false);
  assert.equal(isAllowedUpload('', ''), false);
});
