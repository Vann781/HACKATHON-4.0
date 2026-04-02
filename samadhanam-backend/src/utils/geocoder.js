const fetch = require('node-fetch');

const MAPBOX_TOKEN = process.env.MAPBOX_ACCESS_TOKEN;

const reverseGeocode = async (longitude, latitude) => {
  try {
    const url = `https://api.mapbox.com/geocoding/v5/mapbox.places/${longitude},${latitude}.json?access_token=${MAPBOX_TOKEN}&types=address,place,district,region`;
    
    const response = await fetch(url);
    const data = await response.json();

    if (data.features && data.features.length > 0) {
      const feature = data.features[0];
      const context = feature.context || [];
      
      let district = '';
      let state = '';
      let country = '';

      context.forEach((item) => {
        if (item.id.includes('district')) {
          district = item.text;
        }
        if (item.id.includes('region')) {
          state = item.text;
        }
        if (item.id.includes('country')) {
          country = item.short_code;
        }
      });

      return {
        address: feature.place_name,
        district: district || feature.text,
        state: state,
        country: country,
        formatted: feature.place_name,
      };
    }

    return null;
  } catch (error) {
    console.error('Geocoding error:', error);
    return null;
  }
};

const getCoordinatesFromAddress = async (address) => {
  try {
    const url = `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(address)}.json?access_token=${MAPBOX_TOKEN}&limit=1`;
    
    const response = await fetch(url);
    const data = await response.json();

    if (data.features && data.features.length > 0) {
      const feature = data.features[0];
      return {
        longitude: feature.center[0],
        latitude: feature.center[1],
        address: feature.place_name,
      };
    }

    return null;
  } catch (error) {
    console.error('Geocoding error:', error);
    return null;
  }
};

const validateCoordinates = (longitude, latitude) => {
  if (longitude < -180 || longitude > 180) {
    return false;
  }
  if (latitude < -90 || latitude > 90) {
    return false;
  }
  return true;
};

const calculateDistance = (lon1, lat1, lon2, lat2) => {
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

const toRad = (deg) => deg * (Math.PI / 180);

module.exports = {
  reverseGeocode,
  getCoordinatesFromAddress,
  validateCoordinates,
  calculateDistance,
};
