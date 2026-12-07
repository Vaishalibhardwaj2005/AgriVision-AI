import { useEffect, useState } from 'react';
import { Cloud, Droplets, CloudRain, Gauge, MapPin, Navigation, Search, Sun } from 'lucide-react';
import Sidebar from '../components/Sidebar.jsx';
import Topbar from '../components/Topbar.jsx';
import { apiRequest } from '../lib/api.js';

export default function Weather() {
  const [city, setCity] = useState('Pune');
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const loadByCity = async (targetCity) => {
    if (!targetCity?.trim()) return;
    setLoading(true);
    setError('');
    try {
      const res = await apiRequest(`/weather?city=${encodeURIComponent(targetCity.trim())}`);
      setWeather(res.data?.weather ?? null);
    } catch (err) {
      setWeather(null);
      setError(err.message || 'Unable to load weather');
    } finally {
      setLoading(false);
    }
  };

  const loadByGeo = () => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser.');
      return;
    }
    setLoading(true);
    setError('');
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        try {
          const res = await apiRequest(`/weather?lat=${coords.latitude}&lon=${coords.longitude}`);
          setWeather(res.data?.weather ?? null);
        } catch (err) {
          setWeather(null);
          setError(err.message || 'Unable to load weather for your location');
        } finally {
          setLoading(false);
        }
      },
      () => {
        setLoading(false);
        setError('Location permission denied. Search by city name instead.');
      }
    );
  };

  useEffect(() => {
    loadByCity('Pune');
  }, []);

  return (
    <div className="shell">
      <Sidebar activePath="/weather" />
      <main className="main">
        <Topbar title="Weather & Crop Risk" subtitle="Check live weather conditions and disease-pressure indicators." />

        <section className="card" style={{ marginBottom: 16 }}>
          <div className="filters">
            <input
              className="input"
              placeholder="Enter city name (e.g. Pune, Nashik, Delhi)"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && loadByCity(city)}
            />
            <button type="button" className="btn btn-primary btn-sm" onClick={() => loadByCity(city)} disabled={loading}>
              <Search size={14} /> Check Weather
            </button>
            <button type="button" className="btn btn-outline btn-sm" onClick={loadByGeo} disabled={loading}>
              <Navigation size={14} /> Use My Location
            </button>
          </div>

          {error && <div className="auth-alert" role="alert">{error}</div>}

          {loading ? (
            <p className="muted-empty">Fetching weather data...</p>
          ) : weather ? (
            <div className="grid-2" style={{ marginBottom: 0 }}>
              <div className="card" style={{ boxShadow: 'none' }}>
                <div className="weather">
                  <div className="loc"><MapPin size={13} /> {weather.location}</div>
                  <div>
                    <div className="temp"><Sun size={36} color="#f5b301" /> {weather.temperature}°C</div>
                    <small style={{ color: 'var(--muted)', fontSize: 13, textTransform: 'capitalize' }}>{weather.condition}</small>
                  </div>
                  <div>
                    <div className="wrow"><span><Droplets size={14} /> Humidity</span><b>{weather.humidity}%</b></div>
                    <div className="wrow"><span><CloudRain size={14} /> Rainfall</span><b>{weather.rainfall} mm</b></div>
                    <div className="wrow">
                      <span><Gauge size={14} /> Crop Risk</span>
                      <span className={`pill ${weather.cropRisk?.level === 'High' ? 'pill-red' : weather.cropRisk?.level === 'Moderate' ? 'pill-amber' : 'pill-green'}`}>
                        {weather.cropRisk?.level || 'Low'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="card" style={{ boxShadow: 'none' }}>
                <div className="card-head"><h3>Risk Indicators</h3></div>
                <ul style={{ paddingLeft: 18, fontSize: 13, lineHeight: 1.8 }}>
                  {(weather.cropRisk?.indicators || []).map((ind, idx) => <li key={idx}>{ind}</li>)}
                </ul>
                {weather.disclaimer && (
                  <p style={{ marginTop: 12, fontSize: 12, color: 'var(--muted)', fontStyle: 'italic' }}>
                    {weather.disclaimer}
                  </p>
                )}
              </div>
            </div>
          ) : !error && (
            <div className="muted-empty">
              <Cloud size={34} style={{ marginBottom: 8, opacity: 0.7 }} />
              <p>Search for a city to inspect weather and crop risk indicators.</p>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
