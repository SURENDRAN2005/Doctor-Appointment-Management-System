import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FaEnvelope, FaLock, FaInfoCircle, FaCheckCircle, FaClock } from 'react-icons/fa';
import { toast } from 'react-toastify';

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [loading, setLoading] = useState(false);
  const [pendingInfo, setPendingInfo] = useState(null);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    // Clear pending info when user types
    if (pendingInfo) setPendingInfo(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setPendingInfo(null);

    try {
      await login(formData.email, formData.password);
      
      // Redirect to original page or dashboard
      const from = location.state?.from?.pathname || '/dashboard';
      navigate(from, { replace: true });
      
    } catch (error) {
      const errorCode = error.response?.data?.code;
      const message = error.response?.data?.message || 'Login failed';
      
      // Handle pending doctor approval
      if (errorCode === 'PENDING_APPROVAL') {
        setPendingInfo({
          email: formData.email,
          message: message,
        });
        toast.info('Account pending approval', { 
          autoClose: 6000,
          icon: <FaClock className="text-yellow-600" />
        });
      } else {
        toast.error(message);
      }
      console.error('Login error:', error);
    } finally {
      setLoading(false);
    }
  };

  // Show pending approval notice
  if (pendingInfo) {
    return (
      <div className="max-w-md mx-auto">
        <div className="bg-white rounded-xl shadow-lg p-8">
          <div className="text-center mb-6">
            <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <FaClock className="text-3xl text-yellow-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-800">Account Pending Approval</h2>
          </div>

          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
            <div className="flex items-start">
              <FaInfoCircle className="text-yellow-600 mt-1 mr-3 flex-shrink-0" />
              <p className="text-yellow-800 text-sm">{pendingInfo.message}</p>
            </div>
          </div>

          <div className="bg-gray-50 rounded-lg p-5 mb-6">
            <h4 className="font-semibold text-gray-800 mb-3 flex items-center">
              <FaCheckCircle className="text-green-500 mr-2" />
              What happens next?
            </h4>
            <ul className="space-y-3 text-gray-700 text-sm">
              <li className="flex items-start">
                <span className="bg-primary-100 text-primary-600 rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold mr-3 flex-shrink-0">1</span>
                <span>Our admin team reviews your doctor credentials</span>
              </li>
              <li className="flex items-start">
                <span className="bg-primary-100 text-primary-600 rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold mr-3 flex-shrink-0">2</span>
                <span>You'll receive an email once approved (typically 24-48 hours)</span>
              </li>
              <li className="flex items-start">
                <span className="bg-primary-100 text-primary-600 rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold mr-3 flex-shrink-0">3</span>
                <span>Return here to login and start managing appointments</span>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <p className="text-center text-sm text-gray-600">
              Registered email: <span className="font-medium">{pendingInfo.email}</span>
            </p>
            
            <button
              onClick={() => {
                setPendingInfo(null);
                setFormData({ email: '', password: '' });
              }}
              className="w-full bg-primary-600 text-white py-3 rounded-lg font-semibold hover:bg-primary-700 transition"
            >
              Try Another Account
            </button>
            
            <Link
              to="/"
              className="block text-center text-gray-600 hover:text-primary-600 transition text-sm"
            >
              ← Return to Home
            </Link>
          </div>

          <p className="mt-6 pt-4 border-t text-center text-xs text-gray-500">
            Need help?{' '}
            <a href="mailto:support@dams.com" className="text-primary-600 hover:underline">
              Contact Support
            </a>
          </p>
        </div>
      </div>
    );
  }

  // Normal login form
  return (
    <div className="max-w-md mx-auto">
      <div className="bg-white rounded-xl shadow-lg p-8">
        <h2 className="text-3xl font-bold text-center mb-8">Login to DAMS</h2>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Email */}
          <div>
            <label className="block text-gray-700 font-medium mb-2">
              Email Address
            </label>
            <div className="relative">
              <FaEnvelope className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                disabled={loading}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-600 disabled:bg-gray-100 disabled:cursor-not-allowed"
                placeholder="you@example.com"
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label className="block text-gray-700 font-medium mb-2">
              Password
            </label>
            <div className="relative">
              <FaLock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                required
                disabled={loading}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-600 disabled:bg-gray-100 disabled:cursor-not-allowed"
                placeholder="••••••••"
              />
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary-600 text-white py-3 rounded-lg font-semibold hover:bg-primary-700 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                Logging in...
              </>
            ) : (
              'Login'
            )}
          </button>
        </form>

        <p className="text-center mt-6 text-gray-600">
          Don't have an account?{' '}
          <Link to="/register" className="text-primary-600 hover:underline">
            Register here
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;