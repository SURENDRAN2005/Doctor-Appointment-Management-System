import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { FaCheck, FaTimes, FaUserMd, FaClock, FaCheckCircle, FaBan, FaExclamationTriangle } from 'react-icons/fa';

const AdminDoctors = () => {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchDoctors();
  }, []);

  const fetchDoctors = async () => {
    try {
      setLoading(true);
      setError('');
      
      // ✅ CORRECT ENDPOINT: /api/admin/doctors
      const response = await axios.get('/api/admin/doctors');
      
      console.log('API Response:', response.data);
      
      // Handle different possible response structures
      let doctorsData = [];
      
      if (response.data?.data?.doctors) {
        // Backend returns: { success: true, data: { doctors: [...], pagination: {} } }
        doctorsData = response.data.data.doctors;
      } else if (response.data?.doctors) {
        // Backend returns: { success: true, doctors: [...] }
        doctorsData = response.data.doctors;
      } else if (Array.isArray(response.data?.data)) {
        // Backend returns: { success: true, data: [...] }
        doctorsData = response.data.data;
      } else if (Array.isArray(response.data)) {
        // Backend returns array directly
        doctorsData = response.data;
      }
      
      console.log('Parsed doctors:', doctorsData);
      setDoctors(doctorsData);
      
    } catch (error) {
      console.error('Error fetching doctors:', error);
      console.error('Error response:', error.response);
      
      const errorMessage = error.response?.data?.message || 'Failed to load doctors';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const updateDoctorStatus = async (doctorId, isAvailable) => {
    try {
      // ✅ CORRECT ENDPOINT: /api/admin/doctors/:id/status
      await axios.put(`/api/admin/doctors/${doctorId}/status`, {
        isAvailable,
      });
      
      toast.success(`Doctor ${isAvailable ? 'approved' : 'rejected'} successfully!`);
      fetchDoctors(); // Refresh list
    } catch (error) {
      console.error('Error updating doctor status:', error);
      const errorMessage = error.response?.data?.message || 'Failed to update doctor status';
      toast.error(errorMessage);
    }
  };

  const filteredDoctors = doctors.filter(doctor => {
    if (filter === 'pending') return !doctor.isAvailable;
    if (filter === 'approved') return doctor.isAvailable;
    return true;
  });

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Manage Doctors</h1>
        <div className="flex space-x-2">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded-lg transition ${
              filter === 'all'
                ? 'bg-primary-600 text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            All ({doctors.length})
          </button>
          <button
            onClick={() => setFilter('pending')}
            className={`px-4 py-2 rounded-lg transition ${
              filter === 'pending'
                ? 'bg-yellow-500 text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            Pending ({doctors.filter(d => !d.isAvailable).length})
          </button>
          <button
            onClick={() => setFilter('approved')}
            className={`px-4 py-2 rounded-lg transition ${
              filter === 'approved'
                ? 'bg-green-500 text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            Approved ({doctors.filter(d => d.isAvailable).length})
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6 flex items-center">
          <FaExclamationTriangle className="mr-2" />
          {error}
        </div>
      )}

      {filteredDoctors.length === 0 ? (
        <div className="bg-white rounded-xl shadow-md p-12 text-center">
          <FaUserMd className="text-6xl text-gray-300 mx-auto mb-4" />
          <p className="text-gray-600 text-lg mb-2">
            {filter === 'pending'
              ? 'No pending doctor registrations'
              : filter === 'approved'
              ? 'No approved doctors yet'
              : 'No doctors registered yet'}
          </p>
          <p className="text-gray-500 text-sm">
            {filter === 'all' && 'Doctors will appear here once they register'}
          </p>
        </div>
      ) : (
        <div className="grid gap-6">
          {filteredDoctors.map((doctor) => (
            <DoctorCard
              key={doctor._id}
              doctor={doctor}
              onApprove={() => updateDoctorStatus(doctor._id, true)}
              onReject={() => updateDoctorStatus(doctor._id, false)}
            />
          ))}
        </div>
      )}
    </div>
  );
};

const DoctorCard = ({ doctor, onApprove, onReject }) => {
  const isPending = !doctor.isAvailable;

  return (
    <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-primary-500">
      <div className="flex justify-between items-start">
        <div className="flex space-x-4">
          <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center">
            <FaUserMd className="text-2xl text-primary-600" />
          </div>
          
          <div>
            <h3 className="text-xl font-bold mb-1">{doctor.name}</h3>
            <p className="text-gray-600">{doctor.email}</p>
            <p className="text-primary-600 font-medium">{doctor.specialization || 'Not specified'}</p>
            
            <div className="flex flex-wrap gap-2 mt-2 text-sm text-gray-600">
              {doctor.experience && (
                <span className="bg-gray-100 px-2 py-1 rounded">
                  📋 {doctor.experience} years exp.
                </span>
              )}
              {doctor.fees && (
                <span className="bg-gray-100 px-2 py-1 rounded">
                  💰 ${doctor.fees}/consultation
                </span>
              )}
              {doctor.phone && (
                <span className="bg-gray-100 px-2 py-1 rounded">
                  📞 {doctor.phone}
                </span>
              )}
            </div>
            
            {doctor.address && (
              <p className="text-sm text-gray-500 mt-2">📍 {doctor.address}</p>
            )}
          </div>
        </div>

        <div className="flex flex-col items-end space-y-2">
          <span
            className={`px-4 py-2 rounded-full text-sm font-medium flex items-center ${
              isPending
                ? 'bg-yellow-100 text-yellow-800'
                : 'bg-green-100 text-green-800'
            }`}
          >
            {isPending ? (
              <>
                <FaClock className="mr-2" /> Pending Approval
              </>
            ) : (
              <>
                <FaCheckCircle className="mr-2" /> Approved
              </>
            )}
          </span>

          {isPending ? (
            <div className="flex space-x-2">
              <button
                onClick={onApprove}
                className="flex items-center px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition"
                title="Approve Doctor"
              >
                <FaCheck className="mr-2" /> Approve
              </button>
              <button
                onClick={onReject}
                className="flex items-center px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition"
                title="Reject Doctor"
              >
                <FaTimes className="mr-2" /> Reject
              </button>
            </div>
          ) : (
            <button
              onClick={onReject}
              className="flex items-center px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition"
              title="Revoke Approval"
            >
              <FaBan className="mr-2" /> Revoke Approval
            </button>
          )}
        </div>
      </div>

      <div className="mt-4 pt-4 border-t text-sm text-gray-500">
        Registered: {new Date(doctor.createdAt).toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        })}
      </div>
    </div>
  );
};

export default AdminDoctors;