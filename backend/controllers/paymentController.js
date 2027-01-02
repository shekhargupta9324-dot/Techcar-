import crypto from 'node:crypto';
import Payment from '../models/Payment.js';
import Car from '../models/Car.js';

export const PAYMENT_TYPES = ['Service', 'Challan', 'Insurance', 'RoadTax', 'Other'];
export const PAYMENT_STATUSES = ['completed', 'pending', 'failed'];

export function validatePaymentInput(body = {}) {
  const amount = Number(body.amount);
  if (!Number.isFinite(amount) || amount < 0) {
    return { error: 'Amount must be a non-negative number.' };
  }
  if (!PAYMENT_TYPES.includes(body.paymentType)) {
    return { error: 'Invalid payment type.' };
  }
  const status = body.status || 'completed';
  if (!PAYMENT_STATUSES.includes(status)) {
    return { error: 'Invalid payment status.' };
  }
  const date = body.date ? new Date(body.date) : new Date();
  if (Number.isNaN(date.getTime())) {
    return { error: 'Invalid payment date.' };
  }
  return {
    value: {
      amount,
      currency: typeof body.currency === 'string' && body.currency.trim() ? body.currency.trim().slice(0, 8) : 'INR',
      paymentType: body.paymentType,
      status,
      note: typeof body.note === 'string' ? body.note.trim().slice(0, 300) : '',
      date,
    },
  };
}

export const getPayments = async (req, res) => {
  try {
    const filter = { user: req.user._id };
    if (typeof req.query.type === 'string' && PAYMENT_TYPES.includes(req.query.type)) {
      filter.paymentType = req.query.type;
    }
    if (typeof req.query.status === 'string' && PAYMENT_STATUSES.includes(req.query.status)) {
      filter.status = req.query.status;
    }

    const payments = await Payment.find(filter)
      .populate('car', 'brand model year registrationNumber')
      .sort({ date: -1 });
    return res.json({ success: true, data: payments });
  } catch (error) {
    console.error('Get payments error:', error.message);
    return res.status(500).json({ success: false, message: 'Unable to load payments.' });
  }
};

export const getPaymentStats = async (req, res) => {
  try {
    const payments = await Payment.find({ user: req.user._id });
    const totalSpent = payments.reduce((sum, p) => sum + p.amount, 0);
    const byType = {};
    for (const type of PAYMENT_TYPES) {
      byType[type] = payments
        .filter((p) => p.paymentType === type)
        .reduce((sum, p) => sum + p.amount, 0);
    }

    const monthStart = new Date();
    monthStart.setDate(1);
    monthStart.setHours(0, 0, 0, 0);
    const monthlySpent = payments
      .filter((p) => new Date(p.date) >= monthStart)
      .reduce((sum, p) => sum + p.amount, 0);

    return res.json({
      success: true,
      data: { totalSpent, byType, monthlySpent, count: payments.length },
    });
  } catch (error) {
    console.error('Get payment stats error:', error.message);
    return res.status(500).json({ success: false, message: 'Unable to load payment stats.' });
  }
};

export const addPayment = async (req, res) => {
  try {
    const { value, error } = validatePaymentInput(req.body);
    if (error) {
      return res.status(400).json({ success: false, message: error });
    }

    const { carId, transactionId } = req.body;
    if (carId) {
      const car = await Car.findOne({ _id: carId, user: req.user._id });
      if (!car) {
        return res.status(403).json({ success: false, message: 'Not authorized for this vehicle.' });
      }
    }

    const txnId =
      typeof transactionId === 'string' && transactionId.trim()
        ? transactionId.trim().slice(0, 64)
        : `TXN-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;

    const payment = await Payment.create({
      user: req.user._id,
      car: carId || null,
      transactionId: txnId,
      ...value,
    });

    const populated = await payment.populate('car', 'brand model year registrationNumber');
    return res.status(201).json({ success: true, data: populated });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ success: false, message: 'Invalid vehicle id.' });
    }
    console.error('Add payment error:', error.message);
    return res.status(500).json({ success: false, message: 'Unable to save payment.' });
  }
};

export const deletePayment = async (req, res) => {
  try {
    const payment = await Payment.findById(req.params.id);
    if (!payment) {
      return res.status(404).json({ success: false, message: 'Payment not found.' });
    }
    if (payment.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized.' });
    }
    await payment.deleteOne();
    return res.json({ success: true, message: 'Payment deleted.' });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ success: false, message: 'Invalid payment id.' });
    }
    console.error('Delete payment error:', error.message);
    return res.status(500).json({ success: false, message: 'Unable to delete payment.' });
  }
};
