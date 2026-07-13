import express from 'express';
import {
  getAllDoctors,
  getDoctorById,
  getDoctorSlots,
  updateAvailability,
  getAllDoctorsAdmin,
  updateDoctorStatus,
} from '../controllers/doctorController.js';
import { protect, authorize, optionalAuth } from '../middleware/authMiddleware.js';




const router = express.Router();

router.get('/', optionalAuth, getAllDoctors);
router.get('/:id', getDoctorById);
router.get('/:id/slots', getDoctorSlots);
router.put('/availability', protect, authorize('doctor'), updateAvailability);

// Admin routes
router.get('/admin/all', protect, authorize('admin'), getAllDoctorsAdmin);
router.put('/admin/:id/status', protect, authorize('admin'), updateDoctorStatus);



export default router;