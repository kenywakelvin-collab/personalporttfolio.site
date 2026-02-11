require('dotenv').config();
const express = require('express');
const path = require('path');
const cors = require('cors');
const fs = require('fs');
const nodemailer = require('nodemailer');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

// Load profile data
let profileData;
try {
  const data = fs.readFileSync(path.join(__dirname, 'personal.json'), 'utf8');
  profileData = JSON.parse(data);
} catch (err) {
  console.error('Error loading profile data:', err);
  profileData = { error: 'Profile data not available' };
}

// Setup mail transporter if Gmail creds are provided in .env
let mailTransporter = null;
if (process.env.GMAIL_USER && process.env.GMAIL_PASS) {
  mailTransporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.GMAIL_USER,
      pass: process.env.GMAIL_PASS
    }
  });
}

// API endpoints
app.get('/api/profile', (req, res) => {
  res.json(profileData);
});

// Simple contact form endpoint (logs to console for now)
app.post('/api/contact', (req, res) => {
  const { name, email, message } = req.body;

  if (!name || !email || !message) {
    return res.status(400).json({ success: false, message: 'All fields required' });
  }

  console.log('New message:');
  console.log('From:', name, email);
  console.log('Message:', message);

  // Later → send real email with nodemailer

  if (mailTransporter) {
    const mailOptions = {
      from: `${name} <${process.env.GMAIL_USER}>`,
      to: process.env.EMAIL_TO || process.env.GMAIL_USER,
      subject: `Portfolio contact from ${name}`,
      text: `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`
    };

    mailTransporter.sendMail(mailOptions, (err, info) => {
      if (err) {
        console.error('Error sending email:', err);
        return res.status(500).json({ success: false, message: 'Failed to send email' });
      }

      console.log('Email sent:', info.response || info);
      return res.json({ success: true, message: 'Message sent — thank you!' });
    });
  } else {
    // If mail transporter not configured, keep original behavior
    res.json({ success: true, message: 'Message received – thank you!' });
  }
});

// Catch-all → serve index.html (good for single-page apps)
// app.get('*', (req, res) => {
//   res.sendFile(path.join(__dirname, 'index.html'));
// });

app.listen(PORT, () => {
  console.log(`Portfolio server running → http://localhost:${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
});