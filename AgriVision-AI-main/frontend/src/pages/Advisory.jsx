import { useCallback, useEffect, useState } from 'react';
import { BookOpen, Search } from 'lucide-react';
import Sidebar from '../components/Sidebar.jsx';
import Topbar from '../components/Topbar.jsx';
import { apiRequest } from '../lib/api.js';

export default function Advisory() {
  const [advisories, setAdvisories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [crop, setCrop] = useState('');
  const [disease, setDisease] = useState('');
  const [language, setLanguage] = useState('');

  const loadAdvisories = useCallback(async (filters = {}) => {
    setLoading(true);
    setError('');
    try {
      const qs = new URLSearchParams({ limit: '50' });
      if (filters.crop?.trim()) qs.set('crop', filters.crop.trim());
      if (filters.disease?.trim()) qs.set('disease', filters.disease.trim());
      if (filters.language) qs.set('language', filters.language);
      const res = await apiRequest(`/advisories?${qs.toString()}`);
      setAdvisories(res.data?.advisories ?? []);
    } catch (err) {
      setError(err.message || 'Failed to load advisories');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAdvisories();
  }, [loadAdvisories]);

  return (
    <div className="shell">
      <Sidebar activePath="/advisory" />
      <main className="main">
        <Topbar title="Crop Advisories" subtitle="Expert treatment and prevention guides published by AgriVision admins." />

        {error && <div className="auth-alert" role="alert">{error}</div>}

        <section className="card" style={{ marginBottom: 16 }}>
          <div className="filters">
            <input className="input" placeholder="Filter by crop (e.g. Tomato)" value={crop} onChange={(e) => setCrop(e.target.value)} />
            <input className="input" placeholder="Filter by disease (e.g. Early Blight)" value={disease} onChange={(e) => setDisease(e.target.value)} />
            <select className="select" value={language} onChange={(e) => setLanguage(e.target.value)}>
              <option value="">All Languages</option>
              <option value="en">English (en)</option>
              <option value="hi">Hindi (hi)</option>
              <option value="mr">Marathi (mr)</option>
              <option value="ta">Tamil (ta)</option>
              <option value="te">Telugu (te)</option>
            </select>
            <button type="button" className="btn btn-primary btn-sm" onClick={() => loadAdvisories({ crop, disease, language })}>
              <Search size={14} /> Search
            </button>
          </div>

          {loading ? (
            <p className="muted-empty">Loading advisories...</p>
          ) : advisories.length === 0 ? (
            <div className="muted-empty">
              <BookOpen size={34} style={{ marginBottom: 8, opacity: 0.7 }} />
              <p>No advisories match your search yet.</p>
            </div>
          ) : (
            <div className="farm-grid">
              {advisories.map((adv) => (
                <article className="card farm-card" key={adv._id}>
                  <div className="card-head" style={{ marginBottom: 8 }}>
                    <h3>{adv.cropName} – {adv.diseaseName}</h3>
                    <span className="pill pill-green">{adv.language?.toUpperCase() || 'EN'}</span>
                  </div>
                  <p style={{ fontSize: 13, lineHeight: 1.6, color: 'var(--muted)', whiteSpace: 'pre-line' }}>
                    {adv.content}
                  </p>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
