export const appointmentConfirmationTemplate = (appointment) => {
  return {
    subject: `Appointment Confirmation - ${appointment.doctor?.name || 'Your Doctor'}`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; background-color: #f4f4f4; }
          .container { max-width: 600px; margin: 20px auto; background: white; border-radius: 10px; overflow: hidden; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; }
          .header h1 { margin: 0; font-size: 24px; }
          .content { padding: 30px; }
          .appointment-card { background: #f9f9f9; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #667eea; }
          .detail-row { display: flex; justify-content: space-between; margin: 10px 0; padding: 10px; background: white; border-radius: 5px; }
          .detail-label { font-weight: bold; color: #667eea; }
          .btn { display: inline-block; background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin-top: 20px; }
          .footer { text-align: center; padding: 20px; background: #f4f4f4; color: #888; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🏥 Appointment Confirmed!</h1>
            <p style="margin: 10px 0 0 0; opacity: 0.9;">Your appointment has been successfully booked</p>
          </div>
          <div class="content">
            <p>Dear ${appointment.patient?.name || 'Patient'},</p>
            <p>Your appointment with <strong>${appointment.doctor?.name || 'Doctor'}</strong> has been confirmed.</p>
            
            <div class="appointment-card">
              <h3 style="margin-top: 0;">📋 Appointment Details</h3>
              <div class="detail-row">
                <span class="detail-label">Doctor:</span>
                <span>${appointment.doctor?.name || 'N/A'}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">Specialization:</span>
                <span>${appointment.doctor?.specialization || 'N/A'}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">Date:</span>
                <span>${new Date(appointment.date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">Time:</span>
                <span>${appointment.time}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">Reason:</span>
                <span>${appointment.reason || 'Consultation'}</span>
              </div>
            </div>

            <p><strong>📍 Location:</strong> ${appointment.doctor?.address || 'Please contact the clinic for location details'}</p>
            
            <p><strong>Important:</strong></p>
            <ul>
              <li>Please arrive 15 minutes before your appointment time</li>
              <li>Bring your ID and insurance card (if applicable)</li>
              <li>If you need to cancel, please do so at least 24 hours in advance</li>
            </ul>

            <div style="text-align: center;">
              <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/dashboard" class="btn">View My Appointments</a>
            </div>
          </div>
          <div class="footer">
            <p>This is an automated message from DAMS - Doctor Appointment Management System</p>
            <p>© ${new Date().getFullYear()} DAMS. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `,
  };
};

export const appointmentReminderTemplate = (appointment) => {
  return {
    subject: `⏰ Reminder: Appointment Tomorrow at ${appointment.time}`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; background-color: #f4f4f4; }
          .container { max-width: 600px; margin: 20px auto; background: white; border-radius: 10px; overflow: hidden; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
          .header { background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); color: white; padding: 30px; text-align: center; }
          .header h1 { margin: 0; font-size: 24px; }
          .content { padding: 30px; background: #fff9e6; }
          .reminder-box { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #f5576c; }
          .urgent { color: #f5576c; font-weight: bold; }
          .btn { display: inline-block; background: #f5576c; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 10px 5px; }
          .footer { text-align: center; padding: 20px; background: #f4f4f4; color: #888; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>⏰ Appointment Reminder</h1>
            <p style="margin: 10px 0 0 0; opacity: 0.9;">Your appointment is coming up soon!</p>
          </div>
          <div class="content">
            <p>Dear ${appointment.patient?.name || 'Patient'},</p>
            <p class="urgent">This is a friendly reminder that you have an appointment scheduled for tomorrow.</p>
            
            <div class="reminder-box">
              <h3 style="margin-top: 0;">📅 Appointment Details</h3>
              <p><strong>Doctor:</strong> ${appointment.doctor?.name || 'Doctor'}</p>
              <p><strong>Date:</strong> ${new Date(appointment.date).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</p>
              <p><strong>Time:</strong> <span class="urgent">${appointment.time}</span></p>
              <p><strong>Reason:</strong> ${appointment.reason || 'Consultation'}</p>
            </div>

            <p><strong>📝 Before Your Visit:</strong></p>
            <ul>
              <li>✅ Fast if required for your appointment type</li>
              <li>✅ Bring a list of current medications</li>
              <li>✅ Arrive 15 minutes early for paperwork</li>
              <li>✅ Bring your insurance card and ID</li>
            </ul>

            <div style="text-align: center; margin: 30px 0;">
              <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/dashboard" class="btn">View Appointment</a>
            </div>

            <p style="color: #888; font-size: 14px; margin-top: 30px;">
              Need to cancel? Please do so at least 24 hours in advance to avoid cancellation fees.
            </p>
          </div>
          <div class="footer">
            <p>This is an automated reminder from DAMS</p>
          </div>
        </div>
      </body>
      </html>
    `,
  };
};

export const appointmentCancellationTemplate = (appointment, reason = '') => {
  return {
    subject: `❌ Appointment Cancelled`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; background-color: #f4f4f4; }
          .container { max-width: 600px; margin: 20px auto; background: white; border-radius: 10px; overflow: hidden; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; }
          .header h1 { margin: 0; font-size: 24px; }
          .content { padding: 30px; }
          .cancel-box { background: #fff0f0; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #f5576c; }
          .btn { display: inline-block; background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin-top: 20px; }
          .footer { text-align: center; padding: 20px; background: #f4f4f4; color: #888; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>❌ Appointment Cancelled</h1>
          </div>
          <div class="content">
            <p>Dear ${appointment.patient?.name || 'Patient'},</p>
            
            <div class="cancel-box">
              <p style="margin-top: 0;"><strong>Your appointment has been cancelled.</strong></p>
              <p><strong>Doctor:</strong> ${appointment.doctor?.name || 'Doctor'}</p>
              <p><strong>Original Date:</strong> ${new Date(appointment.date).toLocaleDateString()}</p>
              <p><strong>Original Time:</strong> ${appointment.time}</p>
              ${reason ? `<p><strong>Reason:</strong> ${reason}</p>` : ''}
            </div>

            <p>We're sorry to see you go. Would you like to reschedule?</p>

            <div style="text-align: center;">
              <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/doctors" class="btn">Book New Appointment</a>
            </div>

            <p style="margin-top: 30px; color: #888; font-size: 14px;">
              If you didn't cancel this appointment, please contact us immediately.
            </p>
          </div>
          <div class="footer">
            <p>This is an automated message from DAMS</p>
          </div>
        </div>
      </body>
      </html>
    `,
  };
};