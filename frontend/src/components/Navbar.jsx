import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  FaUser, 
  FaSignOutAlt, 
  FaHome, 
  FaUserMd, 
  FaCalendarCheck,
  FaUserShield,
  FaChartBar,
  FaChevronDown 
} from 'react-icons/fa';

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="bg-white shadow-lg sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <FaCalendarCheck className="text-2xl text-primary-600" />
            <span className="text-xl font-bold text-gray-800">DAMS</span>
          </Link>

          {/* Navigation Links */}
          <div className="flex items-center space-x-6">
            <Link
              to="/"
              className="flex items-center space-x-1 text-gray-700 hover:text-primary-600 transition"
            >
              <FaHome />
              <span>Home</span>
            </Link>

            <Link
              to="/doctors"
              className="flex items-center space-x-1 text-gray-700 hover:text-primary-600 transition"
            >
              <FaUserMd />
              <span>Doctors</span>
            </Link>

            {isAuthenticated ? (
              <>
                <Link
                  to="/dashboard"
                  className="flex items-center space-x-1 text-gray-700 hover:text-primary-600 transition"
                >
                  <FaUser />
                  <span>Dashboard</span>
                </Link>

                {/* Admin Dropdown Menu */}
                {user?.role === 'admin' && (
                  <div className="relative group">
                    <button className="flex items-center space-x-1 text-gray-700 hover:text-primary-600 transition py-2">
                      <FaUserShield />
                      <span>Admin</span>
                      <FaChevronDown className="text-xs" />
                    </button>
                    {/* Dropdown */}
                    <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-xl py-2 invisible group-hover:visible opacity-0 group-hover:opacity-100 transition-all duration-200 z-50 border border-gray-100">
                      <Link
                        to="/admin/doctors"
                        className="block px-4 py-2 text-gray-700 hover:bg-primary-50 hover:text-primary-600 transition"
                      >
                        <FaUserMd className="inline mr-2" /> Manage Doctors
                      </Link>
                      <Link
                        to="/admin/appointments"
                        className="block px-4 py-2 text-gray-700 hover:bg-primary-50 hover:text-primary-600 transition"
                      >
                        <FaCalendarCheck className="inline mr-2" /> Manage Appointments
                      </Link>
                      <Link
                        to="/admin/reports"
                        className="block px-4 py-2 text-gray-700 hover:bg-primary-50 hover:text-primary-600 transition"
                      >
                        <FaChartBar className="inline mr-2" /> Reports & Analytics
                      </Link>
                    </div>
                  </div>
                )}

                {/* User Info & Logout */}
                <div className="flex items-center space-x-4 ml-4 pl-4 border-l border-gray-200">
                  <span className="text-gray-700 text-sm">
                    Hi, <span className="font-medium">{user?.name}</span>
                  </span>
                  <button
                    onClick={handleLogout}
                    className="flex items-center space-x-1 bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition text-sm"
                  >
                    <FaSignOutAlt />
                    <span>Logout</span>
                  </button>
                </div>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-gray-700 hover:text-primary-600 transition"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition"
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;