import mongoose from 'mongoose';

const appointmentSchema = new mongoose.Schema({
  patient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  doctor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  date: {
    type: Date,
    required: true,
  },
  time: {
    type: String,
    required: true,
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'cancelled', 'completed'],
    default: 'pending',
  },
  reason: {
    type: String,
    trim: true,
    required: true,
  },
  symptoms: {
    type: String,
    trim: true,
  },
  prescription: {
    type: String,
    trim: true,
  },
  notes: {
    type: String,
    trim: true,
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid'],
    default: 'pending',
  },
  paymentAmount: {
    type: Number,
    default: 0,
  },
  // 🔔 Email notification fields
  reminderSent: {
    type: Boolean,
    default: false,
  },
  reminderSentAt: {
    type: Date,
  },
}, {
  timestamps: true,
});

// Index for better query performance
appointmentSchema.index({ patient: 1, date: 1 });
appointmentSchema.index({ doctor: 1, date: 1 });

// Virtual for appointment duration
appointmentSchema.virtual('duration').get(function() {
  return 30; // Default 30 minutes
});

const Appointment = mongoose.model('Appointment', appointmentSchema);

export default Appointment;