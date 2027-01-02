import fs from 'node:fs';
import path from 'node:path';
import axios from 'axios';
import Document from '../models/Document.js';
import Car from '../models/Car.js';
import Reminder from '../models/Reminder.js';
import { UPLOAD_DIR } from '../middleware/uploadMiddleware.js';

const ALLOWED_DOC_TYPES = new Set([
  'RC',
  'Insurance',
  'PUC',
  'License',
  'RoadTax',
  'Challan',
  'PurchaseInvoice',
  'ServiceRecord',
  'Warranty',
  'Other',
]);

function unlinkSafe(filePath) {
  if (!filePath) return;
  try {
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  } catch (err) {
    console.error('File cleanup error:', err.message);
  }
}

function resolveUploadPath(filename) {
  const safeName = path.basename(String(filename || ''));
  if (!safeName || safeName === '.' || safeName === '..') return null;
  const fullPath = path.resolve(UPLOAD_DIR, safeName);
  if (!fullPath.startsWith(UPLOAD_DIR + path.sep)) return null;
  return { safeName, fullPath };
}

export const uploadDocument = async (req, res) => {
  try {
    const car = await Car.findById(req.params.carId);
    if (!car) {
      unlinkSafe(req.file?.path);
      return res.status(404).json({ success: false, message: 'Car not found.' });
    }
    if (car.user.toString() !== req.user._id.toString()) {
      unlinkSafe(req.file?.path);
      return res.status(403).json({ success: false, message: 'Not authorized.' });
    }
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please upload a file.' });
    }

    let ocrResult = null;
    try {
      const formData = new FormData();
      const buffer = fs.readFileSync(req.file.path);
      formData.append(
        'file',
        new Blob([buffer], { type: req.file.mimetype }),
        path.basename(req.file.originalname)
      );
      const aiUrl = process.env.AI_SERVICE_URL || 'http://localhost:8000';
      const ocrResponse = await axios.post(`${aiUrl}/api/ocr`, formData, { timeout: 10000 });
      ocrResult = ocrResponse.data;
    } catch (ocrError) {
      console.error('OCR skipped:', ocrError.message);
    }

    const fileUrl = `/api/documents/file/${req.file.filename}`;
    let expiryDate = new Date();
    expiryDate.setFullYear(expiryDate.getFullYear() + 1);
    if (ocrResult?.expiryDate) {
      const parsedExpiry = new Date(ocrResult.expiryDate);
      if (!Number.isNaN(parsedExpiry.getTime())) expiryDate = parsedExpiry;
    }

    let issueDate = null;
    if (ocrResult?.issueDate) {
      const parsedIssue = new Date(ocrResult.issueDate);
      if (!Number.isNaN(parsedIssue.getTime())) issueDate = parsedIssue;
    }

    const candidateType = ocrResult?.docType || req.body.docType || 'Other';
    const docType = ALLOWED_DOC_TYPES.has(candidateType) ? candidateType : 'Other';

    const document = await Document.create({
      user: req.user._id,
      car: req.params.carId,
      docType,
      fileUrl,
      issueDate,
      expiryDate,
      extractedText: typeof ocrResult?.rawText === 'string' ? ocrResult.rawText : '',
      status: 'valid',
    });

    const daysUntil = document.daysUntilExpiry;
    if (daysUntil !== null && daysUntil <= 30 && daysUntil > 0) {
      await Reminder.create({
        user: req.user._id,
        document: document._id,
        car: req.params.carId,
        title: `${docType} Renewal Due`,
        description: `Your ${docType} for ${car.registrationNumber} is expiring in ${daysUntil} days.`,
        dueDate: expiryDate,
      });
      document.status = 'expiring_soon';
      await document.save();
    } else if (daysUntil !== null && daysUntil <= 0) {
      document.status = 'expired';
      await document.save();
    }

    return res.status(201).json({ success: true, data: document });
  } catch (error) {
    unlinkSafe(req.file?.path);
    if (error.name === 'CastError') {
      return res.status(400).json({ success: false, message: 'Invalid car id.' });
    }
    console.error('Upload document error:', error.message);
    return res.status(500).json({ success: false, message: 'Unable to upload document.' });
  }
};

export const getDocuments = async (req, res) => {
  try {
    const documents = await Document.find({ user: req.user._id, car: req.params.carId });
    return res.json({ success: true, data: documents });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ success: false, message: 'Invalid car id.' });
    }
    console.error('Get documents error:', error.message);
    return res.status(500).json({ success: false, message: 'Unable to load documents.' });
  }
};

export const getDocumentFile = async (req, res) => {
  try {
    const resolved = resolveUploadPath(req.params.filename);
    if (!resolved) {
      return res.status(400).json({ success: false, message: 'Invalid filename.' });
    }

    const doc = await Document.findOne({
      user: req.user._id,
      fileUrl: { $in: [`/api/documents/file/${resolved.safeName}`, `/uploads/${resolved.safeName}`] },
    });
    if (!doc) {
      return res.status(404).json({ success: false, message: 'Document not found.' });
    }
    if (!fs.existsSync(resolved.fullPath)) {
      return res.status(404).json({ success: false, message: 'File missing on server.' });
    }

    res.setHeader('X-Content-Type-Options', 'nosniff');
    return res.sendFile(resolved.fullPath);
  } catch (error) {
    console.error('Serve document error:', error.message);
    return res.status(500).json({ success: false, message: 'Unable to load file.' });
  }
};

export const deleteDocument = async (req, res) => {
  try {
    const document = await Document.findById(req.params.id);
    if (!document) {
      return res.status(404).json({ success: false, message: 'Document not found.' });
    }
    if (document.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized.' });
    }

    if (
      document.fileUrl &&
      (document.fileUrl.startsWith('/api/documents/file/') || document.fileUrl.startsWith('/uploads/'))
    ) {
      const resolved = resolveUploadPath(document.fileUrl);
      if (resolved) unlinkSafe(resolved.fullPath);
    }

    await document.deleteOne();
    await Reminder.deleteMany({ document: req.params.id, user: req.user._id });
    return res.json({ success: true, data: {} });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ success: false, message: 'Invalid document id.' });
    }
    console.error('Delete document error:', error.message);
    return res.status(500).json({ success: false, message: 'Unable to delete document.' });
  }
};

