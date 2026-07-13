import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { FaSearch, FaStar, FaMapMarkerAlt, FaBriefcase } from 'react-icons/fa';

const Doctors = () => {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [specialization, setSpecialization] = useState('');

  useEffect(() => {
    fetchDoctors();
  }, [searchTerm, specialization]);

  const fetchDoctors = async () => {
    try {
      let url = '/api/doctors';
      const params = new URLSearchParams();
      
      if (searchTerm) params.append('search', searchTerm);
      if (specialization) params.append('specialization', specialization);
      
      if (params.toString()) {
        url += `?${params.toString()}`;
      }

      const response = await axios.get(url);
      setDoctors(response.data.data);
    } catch (error) {
      console.error('Error fetching doctors:', error);
    } finally {
      setLoading(false);
    }
  };

  const specializations = [
    'Cardiologist',
    'Dentist',
    'Dermatologist',
    'General Physician',
    'Neurologist',
    'Orthopedic',
    'Pediatrician',
    'Psychiatrist',
  ];

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">Find Doctors</h1>

      {/* Search and Filter */}
      <div className="bg-white p-6 rounded-xl shadow-md mb-8">
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="block text-gray-700 font-medium mb-2">
              Search
            </label>
            <div className="relative">
              <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by name or specialization..."
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-600"
              />
            </div>
          </div>

          <div>
            <label className="block text-gray-700 font-medium mb-2">
              Specialization
            </label>
            <select
              value={specialization}
              onChange={(e) => setSpecialization(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-600"
            >
              <option value="">All Specializations</option>
              {specializations.map((spec) => (
                <option key={spec} value={spec}>
                  {spec}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Doctors List */}
      {loading ? (
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      ) : doctors.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-600 text-lg">No doctors found</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {doctors.map((doctor) => (
            <DoctorCard key={doctor._id} doctor={doctor} />
          ))}
        </div>
      )}
    </div>
  );
};

const DoctorCard = ({ doctor }) => {
  return (
    <div className="bg-white rounded-xl shadow-md overflow-hidden card-hover">
      <div className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="w-20 h-20 bg-primary-100 rounded-full flex items-center justify-center">
            <span className="text-2xl font-bold text-primary-600">
              {doctor.name.charAt(0)}
            </span>
          </div>
          {doctor.ratings > 0 && (
            <div className="flex items-center bg-yellow-100 px-2 py-1 rounded">
              <FaStar className="text-yellow-500 mr-1" />
              <span className="font-semibold text-yellow-700">
                {doctor.ratings.toFixed(1)}
              </span>
            </div>
          )}
        </div>

        <h3 className="text-xl font-bold mb-1">{doctor.name}</h3>
        <p className="text-primary-600 font-medium mb-3">
          {doctor.specialization || 'General Physician'}
        </p>

        <div className="space-y-2 mb-4">
          {doctor.experience && (
            <div className="flex items-center text-gray-600 text-sm">
              <FaBriefcase className="mr-2" />
              <span>{doctor.experience} years experience</span>
            </div>
          )}
          {doctor.address && (
            <div className="flex items-center text-gray-600 text-sm">
              <FaMapMarkerAlt className="mr-2" />
              <span className="truncate">{doctor.address}</span>
            </div>
          )}
          {doctor.fees && (
            <div className="text-gray-600 text-sm">
              Consultation Fee: ${doctor.fees}
            </div>
          )}
        </div>

        <Link
          to={`/book-appointment/${doctor._id}`}
          className="block w-full bg-primary-600 text-white text-center py-2 rounded-lg hover:bg-primary-700 transition"
        >
          Book Appointment
        </Link>
      </div>
    </div>
  );
};

export default Doctors;