import React, { createContext, useState, useContext, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Initialize axios defaults and check for existing token
  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('token');
      
      if (token) {
        // Set token in axios headers
        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        
        try {
          // Fetch user data
          const response = await axios.get('/api/auth/me');
          const userData = response.data.data;
          
          // Block pending doctors from staying logged in
          if (userData?.role === 'doctor' && userData?.isAvailable === false) {
            // Clear invalid session
            localStorage.removeItem('token');
            delete axios.defaults.headers.common['Authorization'];
            setUser(null);
          } else {
            setUser(userData);
          }
        } catch (error) {
          console.error('Token validation failed:', error);
          localStorage.removeItem('token');
          delete axios.defaults.headers.common['Authorization'];
          setUser(null);
        }
      }
      setLoading(false);
    };
    
    initAuth();
  }, []);

  // Login function
  const login = async (email, password) => {
    try {
      const response = await axios.post('/api/auth/login', {
        email,
        password,
      });

      const responseData = response.data;
      
      // Handle pending approval - don't store token, return response for component to handle
      if (responseData.code === 'PENDING_APPROVAL') {
        // Don't show toast here - let Login.jsx handle the pending UI
        return responseData;
      }

      // Normal successful login - extract token and user data
      const { token, ...userData } = responseData.data;
      
      // Store token
      localStorage.setItem('token', token);
      
      // Set axios default header
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      
      // Set user
      setUser(userData);
      
      toast.success('Login successful!');
      return responseData;
      
    } catch (error) {
      const errorCode = error.response?.data?.code;
      const message = error.response?.data?.message || 'Login failed';
      
      // Don't show toast for PENDING_APPROVAL - let Login.jsx handle it
      if (errorCode !== 'PENDING_APPROVAL') {
        toast.error(message);
      }
      
      throw error;
    }
  };

  // Register function
  const register = async (userData) => {
    try {
      const response = await axios.post('/api/auth/register', userData);
      const responseData = response.data;
      
      // Handle pending doctor approval - don't store token
      if (responseData.code === 'PENDING_APPROVAL') {
        // Don't show generic success toast - let Register.jsx show pending UI
        return responseData;
      }

      // Normal successful registration - extract token and user data
      const { token, ...registeredUser } = responseData.data;
      
      // Store token only for non-pending users
      if (token) {
        localStorage.setItem('token', token);
        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        setUser(registeredUser);
        toast.success('Registration successful!');
      }
      
      return responseData;
      
    } catch (error) {
      const message = error.response?.data?.message || 'Registration failed';
      toast.error(message);
      throw error;
    }
  };

  // Logout function
  const logout = () => {
    localStorage.removeItem('token');
    delete axios.defaults.headers.common['Authorization'];
    setUser(null);
    toast.info('Logged out successfully');
  };

  // Check if user is authenticated (with fresh token check)
  const isAuthenticated = () => {
    const token = localStorage.getItem('token');
    return !!token;
  };

  const value = {
    user,
    loading,
    login,
    register,
    logout,
    isAuthenticated: isAuthenticated(),
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthContext;