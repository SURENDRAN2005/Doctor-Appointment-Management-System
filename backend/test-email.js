import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Appointment from './models/Appointment.js';
import User from './models/User.js';
import { sendAppointmentConfirmation } from './services/emailService.js';

dotenv.config();

async function test() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Find a real patient with email
    const patient = await User.findOne({ 
      role: 'patient', 
      email: { $exists: true, $ne: null } 
    });
    
    if (!patient) {
      console.log('❌ No patient with email found. Create one first.');
      return;
    }
    
    console.log(`👤 Found patient: ${patient.name} <${patient.email}>`);

    // Find a doctor
    const doctor = await User.findOne({ 
      role: 'doctor', 
      isAvailable: true 
    });
    
    if (!doctor) {
      console.log('❌ No available doctor found');
      return;
    }

    // Create test appointment
    const appointment = new Appointment({
      patient: patient._id,
      doctor: doctor._id,
      date: new Date(Date.now() + 24 * 60 * 60 * 1000), // Tomorrow
      time: '10:00 AM',
      reason: 'Test appointment for email notification',
    });
    
    await appointment.save();
    console.log('✅ Test appointment created');

    // Populate and send email
    const populated = await Appointment.findById(appointment._id)
      .populate('patient', 'name email')
      .populate('doctor', 'name email');

    console.log(`📧 Sending email to: ${populated.patient.email}`);
    
    const sent = await sendAppointmentConfirmation(populated);
    
    if (sent) {
      console.log('✅ Email sent successfully!');
      console.log(`📨 Check inbox of: ${populated.patient.email}`);
    } else {
      console.log('❌ Email failed to send');
    }

    // Cleanup (optional)
    // await Appointment.findByIdAndDelete(appointment._id);
    
    await mongoose.disconnect();
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

test();