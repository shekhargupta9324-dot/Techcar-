import fs from 'node:fs';
import path from 'node:path';
import User from '../models/User.js';
import Document from '../models/Document.js';
import Car from '../models/Car.js';
import Reminder from '../models/Reminder.js';
import Payment from '../models/Payment.js';
import { UPLOAD_DIR } from '../middleware/uploadMiddleware.js';

export const getUsers = async (_req, res) => {
  try {
    const users = await User.find({}).select('-password');
    return res.json({ success: true, data: users });
  } catch (error) {
    console.error('Admin getUsers error:', error.message);
    return res.status(500).json({ success: false, message: 'Unable to load users.' });
  }
};

export const getStats = async (_req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalCars = await Car.countDocuments();
    const totalDocuments = await Document.countDocuments();

    const today = new Date();
    const nextWeek = new Date();
    nextWeek.setDate(today.getDate() + 7);

    const expiringThisWeek = await Document.countDocuments({
      expiryDate: { $lte: nextWeek, $gte: today },
    });

    return res.json({
      success: true,
      data: { totalUsers, totalCars, totalDocuments, expiringThisWeek },
    });
  } catch (error) {
    console.error('Admin getStats error:', error.message);
    return res.status(500).json({ success: false, message: 'Unable to load stats.' });
  }
};

export const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }
    if (user.role === 'admin' && user._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Cannot delete another admin.' });
    }

    const docs = await Document.find({ user: user._id });
    for (const doc of docs) {
      if (
        doc.fileUrl &&
        (doc.fileUrl.startsWith('/api/documents/file/') || doc.fileUrl.startsWith('/uploads/'))
      ) {
        const filePath = path.resolve(UPLOAD_DIR, path.basename(doc.fileUrl));
        if (filePath.startsWith(UPLOAD_DIR + path.sep) && fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
      }
    }

    await Car.deleteMany({ user: user._id });
    await Document.deleteMany({ user: user._id });
    await Reminder.deleteMany({ user: user._id });
    await Payment.deleteMany({ user: user._id });
    await user.deleteOne();

    return res.json({ success: true, message: 'User removed.' });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ success: false, message: 'Invalid user id.' });
    }
    console.error('Admin deleteUser error:', error.message);
    return res.status(500).json({ success: false, message: 'Unable to delete user.' });
  }
};

