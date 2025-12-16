// server.js - main app
require('dotenv').config();
const express = require('express');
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
app.get('/', (req, res) => {
  console.log("root");
  res.json({ message: 'Welcome to the Geospatial Data API' });
});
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


app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});