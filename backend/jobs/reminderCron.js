import cron from 'node-cron';
import Document from '../models/Document.js';
import Reminder from '../models/Reminder.js';
import sendEmail from '../utils/sendEmail.js';

const TRIGGER_DAYS = new Set([30, 15, 7, 1]);

export function escapeHtml(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const startCronJobs = () => {
  cron.schedule('0 9 * * *', async () => {
    console.log('Running daily document expiry check...');
    try {
      const today = new Date();
      const thirtyDaysFromNow = new Date();
      thirtyDaysFromNow.setDate(today.getDate() + 30);

      const expiringDocs = await Document.find({
        expiryDate: { $lte: thirtyDaysFromNow },
        status: { $ne: 'expired' },
      }).populate('user car');

      for (const doc of expiringDocs) {
        if (!doc.user) continue;
        const daysLeft = doc.daysUntilExpiry;

        if (daysLeft <= 0 && doc.status !== 'expired') {
          doc.status = 'expired';
          await doc.save();
          continue;
        }

        if (daysLeft <= 30 && doc.status === 'valid') {
          doc.status = 'expiring_soon';
          await doc.save();
        }

        if (!TRIGGER_DAYS.has(daysLeft)) continue;

        const reminderExists = await Reminder.findOne({
          document: doc._id,
          description: { $regex: `${daysLeft} days`, $options: 'i' },
        });
        if (reminderExists) continue;

        const newReminder = await Reminder.create({
          user: doc.user._id,
          document: doc._id,
          car: doc.car ? doc.car._id : null,
          title: `${doc.docType} Expiry Alert`,
          description: `Your ${doc.docType} is expiring in ${daysLeft} days on ${doc.expiryDate.toDateString()}`,
          dueDate: doc.expiryDate,
        });

        if (doc.user.email) {
          const safeName = escapeHtml(doc.user.name || 'Driver');
          const safeDocType = escapeHtml(doc.docType);
          const safePlate = escapeHtml(doc.car ? doc.car.registrationNumber : 'Unknown');
          const safeDate = escapeHtml(doc.expiryDate.toDateString());
          const message = `
            <h2>Techcar Renewal Alert</h2>
            <p>Hello ${safeName},</p>
            <p>Your <strong>${safeDocType}</strong> for vehicle <strong>${safePlate}</strong> expires in <strong>${daysLeft} days</strong>.</p>
            <p>Expiry Date: ${safeDate}</p>
            <p>Please renew your document on time to avoid penalties.</p>
            <p>Team Techcar</p>
          `;

          try {
            await sendEmail({
              email: doc.user.email,
              subject: `Document Expiry Alert: ${doc.docType}`,
              message,
            });
            newReminder.emailSent = true;
            await newReminder.save();
          } catch (err) {
            console.error('Email could not be sent:', err.message);
          }
        }
      }
    } catch (error) {
      console.error('Cron job error:', error.message);
    }
  });
};

export default startCronJobs;
