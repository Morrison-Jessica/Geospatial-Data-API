// ./routes/geo.js
const express = require('express');
const router = express.Router();
const geoController = require('../controllers/geoController');
const rateLimit = require('express-rate-limit');

// Rate limiter for external API fetch route 
const externalApiLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 30, // max 30 requests per IP per minute to external endpoint
  message: { error: 'Too many requests to external API. Try again later.' }
});

// 1) external fetch: GET /api/geo-data/external?lat=..&lon=..
router.get('/external', externalApiLimiter, geoController.fetchExternalByCoords);

// 2) save posted geo data: POST /api/geo-data
router.post('/', geoController.saveGeoData);

// 3) get all stored geo data (with optional filters)
router.get('/', geoController.getAllGeoData);

// 4) get one by id
router.get('/:id', geoController.getGeoDataById);

module.exports = router;
