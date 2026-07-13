import React from 'react';
import { Link } from 'react-router-dom';
import { FaCalendarCheck, FaUserMd, FaClock, FaShieldAlt } from 'react-icons/fa';

const Home = () => {
  return (
    <div className="space-y-16">
      {/* Hero Section */}
      <section className="text-center py-20 bg-gradient-to-r from-primary-600 to-primary-800 rounded-2xl text-white">
        <h1 className="text-5xl font-bold mb-6">
          Doctor Appointment Management System
        </h1>
        <p className="text-xl mb-8 max-w-2xl mx-auto">
          Book appointments with top doctors easily. Manage your healthcare
          appointments online, 24/7.
        </p>
        <div className="flex justify-center space-x-4">
          <Link
            to="/doctors"
            className="bg-white text-primary-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition"
          >
            Find Doctors
          </Link>
          <Link
            to="/register"
            className="bg-primary-700 text-white px-8 py-3 rounded-lg font-semibold hover:bg-primary-800 transition"
          >
            Get Started
          </Link>
        </div>
      </section>

      {/* Features Section */}
      <section>
        <h2 className="text-3xl font-bold text-center mb-12">Why Choose Us?</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          <FeatureCard
            icon={<FaCalendarCheck className="text-4xl text-primary-600" />}
            title="Easy Booking"
            description="Book appointments with just a few clicks, anytime, anywhere"
          />
          <FeatureCard
            icon={<FaUserMd className="text-4xl text-primary-600" />}
            title="Expert Doctors"
            description="Access to experienced and verified healthcare professionals"
          />
          <FeatureCard
            icon={<FaClock className="text-4xl text-primary-600" />}
            title="24/7 Availability"
            description="Our platform is available round the clock for your convenience"
          />
          <FeatureCard
            icon={<FaShieldAlt className="text-4xl text-primary-600" />}
            title="Secure & Private"
            description="Your medical data is protected with enterprise-grade security"
          />
        </div>
      </section>

      {/* How It Works */}
      <section className="bg-gray-100 py-16 rounded-2xl">
        <h2 className="text-3xl font-bold text-center mb-12">How It Works</h2>
        <div className="grid md:grid-cols-3 gap-8">
          <StepCard
            number="1"
            title="Search Doctors"
            description="Browse through our list of qualified doctors and specialists"
          />
          <StepCard
            number="2"
            title="Book Appointment"
            description="Choose your preferred date and time slot for consultation"
          />
          <StepCard
            number="3"
            title="Get Care"
            description="Visit the doctor at scheduled time and get quality healthcare"
          />
        </div>
      </section>

      {/* CTA Section */}
      <section className="text-center py-12">
        <h2 className="text-3xl font-bold mb-4">Ready to Get Started?</h2>
        <p className="text-gray-600 mb-8">
          Join thousands of patients who trust us for their healthcare needs
        </p>
        <Link
          to="/register"
          className="bg-primary-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-primary-700 transition inline-block"
        >
          Create Free Account
        </Link>
      </section>
    </div>
  );
};

const FeatureCard = ({ icon, title, description }) => (
  <div className="bg-white p-6 rounded-xl shadow-md text-center card-hover">
    <div className="mb-4 flex justify-center">{icon}</div>
    <h3 className="text-xl font-semibold mb-2">{title}</h3>
    <p className="text-gray-600">{description}</p>
  </div>
);

const StepCard = ({ number, title, description }) => (
  <div className="text-center">
    <div className="w-16 h-16 bg-primary-600 text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4">
      {number}
    </div>
    <h3 className="text-xl font-semibold mb-2">{title}</h3>
    <p className="text-gray-600">{description}</p>
  </div>
);

export default Home;