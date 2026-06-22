// Minimal Express server entry point
require('dotenv').config();
const express = require('express');
const path = require('path');
const { initializeDatabase } = require('./models/SchemaModel');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(require('cors')());

// Serve static assets from the public folder
app.use(express.static(path.join(__dirname, 'public')));

// **API routes – phải được khai báo BEFORE fallback**
app.use('/api', require('./routes'));

// Basic health check route
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Trang quản trị
app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'admin.html'));
});

// Fallback for SPA routes – serve index.html
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

initializeDatabase()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server listening on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Loi khoi tao database:', err.message);
    process.exit(1);
  });