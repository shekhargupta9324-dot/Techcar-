import Reminder from '../models/Reminder.js';
import Car from '../models/Car.js';
import Document from '../models/Document.js';

export const getReminders = async (req, res) => {
  try {
    const reminders = await Reminder.find({ user: req.user._id })
      .populate('car document')
      .sort({ dueDate: 1 });
    return res.json({ success: true, data: reminders });
  } catch (error) {
    console.error('Get reminders error:', error.message);
    return res.status(500).json({ success: false, message: 'Unable to load reminders.' });
  }
};

export const addReminder = async (req, res) => {
  try {
    const { documentId, carId, title, description, dueDate } = req.body;

    if (typeof title !== 'string' || !title.trim() || !dueDate) {
      return res.status(400).json({ success: false, message: 'Title and due date are required.' });
    }
    const parsedDate = new Date(dueDate);
    if (Number.isNaN(parsedDate.getTime())) {
      return res.status(400).json({ success: false, message: 'Invalid due date.' });
    }

    if (carId) {
      const car = await Car.findOne({ _id: carId, user: req.user._id });
      if (!car) {
        return res.status(403).json({ success: false, message: 'Not authorized for this vehicle.' });
      }
    }

    if (documentId) {
      const doc = await Document.findOne({ _id: documentId, user: req.user._id });
      if (!doc) {
        return res.status(403).json({ success: false, message: 'Not authorized for this document.' });
      }
    }

    const reminder = await Reminder.create({
      user: req.user._id,
      document: documentId || undefined,
      car: carId || undefined,
      title: title.trim().slice(0, 140),
      description: typeof description === 'string' ? description.trim().slice(0, 500) : '',
      dueDate: parsedDate,
    });

    return res.status(201).json({ success: true, data: reminder });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ success: false, message: 'Invalid reference id.' });
    }
    console.error('Add reminder error:', error.message);
    return res.status(500).json({ success: false, message: 'Unable to create reminder.' });
  }
};

export const deleteReminder = async (req, res) => {
  try {
    const reminder = await Reminder.findById(req.params.id);
    if (!reminder) {
      return res.status(404).json({ success: false, message: 'Reminder not found.' });
    }
    if (reminder.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized.' });
    }

    await reminder.deleteOne();
    return res.json({ success: true, data: {} });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ success: false, message: 'Invalid reminder id.' });
    }
    console.error('Delete reminder error:', error.message);
    return res.status(500).json({ success: false, message: 'Unable to delete reminder.' });
  }
};
