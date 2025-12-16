# Geo API with MongoDB (minimal, ready)

## What this does
- Calls WeatherAPI for coordinates (`/api/geo-data/external?lat=&lon=`)
- Stores geospatial entries in MongoDB
- Routes to read/search stored docs and fetch single doc by id
- Basic error handling + rate-limiting for external fetch (prevents API abuse)

## Routes
- `GET /api/geo-data/external?lat={lat}&lon={lon}`  
  Calls WEATHERAPI (requires WEATHERAPI_KEY). Returns parsed & raw provider data.

- `POST /api/geo-data`  
  Body example:
  ```json
  {
    "location": { "type": "Point", "coordinates": [ -117.1611, 32.7157 ] },
    "provider": "weatherAPI",
    "providerData": { "temp": 20 },
    "notes": "saved from dashboard"
  }

- code edited using ChatGPT Open.Ai