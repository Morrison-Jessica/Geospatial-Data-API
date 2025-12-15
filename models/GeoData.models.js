 // ./models/GeoData.models.js
 const mongoose = require('mongoose');

const GeoDataSchema = new mongoose.Schema({
  // stores GeoJSON Point for geospatial queries
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: {
      type: [Number], // [long, lat]
      required: true
    }
  },
  provider: { type: String, default: 'weatherapi' }, // source API
  providerData: { type: mongoose.Schema.Types.Mixed }, // raw API response / parsed useful fields
  notes: { type: String },
  createdAt: { type: Date, default: Date.now }
});

// creates 2dsphere index for geospatial queries
GeoDataSchema.index({ location: '2dsphere' });

module.exports = mongoose.model('GeoData', GeoDataSchema);