import cron from 'node-cron';
import Appointment from '../models/Appointment.js';
import {
  sendAppointmentConfirmation,
  sendAppointmentReminder,
  sendAppointmentCancellation,
} from './emailService.js';

export const initializeReminderScheduler = () => {
  console.log('🕐 Initializing email reminder scheduler...');

  cron.schedule('0 * * * *', async () => {
    await sendUpcomingAppointmentReminders();
  });

  cron.schedule('0 9 * * *', async () => {
    await sendTomorrowAppointmentReminders();
  });

  console.log('✅ Email reminder scheduler initialized');
};

const sendUpcomingAppointmentReminders = async () => {
  try {
    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(23, 59, 59, 999);

    const appointments = await Appointment.find({
      date: { $gte: now, $lte: tomorrow },
      status: { $in: ['pending', 'confirmed'] },
      reminderSent: { $ne: true },
    })
      .populate('patient', 'name email')
      .populate('doctor', 'name email address');

    console.log(`📧 Found ${appointments.length} appointments to remind`);

    for (const appointment of appointments) {
      try {
        const emailSent = await sendAppointmentReminder(appointment);
        if (emailSent) {
          appointment.reminderSent = true;
          appointment.reminderSentAt = new Date();
          await appointment.save();
          console.log(`✅ Reminder sent for appointment ${appointment._id}`);
        }
      } catch (error) {
        console.error(`Error sending reminder for ${appointment._id}:`, error.message);
      }
    }
  } catch (error) {
    console.error('Error in upcoming appointment reminders:', error.message);
  }
};

const sendTomorrowAppointmentReminders = async () => {
  try {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(0, 0, 0, 0);

    const dayAfter = new Date(tomorrow);
    dayAfter.setDate(dayAfter.getDate() + 1);

    const appointments = await Appointment.find({
      date: { $gte: tomorrow, $lt: dayAfter },
      status: { $in: ['pending', 'confirmed'] },
    })
      .populate('patient', 'name email')
      .populate('doctor', 'name email address');

    console.log(`📅 Found ${appointments.length} appointments for tomorrow`);

    for (const appointment of appointments) {
      try {
        await sendAppointmentReminder(appointment);
        appointment.reminderSent = true;
        appointment.reminderSentAt = new Date();
        await appointment.save();
        console.log(`✅ Tomorrow reminder sent for ${appointment._id}`);
      } catch (error) {
        console.error(`Error sending tomorrow reminder for ${appointment._id}:`, error.message);
      }
    }
  } catch (error) {
    console.error('Error in tomorrow appointment reminders:', error.message);
  }
};

export const sendAppointmentConfirmationNotification = async (appointmentId) => {
  try {
    const appointment = await Appointment.findById(appointmentId)
      .populate('patient', 'name email')
      .populate('doctor', 'name email address');

    if (!appointment) return;

    await sendAppointmentConfirmation(appointment);
    console.log(`✅ Confirmation sent for appointment ${appointmentId}`);
  } catch (error) {
    console.error('Error sending confirmation notification:', error.message);
  }
};

export const sendAppointmentCancellationNotification = async (appointmentId, reason = '') => {
  try {
    const appointment = await Appointment.findById(appointmentId)
      .populate('patient', 'name email')
      .populate('doctor', 'name email address');

    if (!appointment) return;

    await sendAppointmentCancellation(appointment, reason);
    console.log(`✅ Cancellation notification sent for ${appointmentId}`);
  } catch (error) {
    console.error('Error sending cancellation notification:', error.message);
  }
};