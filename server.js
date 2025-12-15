// server.js - main app
require('dotenv').config();
const express = require('express');
//const rateLimit = require('express-rate-limit');  // prevents overusing 3rd party APIs
const connectDB = require('./config/db');

const geoRoutes = require('./routes/geo.route.js');

const app = express();
const PORT = process.env.PORT || 5000;

// connect to MongoDB
//connectDB();
connectDB().catch(err => {
  console.error('MongoDB connection failed:', err);
});

// sanity check
app.use((req, res, next) => {
  console.log('HIT:', req.method, req.url);
  next();
});

// middlewares
app.use(express.json());

// === test ===
app.get('/test', async (req, res) => {
  try {
    res.status(200).json({ message: 'Server & MongoDB are working!' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// routes
app.use('/api/geo-data', geoRoutes);

// global error handler
app.use((err, req, res, next) => {
  console.error(err);
  const status = err.statusCode || 500;
  res.status(status).json({ error: err.message || 'Server error' });
});

// rate limit for general endpoints (protects the server)
// const generalLimiter = rateLimit({
//   windowMs: 60 * 1000, // 1 minute
//   max: 200
// });
// app.use(generalLimiter);

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});