import transporter from '../config/email.js';
import {
  appointmentConfirmationTemplate,
  appointmentReminderTemplate,
  appointmentCancellationTemplate,
} from '../utils/emailTemplates.js';

// Send confirmation to PATIENT's email (from database)
export const sendAppointmentConfirmation = async (appointment) => {
  try {
    // Get recipient from database - NOT from .env!
    const recipientEmail = appointment.patient?.email;
    
    if (!recipientEmail) {
      console.log('⚠️  No patient email found for appointment:', appointment._id);
      return false;
    }

    console.log(`📧 Sending confirmation to: ${recipientEmail}`);

    const emailData = appointmentConfirmationTemplate(appointment);

    const mailOptions = {
      from: `"DAMS - Doctor Appointment System" <${process.env.EMAIL_USER}>`, // Sender from .env
      to: recipientEmail,  // ← Recipient from DATABASE ✅
      subject: emailData.subject,
      html: emailData.html,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`✅ Confirmation sent to ${recipientEmail}:`, info.messageId);
    return true;
    
  } catch (error) {
    console.error('❌ Error sending confirmation:', error.message);
    return false;
  }
};

// Send reminder to PATIENT's email (from database)
export const sendAppointmentReminder = async (appointment) => {
  try {
    const recipientEmail = appointment.patient?.email;
    
    if (!recipientEmail) {
      console.log('⚠️  No patient email found for appointment:', appointment._id);
      return false;
    }

    console.log(`📧 Sending reminder to: ${recipientEmail}`);

    const emailData = appointmentReminderTemplate(appointment);

    const mailOptions = {
      from: `"DAMS" <${process.env.EMAIL_USER}>`,  // Sender from .env
      to: recipientEmail,  // ← Recipient from DATABASE ✅
      subject: emailData.subject,
      html: emailData.html,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`✅ Reminder sent to ${recipientEmail}:`, info.messageId);
    return true;
    
  } catch (error) {
    console.error('❌ Error sending reminder:', error.message);
    return false;
  }
};

// Send cancellation to PATIENT's email (from database)
export const sendAppointmentCancellation = async (appointment, reason = '') => {
  try {
    const recipientEmail = appointment.patient?.email;
    
    if (!recipientEmail) {
      console.log('⚠️  No patient email found for appointment:', appointment._id);
      return false;
    }

    console.log(`📧 Sending cancellation to: ${recipientEmail}`);

    const emailData = appointmentCancellationTemplate(appointment, reason);

    const mailOptions = {
      from: `"DAMS" <${process.env.EMAIL_USER}>`,  // Sender from .env
      to: recipientEmail,  // ← Recipient from DATABASE ✅
      subject: emailData.subject,
      html: emailData.html,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`✅ Cancellation sent to ${recipientEmail}:`, info.messageId);
    return true;
    
  } catch (error) {
    console.error('❌ Error sending cancellation:', error.message);
    return false;
  }
};