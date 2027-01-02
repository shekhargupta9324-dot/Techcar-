import fs from 'node:fs';
import path from 'node:path';
import Car from '../models/Car.js';
import Document from '../models/Document.js';
import Reminder from '../models/Reminder.js';
import { UPLOAD_DIR } from '../middleware/uploadMiddleware.js';

const EDITABLE_FIELDS = [
  'brand',
  'model',
  'year',
  'registrationNumber',
  'fuelType',
  'transmission',
  'mileage',
  'color',
];

export function pickCarFields(body = {}) {
  const data = {};
  for (const field of EDITABLE_FIELDS) {
    if (body[field] === undefined) continue;
    if (field === 'registrationNumber') {
      if (typeof body[field] !== 'string') continue;
      data[field] = body[field].trim().toUpperCase();
    } else if (field === 'year' || field === 'mileage') {
      const n = Number(body[field]);
      if (Number.isFinite(n)) data[field] = n;
    } else if (typeof body[field] === 'string') {
      data[field] = body[field].trim();
    }
  }
  return data;
}

export const getCars = async (req, res) => {
  try {
    const cars = await Car.find({ user: req.user._id });
    return res.json({ success: true, data: cars });
  } catch (error) {
    console.error('Get cars error:', error.message);
    return res.status(500).json({ success: false, message: 'Unable to load vehicles.' });
  }
};

export const addCar = async (req, res) => {
  try {
    const fields = pickCarFields(req.body);
    if (!fields.brand || !fields.model || !fields.year || !fields.registrationNumber) {
      return res.status(400).json({
        success: false,
        message: 'Brand, model, year, and registration number are required.',
      });
    }

    const carExists = await Car.findOne({ registrationNumber: fields.registrationNumber });
    if (carExists) {
      return res.status(409).json({
        success: false,
        message: 'Car with this registration number already exists.',
      });
    }

    const car = await Car.create({ user: req.user._id, ...fields });
    return res.status(201).json({ success: true, data: car });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ success: false, message: 'Car with this registration number already exists.' });
    }
    if (error.name === 'ValidationError') {
      return res.status(400).json({ success: false, message: 'Invalid vehicle details.' });
    }
    console.error('Add car error:', error.message);
    return res.status(500).json({ success: false, message: 'Unable to add vehicle.' });
  }
};

export const updateCar = async (req, res) => {
  try {
    const car = await Car.findById(req.params.id);
    if (!car) {
      return res.status(404).json({ success: false, message: 'Car not found.' });
    }
    if (car.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to update this car.' });
    }

    const updates = pickCarFields(req.body);
    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ success: false, message: 'No valid fields provided to update.' });
    }

    const updated = await Car.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });
    return res.json({ success: true, data: updated });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ success: false, message: 'Invalid car id.' });
    }
    if (error.code === 11000) {
      return res.status(409).json({ success: false, message: 'Car with this registration number already exists.' });
    }
    console.error('Update car error:', error.message);
    return res.status(500).json({ success: false, message: 'Unable to update vehicle.' });
  }
};

export const deleteCar = async (req, res) => {
  try {
    const car = await Car.findById(req.params.id);
    if (!car) {
      return res.status(404).json({ success: false, message: 'Car not found.' });
    }
    if (car.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this car.' });
    }

    const docs = await Document.find({ car: req.params.id, user: req.user._id });
    for (const doc of docs) {
      if (doc.fileUrl && doc.fileUrl.startsWith('/uploads/')) {
        const filename = path.basename(doc.fileUrl);
        const filePath = path.resolve(UPLOAD_DIR, filename);
        if (filePath.startsWith(UPLOAD_DIR + path.sep) && fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
      }
    }

    await Document.deleteMany({ car: req.params.id, user: req.user._id });
    await Reminder.deleteMany({ car: req.params.id, user: req.user._id });
    await car.deleteOne();

    return res.json({ success: true, data: {} });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ success: false, message: 'Invalid car id.' });
    }
    console.error('Delete car error:', error.message);
    return res.status(500).json({ success: false, message: 'Unable to delete vehicle.' });
  }
};
