// /controllers/geoController.js
const axios = require('axios');
require('dotenv').config();
const https = require('https');
const GeoData = require('../models/GeoData.models');
const mongoose = require('mongoose');

/*
  Controller functions:

  - fetchExternalByCoords: calls WeatherAPI with lat/lon, returns parsed response

  - saveGeoData: saves incoming geospatial JSON to MongoDB

  - getAllGeoData: retrieves stored docs, supports date range and near (radius) filtering

  - getGeoDataById: get specific doc
*/



const WEATHERAPI_KEY = process.env.WEATHERAPI_KEY; // required for external fetch
console.log('WEATHER KEY:', process.env.WEATHERAPI_KEY);



// Helper: validate lat/lon numbers
const validateLatLon = (lat, lon) => {
  const nLat = parseFloat(lat);
  const nLon = parseFloat(lon);
  if (Number.isNaN(nLat) || Number.isNaN(nLon)) return null;
  return { lat: nLat, lon: nLon };

  
};
// ==================================
// ==== FETCH EXTERNAL BY COORDS ====
// ==================================
// calls WeatherAPI lat/lon, returns parsed response
exports.fetchExternalByCoords = async (req, res, next) => {
  console.log('QUERY:', req.query);

const { lat, lon } = req.query;

if (!lat || !lon) {
  return res.status(400).json({ error: 'lat and lon are required' });
}
  try {
    const { lat, lon } = req.query;
    const coords = validateLatLon(lat, lon);
    if (!coords) return res.status(400).json({ error: 'lat and lon query params required and must be numbers' });
    console.log('Fetching WeatherAPI for coords:', coords);  // debug
    if (!WEATHERAPI_KEY) {
      return res.status(500).json({ error: 'WEATHERAPI_KEY not configured on server' });
    }

    console.log('coords:', coords); // should print { lat: 35, lon: 139 
    // Calls WeatherAPI current weather endpoint
    const url = `https://api.weatherapi.com/v1/current.json?key=${WEATHERAPI_KEY}&q=${coords.lat},${coords.lon}`;
    console.log('FINAL URL:', url);

    const response = await axios.get(url, { timeout: 8000,  headers: {'User-Agent':'Node.js Server' }
      
  });
    const data = response.data;

    // Minimal parsing to keep response light
    const parsed = {
      location: {
        name: data.location.name,
        region: data.location.region,
        country: data.location.country,
        lat: data.location.lat,
        lon: data.location.lon,
        tz_id: data.location.tz_id,
        localtime: data.location.localtime
      },
      weather: {
        text: data.current.condition.text,
        icon: data.current.condition.icon,
        temp_c: data.current.temp_c,
        temp_f: data.current.temp_f,
        feelslike_c: data.current.feelslike_c,
        feelslike_f: data.current.feelslike_f,
        wind_mph: data.current.wind_mph,
        wind_kph: data.current.wind_kph,
        humidity: data.current.humidity,
        pressure_mb: data.current.pressure_mb,
        cloud: data.current.cloud
      },
      timestamp: new Date(data.location?.localtime_epoch * 1000)
    };

    return res.json({ provider: 'weatherapi', raw: data, parsed });
    } catch (err) {
    if (err.response) {
      // API returned an error response
      return res.status(err.response.status).json({ error: err.response.data || 'External API error' });
    }
    next(err);
  };
}
// =======================
// ==== SAVE GEO DATA ====
// =======================
// saves incoming geospatial JSON to MongoDB
exports.saveGeoData = async (req, res, next) => {
  try {
    const {  providerData } = req.body;
    console.log("parsed", providerData);
    const location ={};
location.coordinates = [providerData.location.lon, providerData.location.lat];
    if (!location || !Array.isArray(location.coordinates) || location.coordinates.length !== 2) {
      return res.status(400).json({ error: 'location must be provided as GeoJSON Point { type: "Point", coordinates: [lon, lat] }' });
    }

    const doc = new GeoData({
      location: {
        type: 'Point',
        coordinates: location.coordinates
      },
     
      providerData: providerData || {},
     
    });

    const saved = await doc.save();
    return res.status(201).json({ message: 'Saved', id: saved._id });
  } catch (err) {
    next(err);
  }
};
// =================
// ==== GET ALL ====
// =================
// retrieves stored docs, supports date range & near (radius) filtering
exports.getAllGeoData = async (req, res, next) => {
  try {
    const { startDate, endDate, nearLat, nearLon, maxDistanceMeters } = req.query;
    const filter = {};

    // date range filter
    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate) filter.createdAt.$lte = new Date(endDate);
    }

    // geospatial "near" filter
    if (nearLat && nearLon) {
      const lat = parseFloat(nearLat);
      const lon = parseFloat(nearLon);
      if (Number.isNaN(lat) || Number.isNaN(lon)) {
        return res.status(400).json({ error: 'nearLat and nearLon must be valid numbers' });
      }
      filter.location = {
        $near: {
          $geometry: { type: 'Point', coordinates: [lon, lat] },
          $maxDistance: parseInt(maxDistanceMeters || '10000', 10) // default 10km
        }
      };
    }

    const docs = await GeoData.find(filter).sort({ createdAt: -1 }).limit(500);
    res.json(docs);
  } catch (err) {
    next(err);
  }
};
// ===============
// ==== BY ID ====
// ===============
// get specific doc
exports.getGeoDataById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ error: 'Invalid id' });
    const doc = await GeoData.findById(id);
    if (!doc) return res.status(404).json({ error: 'Not found' });
    res.json(doc);
  } catch (err) {
    next(err);
  }
};
