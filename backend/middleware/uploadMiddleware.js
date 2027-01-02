import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import multer from 'multer';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const UPLOAD_DIR = path.resolve(__dirname, '..', 'uploads');
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;

const ALLOWED_MIME_BY_EXT = new Map([
  ['.jpg', 'image/jpeg'],
  ['.jpeg', 'image/jpeg'],
  ['.png', 'image/png'],
  ['.pdf', 'application/pdf'],
]);

export function isAllowedUpload(originalname = '', mimetype = '') {
  const ext = path.extname(String(originalname)).toLowerCase();
  const expectedMime = ALLOWED_MIME_BY_EXT.get(ext);
  return Boolean(expectedMime && expectedMime === String(mimetype).toLowerCase());
}

const storage = multer.diskStorage({
  destination(_req, _file, cb) {
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
    cb(null, UPLOAD_DIR);
  },
  filename(_req, file, cb) {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${file.fieldname}-${crypto.randomUUID()}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: MAX_FILE_SIZE_BYTES },
  fileFilter(_req, file, cb) {
    if (isAllowedUpload(file.originalname, file.mimetype)) {
      return cb(null, true);
    }
    return cb(new Error('Only JPG, PNG, and PDF files are allowed.'));
  },
});

export default upload;
