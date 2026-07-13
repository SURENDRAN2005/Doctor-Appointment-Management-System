import React from 'react';
import { Link } from 'react-router-dom';
import { FaClock, FaCheckCircle, FaEnvelope, FaHome } from 'react-icons/fa';

const PendingApproval = () => {
  return (
    <div className="max-w-lg mx-auto text-center py-12">
      <div className="bg-white rounded-xl shadow-lg p-8">
        <div className="w-20 h-20 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <FaClock className="text-4xl text-yellow-600" />
        </div>
        
        <h1 className="text-2xl font-bold mb-4">Registration Pending Approval</h1>
        
        <p className="text-gray-600 mb-6">
          Thank you for registering as a doctor! Your account is currently under review by our admin team.
        </p>
        
        <div className="bg-gray-50 rounded-lg p-6 mb-6 text-left">
          <h3 className="font-semibold mb-3 flex items-center">
            <FaCheckCircle className="text-green-500 mr-2" />
            What happens next?
          </h3>
          <ul className="space-y-3 text-gray-700">
            <li className="flex items-start">
              <span className="bg-primary-100 text-primary-600 rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold mr-3 flex-shrink-0">1</span>
              <span>Our admin team reviews your professional details</span>
            </li>
            <li className="flex items-start">
              <span className="bg-primary-100 text-primary-600 rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold mr-3 flex-shrink-0">2</span>
              <span>You receive an email notification once approved (usually within 24-48 hours)</span>
            </li>
            <li className="flex items-start">
              <span className="bg-primary-100 text-primary-600 rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold mr-3 flex-shrink-0">3</span>
              <span>Login to your account and start managing appointments!</span>
            </li>
          </ul>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            to="/login"
            className="px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition font-medium"
          >
            Return to Login
          </Link>
          <Link
            to="/"
            className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition font-medium flex items-center justify-center"
          >
            <FaHome className="mr-2" />
            Home
          </Link>
        </div>
        
        <p className="mt-6 text-sm text-gray-500">
          Questions? Contact us at{' '}
          <a href="mailto:support@dams.com" className="text-primary-600 hover:underline">
            support@dams.com
          </a>
        </p>
      </div>
    </div>
  );
};

export default PendingApproval;