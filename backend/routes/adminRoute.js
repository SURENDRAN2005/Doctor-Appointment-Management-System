import express from 'express';
import User from '../models/User.js';
import Appointment from '../models/Appointment.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

// ============================================================================
// 📊 DASHBOARD STATISTICS
// ============================================================================

// @desc    Get comprehensive dashboard statistics
// @route   GET /api/admin/stats
// @access  Private/Admin
router.get('/stats', protect, authorize('admin'), async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalPatients = await User.countDocuments({ role: 'patient' });
    const totalDoctors = await User.countDocuments({ role: 'doctor' });
    const approvedDoctors = await User.countDocuments({ role: 'doctor', isAvailable: true });
    const pendingDoctors = await User.countDocuments({ role: 'doctor', isAvailable: false });

    const totalAppointments = await Appointment.countDocuments();
    const pendingAppointments = await Appointment.countDocuments({ status: 'pending' });
    const confirmedAppointments = await Appointment.countDocuments({ status: 'confirmed' });
    const completedAppointments = await Appointment.countDocuments({ status: 'completed' });
    const cancelledAppointments = await Appointment.countDocuments({ status: 'cancelled' });

    const completedApts = await Appointment.find({ status: 'completed', paymentStatus: 'paid' });
    const totalRevenue = completedApts.reduce((sum, apt) => sum + (apt.paymentAmount || 0), 0);

    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    
    const newRegistrations = await User.countDocuments({ 
      createdAt: { $gte: weekAgo } 
    });
    const newAppointments = await Appointment.countDocuments({ 
      createdAt: { $gte: weekAgo } 
    });

    res.status(200).json({
      success: true,
      data: {
        users: {
          total: totalUsers,
          patients: totalPatients,
          doctors: {
            total: totalDoctors,
            approved: approvedDoctors,
            pending: pendingDoctors,
          },
        },
        appointments: {
          total: totalAppointments,
          pending: pendingAppointments,
          confirmed: confirmedAppointments,
          completed: completedAppointments,
          cancelled: cancelledAppointments,
        },
        financial: {
          totalRevenue,
          currency: 'USD',
        },
        activity: {
          newRegistrationsLast7Days: newRegistrations,
          newAppointmentsLast7Days: newAppointments,
        },
        metrics: {
          completionRate: totalAppointments > 0 
            ? ((completedAppointments / totalAppointments) * 100).toFixed(2) 
            : 0,
          cancellationRate: totalAppointments > 0 
            ? ((cancelledAppointments / totalAppointments) * 100).toFixed(2) 
            : 0,
          patientToDoctorRatio: totalDoctors > 0 
            ? (totalPatients / totalDoctors).toFixed(1) 
            : 0,
        },
      },
    });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching statistics',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
});

// ============================================================================
// 👥 USER MANAGEMENT
// ============================================================================

// @desc    Get all users with filtering and pagination
// @route   GET /api/admin/users
// @access  Private/Admin
router.get('/users', protect, authorize('admin'), async (req, res) => {
  try {
    const { role, search, page = 1, limit = 20 } = req.query;
    const query = {};
    
    if (role && ['patient', 'doctor', 'admin'].includes(role)) {
      query.role = role;
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    const users = await User.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await User.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        users,
        pagination: {
          total,
          page: parseInt(page),
          pages: Math.ceil(total / limit),
          limit: parseInt(limit),
        },
      },
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching users',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
});

// @desc    Approve or reject doctor registration
// @route   PUT /api/admin/doctors/:id/status
// @access  Private/Admin
router.put('/doctors/:id/status', protect, authorize('admin'), async (req, res) => {
  try {
    const { isAvailable, rejectionReason } = req.body;

    const doctor = await User.findById(req.params.id);

    if (!doctor || doctor.role !== 'doctor') {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found',
      });
    }

    doctor.isAvailable = isAvailable;
    if (rejectionReason && !isAvailable) {
      doctor.rejectionReason = rejectionReason;
    }
    
    await doctor.save();

    res.status(200).json({
      success: true,
      message: `Doctor ${isAvailable ? 'approved' : 'rejected'} successfully`,
      data: doctor,
    });
  } catch (error) {
    console.error('Update doctor status error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating doctor status',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
});

// @desc    Get all doctors with filtering
// @route   GET /api/admin/doctors
// @access  Private/Admin
router.get('/doctors', protect, authorize('admin'), async (req, res) => {
  try {
    const { status, specialization, search, page = 1, limit = 20 } = req.query;

    const query = { role: 'doctor' };

    if (status === 'approved') {
      query.isAvailable = true;
    } else if (status === 'pending') {
      query.isAvailable = false;
    }

    if (specialization) {
      query.specialization = { $regex: specialization, $options: 'i' };
    }

    if (search) {
      query.name = { $regex: search, $options: 'i' };
    }

    const doctors = await User.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await User.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        doctors,
        pagination: {
          total,
          page: parseInt(page),
          pages: Math.ceil(total / limit),
          limit: parseInt(limit),
        },
      },
    });
  } catch (error) {
    console.error('Get doctors error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching doctors',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
});

// ============================================================================
// 📅 APPOINTMENT MANAGEMENT
// ============================================================================

