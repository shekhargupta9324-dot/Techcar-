export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

const ALLOWED_MIME_BY_EXT = new Map([
  ['.jpg', 'image/jpeg'],
  ['.jpeg', 'image/jpeg'],
  ['.png', 'image/png'],
  ['.pdf', 'application/pdf'],
]);

export function validateDocumentFile(file) {
  if (!file) return 'Choose a file to upload.';
  const name = String(file.name || '').toLowerCase();
  const dot = name.lastIndexOf('.');
  const ext = dot >= 0 ? name.slice(dot) : '';
  const expectedMime = ALLOWED_MIME_BY_EXT.get(ext);
  if (!expectedMime || expectedMime !== String(file.type || '').toLowerCase()) {
    return 'Only JPG, PNG, and PDF files are supported.';
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return 'File must be 5 MB or smaller.';
  }
  return null;
}

export function validateCarForm(form = {}) {
  const brand = String(form.brand || '').trim();
  const model = String(form.model || '').trim();
  const registrationNumber = String(form.registrationNumber || '').trim().toUpperCase();
  const year = Number(form.year);
  const maxYear = new Date().getFullYear() + 1;

  if (!brand || !model || !registrationNumber) {
    return { error: 'Brand, model, and registration number are required.' };
  }
  if (!Number.isInteger(year) || year < 1950 || year > maxYear) {
    return { error: `Enter a valid year between 1950 and ${maxYear}.` };
  }
  return {
    value: { brand, model, year, registrationNumber },
  };
}
