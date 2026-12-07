import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Leaf, Camera, AlertTriangle, CheckCircle2, ArrowRight, MapPin, Droplets, CloudRain,
  Gauge, Sun, Plus, RefreshCw,
} from 'lucide-react';
import Sidebar from '../components/Sidebar.jsx';
import Topbar from '../components/Topbar.jsx';
import LeafImage from '../components/LeafImage.jsx';
import { LineChart } from '../components/Charts.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { apiRequest, resolveImageUrl } from '../lib/api.js';

export default function Dashboard() {
  const { user } = useAuth();
  const firstName = user?.name?.trim().split(/\s+/)[0] || 'Farmer';

  const [dash, setDash] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [city, setCity] = useState('Pune');
  const [weather, setWeather] = useState(null);
  const [weatherErr, setWeatherErr] = useState('');

  const fetchWeather = async (queryCity) => {
    setWeatherErr('');
    try {
      const res = await apiRequest(`/weather?city=${encodeURIComponent(queryCity)}`);
      setWeather(res.data?.weather ?? null);
    } catch (err) {
      setWeather(null);
      setWeatherErr(err.message || 'Weather unavailable');
    }
  };

  useEffect(() => {
    let active = true;
    (async () => {
      setLoading(true);
      setError('');
      try {
        const [dashRes, farmsRes] = await Promise.all([
          apiRequest('/dashboard/user'),
          apiRequest('/farms?limit=1'),
        ]);
        if (!active) return;
        setDash(dashRes.data);
        const firstFarm = farmsRes.data?.farms?.[0];
        const defaultCity = firstFarm?.district || firstFarm?.location || 'Pune';
        setCity(defaultCity);
        fetchWeather(defaultCity);
      } catch (err) {
        if (active) setError(err.message || 'Failed to load dashboard');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, []);

  const stats = [
    { label: 'My Farms', value: dash?.totalFarms ?? 0, icon: Leaf, tone: 'green' },
    { label: 'Total Scans', value: dash?.totalScans ?? 0, icon: Camera, tone: 'blue' },
    { label: 'Diseases Detected', value: dash?.diseaseDetections ?? 0, icon: AlertTriangle, tone: 'red' },
    { label: 'Healthy Scans', value: dash?.healthyScans ?? 0, icon: CheckCircle2, tone: 'green' },
  ];

  const recentScan = dash?.recentScans?.[0] ?? null;
  const trends = dash?.monthlyTrends ?? [];
  const chartLabels = trends.length > 0 ? trends.map((m) => m.label) : ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
  const healthyData = trends.length > 0 ? trends.map((m) => m.healthy) : [0, 0, 0, 0, 0, 0];
  const diseaseData = trends.length > 0 ? trends.map((m) => m.diseased) : [0, 0, 0, 0, 0, 0];
  const peak = Math.max(...healthyData, ...diseaseData, 4);
  const step = Math.max(1, Math.ceil(peak / 4));
  const chartMax = step * 4;

  return (
    <div className="shell">
      <Sidebar activePath="/dashboard" />
      <main className="main">
        <Topbar title="Dashboard" subtitle={`Welcome back, ${firstName}!`} />

        {error && <div className="auth-alert" role="alert">{error}</div>}

        <section className="stats">
          {stats.map(({ label, value, icon: Icon, tone }) => (
            <div className="card stat" key={label}>
              <div className={`stat-icon ${tone}`}><Icon size={26} /></div>
              <div><small>{label}</small><strong>{loading ? '—' : value}</strong></div>
            </div>
          ))}
        </section>

        <section className="grid-2">
          <div className="card">
            <div className="card-head">
              <h3>Recent Scan</h3>
              <Link to="/history" className="link">View All <ArrowRight size={12} /></Link>
            </div>
            {recentScan ? (
              <div className="recent">
                <LeafImage src={resolveImageUrl(recentScan.plantImage)} diseased={!recentScan.isHealthy} />
                <div>
                  <h4>{recentScan.cropName} – {recentScan.diseaseName}</h4>
                  <span className={`pill ${recentScan.isHealthy ? 'pill-green' : 'pill-red'}`}>
                    {recentScan.isHealthy ? 'Healthy' : 'Disease Detected'}
                  </span>
                  <p>Confidence: <b>{recentScan.confidenceScore}%</b></p>
                  <small>{new Date(recentScan.createdAt).toLocaleString()}</small>
                </div>
              </div>
            ) : (
              <div className="muted-empty" style={{ padding: '18px 8px' }}>
                <p>No crop scans yet. Upload a leaf image to get started.</p>
                <Link to="/scan" className="btn btn-primary btn-sm" style={{ marginTop: 10 }}>
                  <Camera size={14} /> Scan First Leaf
                </Link>
              </div>
            )}
          </div>

          <div className="card">
            <div className="card-head">
              <h3>Weather &amp; Crop Risk</h3>
              <Link to="/weather" className="link">Full Forecast <ArrowRight size={12} /></Link>
            </div>
            {weather ? (
              <div className="weather">
                <div className="loc"><MapPin size={12} /> {weather.location}</div>
                <div>
                  <div className="temp"><Sun size={34} color="#f5b301" /> {weather.temperature}°C</div>
                  <small style={{ color: 'var(--muted)', fontSize: 12, textTransform: 'capitalize' }}>{weather.condition}</small>
                </div>
                <div>
                  <div className="wrow"><span><Droplets size={13} /> Humidity</span><b>{weather.humidity}%</b></div>
                  <div className="wrow"><span><CloudRain size={13} /> Rainfall</span><b>{weather.rainfall} mm</b></div>
                  <div className="wrow">
                    <span><Gauge size={13} /> Crop Risk</span>
                    <span className={`pill ${weather.cropRisk?.level === 'High' ? 'pill-red' : weather.cropRisk?.level === 'Moderate' ? 'pill-amber' : 'pill-green'}`}>
                      {weather.cropRisk?.level || 'Low'}
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <div style={{ fontSize: 13, color: 'var(--muted)' }}>
                <p style={{ marginBottom: 10 }}>{weatherErr || 'Loading weather...'}</p>
                <div style={{ display: 'flex', gap: 8 }}>
                  <input className="input" value={city} onChange={(e) => setCity(e.target.value)} placeholder="Enter city" />
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => fetchWeather(city)}>
                    <RefreshCw size={14} /> Retry
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>

        <section className="grid-2b">
          <div className="card">
            <div className="card-head"><h3>Crop Health Overview</h3></div>
            <div className="legend">
              <span><i style={{ background: '#2fa44f' }} />Healthy</span>
              <span><i style={{ background: '#e5483f' }} />Disease</span>
            </div>
            <LineChart
              labels={chartLabels}
              max={chartMax}
              step={step}
              series={[
                { name: 'Healthy', color: '#2fa44f', data: healthyData },
                { name: 'Disease', color: '#e5483f', data: diseaseData },
              ]}
            />
          </div>

          <div className="card">
            <div className="card-head"><h3>Quick Actions</h3></div>
            <div className="quick">
              <Link to="/scan" className="btn btn-primary btn-block"><Camera size={16} /> Scan a Crop Now</Link>
              <Link to="/farms?new=1" className="btn btn-ghost btn-block"><Plus size={16} /> Add New Farm</Link>
              <Link to="/advisory" className="btn btn-outline btn-block">Browse Advisories</Link>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