// @desc    Get all appointments with advanced filtering
// @route   GET /api/admin/appointments
// @access  Private/Admin
router.get('/appointments', protect, authorize('admin'), async (req, res) => {
  try {
    const { 
      status, 
      doctorId, 
      patientId, 
      startDate, 
      endDate,
      page = 1, 
      limit = 20 
    } = req.query;

    const query = {};

    if (status && ['pending', 'confirmed', 'completed', 'cancelled'].includes(status)) {
      query.status = status;
    }

    if (doctorId) {
      query.doctor = doctorId;
    }

    if (patientId) {
      query.patient = patientId;
    }

    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    const appointments = await Appointment.find(query)
      .populate('patient', 'name email phone')
      .populate('doctor', 'name email specialization fees')
      .sort({ date: -1, time: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Appointment.countDocuments(query);

    const revenue = appointments
      .filter(apt => apt.status === 'completed' && apt.paymentStatus === 'paid')
      .reduce((sum, apt) => sum + (apt.paymentAmount || 0), 0);

    res.status(200).json({
      success: true,
      data: {
        appointments,
        summary: {
          total,
          revenue,
          currency: 'USD',
        },
        pagination: {
          total,
          page: parseInt(page),
          pages: Math.ceil(total / limit),
          limit: parseInt(limit),
        },
      },
    });
  } catch (error) {
    console.error('Get appointments error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching appointments',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
});

// @desc    Update appointment status and details
// @route   PUT /api/admin/appointments/:id
// @access  Private/Admin
router.put('/appointments/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const { 
      status, 
      prescription, 
      notes, 
      paymentStatus,
      paymentAmount 
    } = req.body;

    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found',
      });
    }

    if (status) appointment.status = status;
    if (prescription) appointment.prescription = prescription;
    if (notes) appointment.notes = notes;
    if (paymentStatus) appointment.paymentStatus = paymentStatus;
    if (paymentAmount !== undefined) appointment.paymentAmount = paymentAmount;

    await appointment.save();

    const updatedAppointment = await Appointment.findById(appointment._id)
      .populate('patient', 'name email phone')
      .populate('doctor', 'name email specialization');

    res.status(200).json({
      success: true,
      message: 'Appointment updated successfully',
      data: updatedAppointment,
    });
  } catch (error) {
    console.error('Update appointment error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating appointment',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
});

// ============================================================================
// 📈 REPORTS & EXPORTS
// ============================================================================

// @desc    Generate report for date range
// @route   GET /api/admin/reports
// @access  Private/Admin
router.get('/reports', protect, authorize('admin'), async (req, res) => {
  try {
    const { startDate, endDate, type = 'summary' } = req.query;

    if (!startDate || !endDate) {
      return res.status(400).json({
        success: false,
        message: 'startDate and endDate are required',
      });
    }

    const start = new Date(startDate);
    const end = new Date(endDate);
    end.setHours(23, 59, 59, 999);

    const dateQuery = { createdAt: { $gte: start, $lte: end } };

    let report = {
      period: { startDate, endDate },
      generatedAt: new Date().toISOString(),
    };

    if (type === 'financial' || type === 'summary') {
      const completedApts = await Appointment.find({
        ...dateQuery,
        status: 'completed',
        paymentStatus: 'paid'
      });
      
      const totalRevenue = completedApts.reduce((sum, apt) => sum + (apt.paymentAmount || 0), 0);
      const avgConsultationFee = completedApts.length > 0 
        ? (totalRevenue / completedApts.length).toFixed(2) 
        : 0;

      report.financial = {
        totalRevenue,
        averageConsultationFee: avgConsultationFee,
        completedAppointments: completedApts.length,
        currency: 'USD',
      };
    }

    if (type === 'detailed' || type === 'summary') {
      const appointmentStats = await Appointment.aggregate([
        { $match: { createdAt: { $gte: start, $lte: end } } },
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 },
          }
        }
      ]);

      report.appointments = {
        byStatus: appointmentStats.reduce((acc, stat) => {
          acc[stat._id] = { count: stat.count };
          return acc;
        }, {}),
      };

      const newPatients = await User.countDocuments({
        role: 'patient',
        createdAt: { $gte: start, $lte: end }
      });

      report.patientGrowth = { newRegistrations: newPatients };
    }

    res.status(200).json({
      success: true,
      data: report,
    });

  } catch (error) {
    console.error('Generate report error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while generating report',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
});

// @desc    Export appointments as JSON or CSV
// @route   GET /api/admin/export/appointments
// @access  Private/Admin
router.get('/export/appointments', protect, authorize('admin'), async (req, res) => {
  try {
    const { startDate, endDate, format = 'json' } = req.query;

    const query = {};
    if (startDate && endDate) {
      query.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    const appointments = await Appointment.find(query)
      .populate('patient', 'name email phone')
      .populate('doctor', 'name email specialization')
      .sort({ createdAt: -1 });

    if (format === 'json') {
      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Content-Disposition', `attachment; filename=appointments-export.json`);
      res.json({
        success: true,
        count: appointments.length,
        data: appointments,
      });
    } else if (format === 'csv') {
      const csvHeaders = ['ID', 'Patient', 'Patient Email', 'Doctor', 'Specialization', 'Date', 'Time', 'Status', 'Amount'];
      const csvRows = appointments.map(apt => [
        apt._id,
        apt.patient?.name || '',
        apt.patient?.email || '',
        apt.doctor?.name || '',
        apt.doctor?.specialization || '',
        new Date(apt.date).toLocaleDateString(),
        apt.time,
        apt.status,
        apt.paymentAmount || 0,
      ]);

      const csvContent = [
        csvHeaders.join(','),
        ...csvRows.map(row => row.map(cell => `"${cell}"`).join(','))
      ].join('\n');

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename=appointments-export.csv`);
      res.send(csvContent);
    }

  } catch (error) {
    console.error('Export error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while exporting data',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
});

export default router;