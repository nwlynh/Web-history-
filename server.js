// Minimal Express server entry point
require('dotenv').config();
const express = require('express');
       const path = require('path');
      
       const app = express();
       const PORT = process.env.PORT || 3000;
      
       // Middleware
       app.use(express.json());
      app.use(express.urlencoded({ extended: true }));
      app.use(require('cors')());
     
      // Serve static assets from the public folder
      app.use(express.static(path.join(__dirname, 'public'
        )));
     
      // **API routes – phải được khai báo BEFORE fallback**
      app.use('/api', require('./routes'));
     
      // Basic health check route
      app.get('/health', (req, res) => {
        res.json({ status: 'ok' });
      });
     
      // Fallback for SPA routes – serve index.html
      app.get('*', (req, res) => {
        res.sendFile(path.join(__dirname, 'public',
        'index.html'));
      });
     
      app.listen(PORT, () => {
        console.log(`Server listening on port ${PORT}`);
      });