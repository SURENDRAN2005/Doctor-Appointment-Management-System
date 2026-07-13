import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { FaCalendar, FaClock, FaUser, FaUserMd, FaCheckCircle, FaTimesCircle, FaHourglassHalf, FaSearch, FaFilter } from 'react-icons/fa';

const AdminAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState({
    status: 'all',
    search: '',
    date: '',
  });

  useEffect(() => {
    fetchAppointments();
  }, [filter]);

  const fetchAppointments = async () => {
    try {
      let url = '/api/appointments/admin/all';
      const params = new URLSearchParams();
      
      if (filter.status !== 'all') {
        params.append('status', filter.status);
      }
      
      if (params.toString()) {
        url += `?${params.toString()}`;
      }

      const response = await axios.get(url);
      console.log('Appointments response:', response.data);
      setAppointments(response.data.appointments || []);
    } catch (error) {
      console.error('Error fetching appointments:', error);
      toast.error('Failed to load appointments');
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (appointmentId, status) => {
    try {
      await axios.put(`/api/appointments/${appointmentId}/status`, {
        status,
      });
      toast.success(`Appointment ${status} successfully!`);
      fetchAppointments();
    } catch (error) {
      console.error('Error updating status:', error);
      toast.error('Failed to update appointment');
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

  const filteredAppointments = appointments.filter(apt => {
    if (filter.search) {
      const searchLower = filter.search.toLowerCase();
      const patientName = apt.patient?.name?.toLowerCase() || '';
      const doctorName = apt.doctor?.name?.toLowerCase() || '';
      if (!patientName.includes(searchLower) && !doctorName.includes(searchLower)) {
        return false;
      }
    }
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
        <h1 className="text-3xl font-bold">Manage Appointments</h1>
        <div className="text-gray-600">
          Total: <span className="font-bold text-primary-600">{appointments.length}</span>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-md p-6 mb-6">
        <div className="grid md:grid-cols-3 gap-4">
          <div>
            <label className="block text-gray-700 font-medium mb-2">
              <FaSearch className="inline mr-2" /> Search
            </label>
            <input
              type="text"
              value={filter.search}
              onChange={(e) => setFilter({ ...filter, search: e.target.value })}
              placeholder="Patient or Doctor name..."
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-600"
            />
          </div>

          <div>
            <label className="block text-gray-700 font-medium mb-2">
              <FaFilter className="inline mr-2" /> Status
            </label>
            <select
              value={filter.status}
              onChange={(e) => setFilter({ ...filter, status: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-600"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>

          <div>
            <label className="block text-gray-700 font-medium mb-2">
              <FaCalendar className="inline mr-2" /> Date
            </label>
            <input
              type="date"
              value={filter.date}
              onChange={(e) => setFilter({ ...filter, date: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-600"
            />
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid md:grid-cols-4 gap-4 mb-6">
        <StatCard
          title="Pending"
          count={appointments.filter(a => a.status === 'pending').length}
          color="bg-yellow-500"
          icon={<FaHourglassHalf />}
        />
        <StatCard
          title="Confirmed"
          count={appointments.filter(a => a.status === 'confirmed').length}
          color="bg-blue-500"
          icon={<FaCheckCircle />}
        />
        <StatCard
          title="Completed"
          count={appointments.filter(a => a.status === 'completed').length}
          color="bg-green-500"
          icon={<FaCheckCircle />}
        />
        <StatCard
          title="Cancelled"
          count={appointments.filter(a => a.status === 'cancelled').length}
          color="bg-red-500"
          icon={<FaTimesCircle />}
        />
      </div>

      {/* Appointments Table */}
      {filteredAppointments.length === 0 ? (
        <div className="bg-white rounded-xl shadow-md p-12 text-center">
          <FaCalendar className="text-6xl text-gray-300 mx-auto mb-4" />
          <p className="text-gray-600 text-lg">No appointments found</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Patient
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Doctor
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date & Time
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredAppointments.map((appointment) => (
                  <tr key={appointment._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="flex items-center">
                        <FaUser className="text-gray-400 mr-2" />
                        <div>
                          <p className="font-medium">{appointment.patient?.name || 'N/A'}</p>
                          <p className="text-sm text-gray-500">{appointment.patient?.email || ''}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center">
                        <FaUserMd className="text-gray-400 mr-2" />
                        <div>
                          <p className="font-medium">{appointment.doctor?.name || 'N/A'}</p>
                          <p className="text-sm text-gray-500">{appointment.doctor?.specialization || ''}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center">
                        <FaCalendar className="text-gray-400 mr-2" />
                        <span>{new Date(appointment.date).toLocaleDateString()}</span>
                      </div>
                      <div className="flex items-center mt-1">
                        <FaClock className="text-gray-400 mr-2" />
                        <span>{appointment.time}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(appointment.status)}`}>
                        {getStatusIcon(appointment.status)}
                        {appointment.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex space-x-2">
                        {appointment.status === 'pending' && (
                          <>
                            <button
                              onClick={() => updateStatus(appointment._id, 'confirmed')}
                              className="text-green-600 hover:text-green-800"
                              title="Confirm"
                            >
                              <FaCheckCircle className="text-xl" />
                            </button>
                            <button
                              onClick={() => updateStatus(appointment._id, 'cancelled')}
                              className="text-red-600 hover:text-red-800"
                              title="Cancel"
                            >
                              <FaTimesCircle className="text-xl" />
                            </button>
                          </>
                        )}
                        {appointment.status === 'confirmed' && (
                          <button
                            onClick={() => updateStatus(appointment._id, 'completed')}
                            className="text-blue-600 hover:text-blue-800"
                            title="Mark Complete"
                          >
                            <FaCheckCircle className="text-xl" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

const StatCard = ({ title, count, color, icon }) => (
  <div className={`${color} text-white rounded-xl shadow-md p-6`}>
    <div className="flex justify-between items-center">
      <div>
        <p className="text-sm opacity-90">{title}</p>
        <p className="text-3xl font-bold">{count}</p>
      </div>
      <div className="text-4xl opacity-50">{icon}</div>
    </div>
  </div>
);

export default AdminAppointments;