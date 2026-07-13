import express from 'express';
import {
  bookAppointment,
  getPatientAppointments,
  getDoctorAppointments,
  getAppointment,
  updateAppointmentStatus,
  cancelAppointment,
  getAllAppointments,
} from '../controllers/appointmentController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/', protect, bookAppointment);
router.get('/myappointments', protect, getPatientAppointments);
router.get('/doctor/appointments', protect, authorize('doctor', 'admin'), getDoctorAppointments);
router.get('/:id', protect, getAppointment);
router.put('/:id/status', protect, authorize('doctor', 'admin'), updateAppointmentStatus);
router.put('/:id/cancel', protect, cancelAppointment);

// Admin routes
router.get('/admin/all', protect, authorize('admin'), getAllAppointments);

export default router;