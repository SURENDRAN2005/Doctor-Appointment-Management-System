import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { FaCalendar, FaClock, FaUser, FaCheckCircle, FaTimesCircle, FaHourglassHalf } from 'react-icons/fa';

const Dashboard = () => {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');
  const [error, setError] = useState('');

  useEffect(() => {
    fetchAppointments();
  }, [activeTab]);

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      setError('');
      let url;
      
      if (user?.role === 'doctor' || user?.role === 'admin') {
        url = '/api/appointments/doctor/appointments';
      } else {
        url = '/api/appointments/myappointments';
      }

      if (activeTab !== 'all') {
        url += `?status=${activeTab}`;
      }

      const response = await axios.get(url);
      console.log('Appointments API response:', response.data);
      
      // Handle different possible response structures
      let appointmentsData = [];
      if (response.data?.data) {
        // Backend returns: { success: true, data: [...] }
        appointmentsData = Array.isArray(response.data.data) 
          ? response.data.data 
          : response.data.data.appointments || [];
      } else if (response.data?.appointments) {
        // Backend returns: { success: true, appointments: [...] }
        appointmentsData = response.data.appointments;
      } else if (Array.isArray(response.data)) {
        // Backend returns array directly
        appointmentsData = response.data;
      }
      
      setAppointments(appointmentsData);
    } catch (err) {
      console.error('Error fetching appointments:', err);
      setError(err.response?.data?.message || 'Failed to load appointments');
      setAppointments([]); // Ensure appointments is always an array
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (appointmentId, status) => {
    try {
      await axios.put(`/api/appointments/${appointmentId}/status`, {
        status,
      });
      fetchAppointments();
    } catch (err) {
      console.error('Error updating status:', err);
      alert('Failed to update appointment status');
    }
  };

  const cancelAppointment = async (appointmentId) => {
    if (!window.confirm('Are you sure you want to cancel this appointment?')) {
      return;
    }
    try {
      await axios.put(`/api/appointments/${appointmentId}/cancel`);
      fetchAppointments();
    } catch (err) {
      console.error('Error cancelling appointment:', err);
      alert('Failed to cancel appointment');
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      confirmed: 'bg-blue-100 text-blue-800',
      completed: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending': return <FaHourglassHalf className="mr-1" />;
      case 'confirmed': 
      case 'completed': return <FaCheckCircle className="mr-1" />;
      case 'cancelled': return <FaTimesCircle className="mr-1" />;
      default: return null;
    }
  };

  // Loading state
  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">
        Welcome, {user?.name || 'User'}
      </h1>

      {/* User Info Card */}
      <div className="bg-white rounded-xl shadow-md p-6 mb-8">
        <div className="flex items-center space-x-4">
          <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center">
            <FaUser className="text-2xl text-primary-600" />
          </div>
          <div>
            <h2 className="text-xl font-bold">{user?.name}</h2>
            <p className="text-gray-600">{user?.email}</p>
            <p className="text-primary-600 capitalize">{user?.role}</p>
          </div>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
          {error}
        </div>
      )}

      {/* Tabs */}
      <div className="mb-6">
        <div className="flex space-x-2 border-b">
          {['all', 'pending', 'confirmed', 'completed', 'cancelled'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 capitalize ${
                activeTab === tab
                  ? 'border-b-2 border-primary-600 text-primary-600 font-medium'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Appointments List - SAFE CHECK: appointments?.length */}
      {!appointments || appointments.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-xl">
          <p className="text-gray-600 text-lg">No appointments found</p>
        </div>
      ) : (
        <div className="space-y-4">
          {appointments.map((appointment) => (
            <AppointmentCard
              key={appointment._id}
              appointment={appointment}
              userRole={user?.role}
              getStatusColor={getStatusColor}
              getStatusIcon={getStatusIcon}
              updateStatus={updateStatus}
              cancelAppointment={cancelAppointment}
            />
          ))}
        </div>
      )}
    </div>
  );
};

const AppointmentCard = ({
  appointment,
  userRole,
  getStatusColor,
  getStatusIcon,
  updateStatus,
  cancelAppointment,
}) => {
  // Safe access to nested objects
  const isDoctor = userRole === 'doctor' || userRole === 'admin';
  const otherPerson = isDoctor ? appointment?.patient : appointment?.doctor;

  return (
    <div className="bg-white rounded-xl shadow-md p-6">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-lg font-bold mb-2">
            {isDoctor 
              ? `Patient: ${otherPerson?.name || 'Unknown'}` 
              : `Dr. ${otherPerson?.name || 'Unknown'}`
            }
          </h3>
          {isDoctor && otherPerson?.phone && (
            <p className="text-gray-600">Phone: {otherPerson.phone}</p>
          )}
          {!isDoctor && otherPerson?.specialization && (
            <p className="text-primary-600">{otherPerson.specialization}</p>
          )}
        </div>
        <span
          className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(
            appointment?.status || 'pending'
          )}`}
        >
          {getStatusIcon(appointment?.status)}
          {appointment?.status || 'pending'}
        </span>
      </div>

      <div className="grid md:grid-cols-2 gap-4 mb-4">
        <div className="flex items-center text-gray-600">
          <FaCalendar className="mr-2 text-primary-600" />
          <span>{appointment?.date ? new Date(appointment.date).toLocaleDateString() : 'N/A'}</span>
        </div>
        <div className="flex items-center text-gray-600">
          <FaClock className="mr-2 text-primary-600" />
          <span>{appointment?.time || 'N/A'}</span>
        </div>
      </div>

      <div className="mb-4">
        <p className="text-sm text-gray-600">
          <strong>Reason:</strong> {appointment?.reason || 'N/A'}
        </p>
        {appointment?.symptoms && (
          <p className="text-sm text-gray-600">
            <strong>Symptoms:</strong> {appointment.symptoms}
          </p>
        )}
        {appointment?.prescription && (
          <p className="text-sm text-gray-600">
            <strong>Prescription:</strong> {appointment.prescription}
          </p>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex space-x-2">
        {isDoctor && appointment?.status === 'pending' && (
          <>
            <button
              onClick={() => updateStatus(appointment._id, 'confirmed')}
              className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition"
            >
              Confirm
            </button>
            <button
              onClick={() => updateStatus(appointment._id, 'cancelled')}
              className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition"
            >
              Reject
            </button>
          </>
        )}
        {isDoctor && appointment?.status === 'confirmed' && (
          <button
            onClick={() => updateStatus(appointment._id, 'completed')}
            className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition"
          >
            Mark Complete
          </button>
        )}
        {!isDoctor && appointment?.status === 'pending' && (
          <button
            onClick={() => cancelAppointment(appointment._id)}
            className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition"
          >
            Cancel Appointment
          </button>
        )}
      </div>
    </div>
  );
};

export default Dashboard;