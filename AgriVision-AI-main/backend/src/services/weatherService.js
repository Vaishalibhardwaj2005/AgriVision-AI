import axios from 'axios';
import ApiError from '../utils/ApiError.js';

const ONECALL_CURRENT_URL = 'https://api.openweathermap.org/data/4.0/onecall/current';
const LEGACY_WEATHER_URL = 'https://api.openweathermap.org/data/2.5/weather';
const GEO_DIRECT_URL = 'https://api.openweathermap.org/geo/1.0/direct';
const GEO_REVERSE_URL = 'https://api.openweathermap.org/geo/1.0/reverse';

export const isWeatherConfigured = () => Boolean(process.env.WEATHER_API_KEY);

/**
 * Simple rule-based indicators. These describe conditions that are generally
 * associated with higher crop stress or disease pressure. They do NOT diagnose
 * any disease.
 */
const buildRiskIndicators = ({ temperature, humidity, rainfall, condition }) => {
  const indicators = [];
  let points = 0;

  if (humidity >= 80 && temperature >= 15 && temperature <= 30) {
    indicators.push('High humidity with mild temperatures is often associated with fungal disease pressure.');
    points += 2;
  } else if (humidity >= 70) {
    indicators.push('Elevated humidity: keep an eye on leaf wetness and airflow.');
    points += 1;
  }
  if (rainfall > 0 || /rain|drizzle|thunderstorm/i.test(condition)) {
    indicators.push('Wet conditions can spread splash-borne pathogens between leaves.');
    points += 1;
  }
  if (temperature >= 35) {
    indicators.push('High temperature may cause heat stress in many crops.');
    points += 1;
  }
  if (temperature <= 10) {
    indicators.push('Low temperature may slow growth and cause cold stress.');
    points += 1;
  }
  if (indicators.length === 0) {
    indicators.push('No unusual weather-related stress indicators right now.');
  }

  const level = points >= 3 ? 'High' : points >= 1 ? 'Moderate' : 'Low';
  return { level, indicators };
};

const formatWeatherResponse = ({ location, temperature, humidity, rainfall, condition }) => ({
  location,
  temperature, // °C
  humidity, // %
  rainfall, // mm (last 1-3 hours, when reported)
  condition,
  cropRisk: buildRiskIndicators({ temperature, humidity, rainfall, condition }),
  disclaimer:
    'Weather indicators highlight general conditions only. Weather alone cannot diagnose crop diseases.',
});

const resolveCoordinates = async ({ city, lat, lon, apiKey }) => {
  if (lat !== undefined && lon !== undefined) {
    let location = `${Number(lat).toFixed(2)}, ${Number(lon).toFixed(2)}`;
    try {
      const { data } = await axios.get(GEO_REVERSE_URL, {
        params: { lat, lon, limit: 1, appid: apiKey },
        timeout: 5000,
      });
      if (data?.[0]) {
        location = [data[0].name, data[0].state, data[0].country].filter(Boolean).join(', ');
      }
    } catch {
      // Reverse geocoding is optional; fall back to coordinates/timezone.
    }
    return { lat, lon, location };
  }

  const { data } = await axios.get(GEO_DIRECT_URL, {
    params: { q: city, limit: 1, appid: apiKey },
    timeout: 8000,
  });

  const place = data?.[0];
  if (!place) {
    throw ApiError.notFound('Location not found');
  }

  return {
    lat: place.lat,
    lon: place.lon,
    location: [place.name, place.state, place.country].filter(Boolean).join(', '),
  };
};

const fetchOneCall4Current = async ({ lat, lon, location, apiKey }) => {
  const { data } = await axios.get(ONECALL_CURRENT_URL, {
    params: { lat, lon, appid: apiKey, units: 'metric' },
    timeout: 8000,
  });

  const current = Array.isArray(data?.data) ? data.data[0] : (data?.current ?? data);
  if (!current || current.temp === undefined) {
    throw new Error('Unexpected One Call 4.0 response shape');
  }

  return formatWeatherResponse({
    location: location || data.timezone || `${lat}, ${lon}`,
    temperature: Math.round(current.temp),
    humidity: current.humidity,
    rainfall: current.rain?.['1h'] ?? current.rain?.['3h'] ?? 0,
    condition: current.weather?.[0]?.description || 'Unknown',
  });
};

const fetchLegacy25Weather = async ({ city, lat, lon, apiKey }) => {
  const params = { appid: apiKey, units: 'metric' };
  if (lat !== undefined && lon !== undefined) {
    params.lat = lat;
    params.lon = lon;
  } else {
    params.q = city;
  }

  const { data } = await axios.get(LEGACY_WEATHER_URL, { params, timeout: 8000 });
  return formatWeatherResponse({
    location: [data.name, data.sys?.country].filter(Boolean).join(', '),
    temperature: Math.round(data.main?.temp),
    humidity: data.main?.humidity,
    rainfall: data.rain?.['1h'] ?? data.rain?.['3h'] ?? 0,
    condition: data.weather?.[0]?.description || 'Unknown',
  });
};

export const getCurrentWeather = async ({ city, lat, lon }) => {
  if (!isWeatherConfigured()) {
    throw new ApiError(503, 'Weather integration is not configured on this server');
  }

  const apiKey = process.env.WEATHER_API_KEY;

  try {
    const coords = await resolveCoordinates({ city, lat, lon, apiKey });
    try {
      return await fetchOneCall4Current({ ...coords, apiKey });
    } catch (oneCallErr) {
      const status = oneCallErr.response?.status;
      if (status === 401 || status === 403 || status === 404) {
        return await fetchLegacy25Weather({ city, lat: coords.lat, lon: coords.lon, apiKey });
      }
      throw oneCallErr;
    }
  } catch (error) {
    if (error instanceof ApiError) throw error;
    const status = error.response?.status;
    if (status === 404) throw ApiError.notFound('Location not found');
    if (status === 401) throw new ApiError(502, 'Weather provider rejected the server credentials');
    if (status === 429) throw new ApiError(429, 'Weather provider rate limit reached. Try again later.');
    console.error('[Weather] request failed:', error.message);
    throw new ApiError(502, 'Weather service is temporarily unavailable');
  }
};
