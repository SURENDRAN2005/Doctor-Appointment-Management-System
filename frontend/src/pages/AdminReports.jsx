import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { FaChartBar, FaUsers, FaUserMd, FaCalendarCheck, FaDownload, FaFilePdf, FaExclamationTriangle } from 'react-icons/fa';

const AdminReports = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [dateRange, setDateRange] = useState({
    start: new Date(new Date().setMonth(new Date().getMonth() - 1)).toISOString().split('T')[0],
    end: new Date().toISOString().split('T')[0],
  });

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      setError('');
      
      console.log('Fetching stats from /api/admin/stats...');
      const response = await axios.get('/api/admin/stats');
      
      console.log('Stats response:', response.data);
      
      // Handle different response structures
      let statsData = response.data.data;
      
      if (!statsData) {
        throw new Error('No data received from API');
      }
      
      console.log('Parsed stats:', statsData);
      setStats(statsData);
      
    } catch (error) {
      console.error('Error fetching stats:', error);
      console.error('Error response:', error.response);
      
      const errorMessage = error.response?.data?.message || 'Failed to load statistics';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const generateReport = () => {
    if (!stats) {
      toast.error('No data available to generate report');
      return;
    }

    // Create report data
    const reportData = {
      generatedAt: new Date().toLocaleString(),
      dateRange: {
        start: dateRange.start,
        end: dateRange.end,
      },
      statistics: stats,
    };

    // Create downloadable file
    const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dams-report-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    toast.success('Report downloaded successfully!');
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  // Safe access to nested stats
  const totalUsers = stats?.users?.total || 0;
  const totalPatients = stats?.users?.patients || 0;
  const totalDoctors = stats?.users?.doctors?.total || 0;
  const totalAppointments = stats?.appointments?.total || 0;
  
  const pendingAppointments = stats?.appointments?.pending || 0;
  const confirmedAppointments = stats?.appointments?.confirmed || 0;
  const completedAppointments = stats?.appointments?.completed || 0;
  const cancelledAppointments = stats?.appointments?.cancelled || 0;

  const completionRate = stats?.metrics?.completionRate || 0;
  const cancellationRate = stats?.metrics?.cancellationRate || 0;
  const patientToDoctorRatio = stats?.metrics?.patientToDoctorRatio || 0;

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Reports & Analytics</h1>
        <button
          onClick={generateReport}
          disabled={!stats}
          className="flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <FaDownload className="mr-2" /> Download Report
        </button>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6 flex items-center">
          <FaExclamationTriangle className="mr-2" />
          {error}
        </div>
      )}

      {/* Date Range Filter */}
      <div className="bg-white rounded-xl shadow-md p-6 mb-6">
        <h3 className="text-lg font-semibold mb-4">Report Period</h3>
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="block text-gray-700 font-medium mb-2">Start Date</label>
            <input
              type="date"
              value={dateRange.start}
              onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-600"
            />
          </div>
          <div>
            <label className="block text-gray-700 font-medium mb-2">End Date</label>
            <input
              type="date"
              value={dateRange.end}
              onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-600"
            />
          </div>
        </div>
      </div>

      {/* Overview Stats */}
      <div className="grid md:grid-cols-4 gap-6 mb-8">
        <OverviewCard
          title="Total Users"
          value={totalUsers}
          icon={<FaUsers />}
          color="bg-blue-500"
        />
        <OverviewCard
          title="Total Patients"
          value={totalPatients}
          icon={<FaUsers />}
          color="bg-green-500"
        />
        <OverviewCard
          title="Total Doctors"
          value={totalDoctors}
          icon={<FaUserMd />}
          color="bg-purple-500"
        />
        <OverviewCard
          title="Total Appointments"
          value={totalAppointments}
          icon={<FaCalendarCheck />}
          color="bg-orange-500"
        />
      </div>

      {/* Appointment Status Breakdown */}
      <div className="grid md:grid-cols-2 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-md p-6">
          <h3 className="text-xl font-bold mb-4 flex items-center">
            <FaCalendarCheck className="mr-2 text-primary-600" />
            Appointment Status
          </h3>
          <div className="space-y-4">
            <StatusRow
              label="Pending"
              count={pendingAppointments}
              total={totalAppointments || 1}
              color="bg-yellow-500"
            />
            <StatusRow
              label="Confirmed"
              count={confirmedAppointments}
              total={totalAppointments || 1}
              color="bg-blue-500"
            />
            <StatusRow
              label="Completed"
              count={completedAppointments}
              total={totalAppointments || 1}
              color="bg-green-500"
            />
            <StatusRow
              label="Cancelled"
              count={cancelledAppointments}
              total={totalAppointments || 1}
              color="bg-red-500"
            />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6">
          <h3 className="text-xl font-bold mb-4 flex items-center">
            <FaChartBar className="mr-2 text-primary-600" />
            System Overview
          </h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
              <span className="text-gray-700">Patient to Doctor Ratio</span>
              <span className="font-bold text-primary-600">
                {patientToDoctorRatio}:1
              </span>
            </div>
            <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
              <span className="text-gray-700">Completion Rate</span>
              <span className="font-bold text-green-600">
                {completionRate}%
              </span>
            </div>
            <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
              <span className="text-gray-700">Cancellation Rate</span>
              <span className="font-bold text-red-600">
                {cancellationRate}%
              </span>
            </div>
            <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
              <span className="text-gray-700">Pending Rate</span>
              <span className="font-bold text-yellow-600">
                {totalAppointments > 0 ? ((pendingAppointments / totalAppointments) * 100).toFixed(1) : 0}%
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Admin Quick Actions */}
      <div className="bg-gradient-to-r from-primary-600 to-primary-800 rounded-xl shadow-md p-6 text-white">
        <h3 className="text-xl font-bold mb-4">Admin Quick Actions</h3>
        <div className="grid md:grid-cols-3 gap-4">
          <a
            href="/admin/doctors"
            className="bg-white bg-opacity-20 p-4 rounded-lg hover:bg-opacity-30 transition text-center"
          >
            <FaUserMd className="text-3xl mx-auto mb-2" />
            <p className="font-semibold">Manage Doctors</p>
          </a>
          <a
            href="/admin/appointments"
            className="bg-white bg-opacity-20 p-4 rounded-lg hover:bg-opacity-30 transition text-center"
          >
            <FaCalendarCheck className="text-3xl mx-auto mb-2" />
            <p className="font-semibold">Manage Appointments</p>
          </a>
          <button
            onClick={generateReport}
            className="bg-white bg-opacity-20 p-4 rounded-lg hover:bg-opacity-30 transition text-center"
          >
            <FaFilePdf className="text-3xl mx-auto mb-2" />
            <p className="font-semibold">Export Report</p>
          </button>
        </div>
      </div>
    </div>
  );
};

const OverviewCard = ({ title, value, icon, color }) => (
  <div className={`${color} text-white rounded-xl shadow-md p-6`}>
    <div className="flex justify-between items-center">
      <div>
        <p className="text-sm opacity-90">{title}</p>
        <p className="text-4xl font-bold mt-2">{value}</p>
      </div>
      <div className="text-5xl opacity-50">{icon}</div>
    </div>
  </div>
);

const StatusRow = ({ label, count, total, color }) => {
  const percentage = total > 0 ? ((count / total) * 100).toFixed(1) : 0;
  
  return (
    <div>
      <div className="flex justify-between items-center mb-2">
        <span className="text-gray-700 font-medium">{label}</span>
        <span className="text-gray-600">{count} ({percentage}%)</span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-3">
        <div
          className={`${color} h-3 rounded-full transition-all duration-500`}
          style={{ width: `${percentage}%` }}
        ></div>
      </div>
    </div>
  );
};

export default AdminReports;