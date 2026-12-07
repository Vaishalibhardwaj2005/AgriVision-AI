import { useCallback, useEffect, useState } from 'react';
import { Users, Leaf, Camera, AlertTriangle, Plus, Trash2, Eye } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Sidebar, { adminNav } from '../components/Sidebar.jsx';
import Topbar from '../components/Topbar.jsx';
import { Donut, BarChart } from '../components/Charts.jsx';
import { apiRequest } from '../lib/api.js';
import { useTheme } from '../context/ThemeContext.jsx';

const PALETTE = ['#ef4444', '#3fae4f', '#f97316', '#facc15', '#2f8fd6', '#8b5cf6'];

export default function AdminDashboard({ section = 'overview' }) {
  const navigate = useNavigate();
  const { isBlack, toggleTheme } = useTheme();
  const [dash, setDash] = useState(null);
  const [farms, setFarms] = useState([]);
  const [scans, setScans] = useState([]);
  const [advisories, setAdvisories] = useState([]);
  const [feedbacks, setFeedbacks] = useState([]);
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [advForm, setAdvForm] = useState({ cropName: '', diseaseName: '', language: 'en', content: '' });
  const [advSaving, setAdvSaving] = useState(false);

  const activePath = section === 'overview' ? '/admin' : `/admin/${section}`;

  const loadSection = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const dashRes = await apiRequest('/dashboard/admin');
      setDash(dashRes.data);

      if (section === 'farms') {
        const res = await apiRequest('/farms?limit=50');
        setFarms(res.data?.farms ?? []);
      } else if (section === 'scans') {
        const res = await apiRequest('/scans/history?all=true&limit=50');
        setScans(res.data?.scans ?? []);
      } else if (section === 'advisories') {
        const res = await apiRequest('/advisories?limit=50');
        setAdvisories(res.data?.advisories ?? []);
      } else if (section === 'feedback') {
        const res = await apiRequest('/feedback?limit=50');
        setFeedbacks(res.data?.feedback ?? []);
      } else if (section === 'settings') {
        const res = await apiRequest('/health');
        setHealth(res.data ?? null);
      }
    } catch (err) {
      setError(err.message || 'Failed to load admin data');
    } finally {
      setLoading(false);
    }
  }, [section]);

  useEffect(() => {
    loadSection();
  }, [loadSection]);

  const createAdvisory = async (e) => {
    e.preventDefault();
    setAdvSaving(true);
    setError('');
    try {
      await apiRequest('/advisories', { method: 'POST', body: advForm });
      setAdvForm({ cropName: '', diseaseName: '', language: 'en', content: '' });
      await loadSection();
    } catch (err) {
      setError(err.message || 'Could not create advisory');
    } finally {
      setAdvSaving(false);
    }
  };

  const deleteAdvisory = async (id) => {
    if (!window.confirm('Delete this advisory?')) return;
    try {
      await apiRequest(`/advisories/${id}`, { method: 'DELETE' });
      setAdvisories((prev) => prev.filter((a) => a._id !== id));
    } catch (err) {
      setError(err.message || 'Could not delete advisory');
    }
  };

  const stats = [
    { label: 'Total Users', value: dash?.totalUsers ?? 0, icon: Users, tone: 'blue' },
    { label: 'Total Farms', value: dash?.totalFarms ?? 0, icon: Leaf, tone: 'green' },
    { label: 'Total Scans', value: dash?.totalScans ?? 0, icon: Camera, tone: 'blue' },
    { label: 'Diseases Detected', value: dash?.totalDiseaseDetections ?? 0, icon: AlertTriangle, tone: 'red' },
  ];

  const dist = dash?.diseaseDistribution ?? [];
  const totalDiseased = dist.reduce((acc, d) => acc + d.count, 0);
  const segments = [
    ...dist.slice(0, 5).map((d, i) => ({
      name: d.disease,
      value: totalDiseased ? Number(((d.count / totalDiseased) * 100).toFixed(1)) : 0,
      count: d.count,
      color: PALETTE[i % PALETTE.length],
    })),
    ...(dash?.healthyScans ? [{
      name: 'Healthy',
      value: dash.totalScans ? Number(((dash.healthyScans / dash.totalScans) * 100).toFixed(1)) : 0,
      count: dash.healthyScans,
      color: '#2fa44f',
    }] : []),
  ];

  const monthly = dash?.monthlyAnalytics ?? [];
  const barLabels = monthly.length ? monthly.map((m) => m.label) : ['Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan'];
  const barData = monthly.length ? monthly.map((m) => m.total) : [0, 0, 0, 0, 0, 0];
  const barStep = Math.max(1, Math.ceil(Math.max(...barData, 4) / 4));

  return (
    <div className="shell">
      <Sidebar items={adminNav} activePath={activePath} />
      <main className="main">
        <Topbar title="Admin Console" subtitle="System overview, records, advisories, and analytics." admin />

        {error && <div className="auth-alert" role="alert">{error}</div>}

        {(section === 'overview' || section === 'analytics') && (
          <>
            <section className="stats">
              {stats.map(({ label, value, icon: Icon, tone }) => (
                <div className="card stat" key={label}>
                  <div className={`stat-icon ${tone}`}><Icon size={26} /></div>
                  <div><small>{label}</small><strong>{loading ? '—' : value.toLocaleString()}</strong></div>
                </div>
              ))}
            </section>

            <section className="grid-2">
              <div className="card">
                <div className="card-head"><h3>Disease Distribution</h3></div>
                <div className="donut-wrap">
                  <Donut segments={segments} total={dash?.totalScans ?? 0} />
                  <ul className="dlegend">
                    {segments.length === 0 ? (
                      <li>No scan data recorded yet.</li>
                    ) : segments.map((s) => (
                      <li key={s.name}><i style={{ background: s.color }} />{s.name} ({s.count})</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="card">
                <div className="card-head"><h3>Monthly Scans</h3></div>
                <BarChart labels={barLabels} data={barData} max={barStep * 4} step={barStep} />
              </div>
            </section>
          </>
        )}

        {section === 'users' && (
          <section className="card">
            <div className="card-head"><h3>Recent Users ({dash?.totalUsers ?? 0} total)</h3></div>
            <table>
              <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Joined</th></tr></thead>
              <tbody>
                {(dash?.recentUsers || []).map((u) => (
                  <tr key={u._id}>
                    <td>{u.name}</td><td>{u.email}</td><td><span className="pill pill-green">{u.role}</span></td>
                    <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}

        {section === 'farms' && (
          <section className="card">
            <div className="card-head"><h3>All Farms ({farms.length})</h3></div>
            <table>
              <thead><tr><th>Farm Name</th><th>Owner</th><th>Location</th><th>Crops</th></tr></thead>
              <tbody>
                {farms.map((f) => (
                  <tr key={f._id}>
                    <td>{f.farmName}</td>
                    <td>{f.owner?.name || '—'}</td>
                    <td>{[f.district, f.state, f.location].filter(Boolean).join(', ') || '—'}</td>
                    <td>{f.crops?.join(', ') || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}

        {section === 'scans' && (
          <section className="card">
            <div className="card-head"><h3>All Scan Records ({scans.length})</h3></div>
            <table>
              <thead><tr><th>Date</th><th>Crop</th><th>Disease</th><th>Confidence</th><th>View</th></tr></thead>
              <tbody>
                {scans.map((s) => (
                  <tr key={s._id}>
                    <td>{new Date(s.createdAt).toLocaleString()}</td>
                    <td>{s.cropName}</td>
                    <td>{s.isHealthy ? 'Healthy' : s.diseaseName}</td>
                    <td>{s.confidenceScore}%</td>
                    <td><button type="button" className="eye" onClick={() => navigate(`/result/${s._id}`)}><Eye size={17} /></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}

        {section === 'advisories' && (
          <>
            <section className="card" style={{ marginBottom: 16 }}>
              <div className="card-head"><h3><Plus size={15} /> Create Advisory</h3></div>
              <form className="page-form" onSubmit={createAdvisory}>
                <div className="form-grid-3">
                  <div className="field"><label>Crop Name</label><input className="input" value={advForm.cropName} onChange={(e) => setAdvForm({ ...advForm, cropName: e.target.value })} required /></div>
                  <div className="field"><label>Disease Name</label><input className="input" value={advForm.diseaseName} onChange={(e) => setAdvForm({ ...advForm, diseaseName: e.target.value })} required /></div>
                  <div className="field"><label>Language</label><input className="input" value={advForm.language} onChange={(e) => setAdvForm({ ...advForm, language: e.target.value })} required /></div>
                </div>
                <div className="field" style={{ marginTop: 12 }}>
                  <label>Advisory Content</label>
                  <textarea className="input" rows={3} value={advForm.content} onChange={(e) => setAdvForm({ ...advForm, content: e.target.value })} required />
                </div>
                <button type="submit" className="btn btn-primary btn-sm" style={{ marginTop: 12 }} disabled={advSaving}>
                  {advSaving ? 'Publishing...' : 'Publish Advisory'}
                </button>
              </form>
            </section>
            <section className="card">
              <div className="card-head"><h3>Published Advisories ({advisories.length})</h3></div>
              <table>
                <thead><tr><th>Crop</th><th>Disease</th><th>Lang</th><th>Content</th><th>Action</th></tr></thead>
                <tbody>
                  {advisories.map((a) => (
                    <tr key={a._id}>
                      <td>{a.cropName}</td><td>{a.diseaseName}</td><td>{a.language}</td>
                      <td>{a.content.slice(0, 90)}{a.content.length > 90 ? '...' : ''}</td>
                      <td><button type="button" className="icon-btn danger" onClick={() => deleteAdvisory(a._id)}><Trash2 size={16} /></button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          </>
        )}

        {section === 'feedback' && (
          <section className="card">
            <div className="card-head"><h3>All User Feedback ({feedbacks.length})</h3></div>
            <table>
              <thead><tr><th>User</th><th>Scan</th><th>Rating</th><th>Accurate</th><th>Comment</th></tr></thead>
              <tbody>
                {feedbacks.map((fb) => (
                  <tr key={fb._id}>
                    <td>{fb.user?.name || '—'}</td>
                    <td>{fb.scan ? `${fb.scan.cropName} – ${fb.scan.diseaseName}` : '—'}</td>
                    <td>{fb.rating}/5</td>
                    <td>{fb.isPredictionCorrect ? 'Yes' : 'No'}</td>
                    <td>{fb.comment || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}

        {section === 'settings' && (
          <section className="card">
            <div className="card-head"><h3>System &amp; Appearance Settings</h3></div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, fontSize: 14 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span>Interface Theme: <b>{isBlack ? 'Black Theme' : 'Light Theme'}</b></span>
                <button type="button" className="btn btn-outline btn-sm" onClick={toggleTheme}>
                  Switch to {isBlack ? 'Light Theme' : 'Black Theme'}
                </button>
              </div>
              {health && (
                <>
                  <div>Gemini AI: <b>{health.gemini?.configured ? `Configured (${health.gemini.model})` : 'Not configured'}</b></div>
                  <div>Cloudinary: <b>{health.cloudinary?.configured ? 'Configured' : 'Local uploads/'}</b></div>
                  <div>Weather API: <b>{health.weather?.configured ? 'Configured' : 'Not configured'}</b></div>
                </>
              )}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
