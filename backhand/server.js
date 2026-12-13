const express = require('express');
const cors = require('cors');
require('dotenv').config();
const { getDbStatus } = require('../database/normalDb');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/flights', require('./routes/flights'));
app.use('/api/projects', require('./routes/projects'));

app.get('/api/status', (req, res) => {
  res.json({ 
    status: 'online', 
    database: 'connected',
    db_type: 'Normal Database (Local File)',
    db_info: getDbStatus()
  });
});

app.listen(PORT, () => {
  console.log(`AeroLaunch Backend Service running on port ${PORT}`);
});
