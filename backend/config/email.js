import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

// Create transporter for sending emails
const transporter = nodemailer.createTransport({
  host: 'smtp.gmail.com',
  port: 587,
  secure: false,
  requireTLS: true,
  auth: {
    user: process.env.EMAIL_USER,      // ← YOUR Gmail (sender)
    pass: process.env.EMAIL_PASSWORD,  // ← Your App Password
  },
  family: 4, // Force IPv4
  tls: {
    rejectUnauthorized: false,
  },
});

// Verify connection
transporter.verify((error, success) => {
  if (error) {
    console.error('❌ Email sender configuration error:', error.message);
  } else {
    console.log('✅ Email sender ready:', process.env.EMAIL_USER);
  }
});

export default transporter;