import { useCallback, useEffect, useState } from 'react';
import { Search, Eye, Bug, CheckCircle2, Trash2, GitCompare } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar.jsx';
import Topbar from '../components/Topbar.jsx';
import LeafImage from '../components/LeafImage.jsx';
import { apiRequest, resolveImageUrl } from '../lib/api.js';

export default function ScanHistory() {
  const navigate = useNavigate();
  const [farms, setFarms] = useState([]);
  const [scans, setScans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [farmId, setFarmId] = useState('');
  const [crop, setCrop] = useState('');
  const [healthy, setHealthy] = useState('');
  const [date, setDate] = useState('');
  const [sort, setSort] = useState('newest');

  const [selectedIds, setSelectedIds] = useState([]);
  const [comparison, setComparison] = useState(null);
  const [comparing, setComparing] = useState(false);

  const loadHistory = useCallback(async (filters = {}) => {
    setLoading(true);
    setError('');
    try {
      const qs = new URLSearchParams({ limit: '50', sort: filters.sort ?? sort });
      if (filters.farmId) qs.set('farmId', filters.farmId);
      if (filters.crop?.trim()) qs.set('crop', filters.crop.trim());
      if (filters.healthy) qs.set('healthy', filters.healthy);
      if (filters.date) {
        qs.set('from', filters.date);
        qs.set('to', filters.date);
      }

      const res = await apiRequest(`/scans/history?${qs.toString()}`);
      setScans(res.data?.scans ?? []);
    } catch (err) {
      setError(err.message || 'Failed to load scan history');
    } finally {
      setLoading(false);
    }
  }, [sort]);

  useEffect(() => {
    apiRequest('/farms?limit=50')
      .then((res) => setFarms(res.data?.farms ?? []))
      .catch(() => {});
    loadHistory({ sort: 'newest' });
  }, [loadHistory]);

  const handleSearch = () => {
    loadHistory({ farmId, crop, healthy, date, sort });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this scan?')) return;
    try {
      await apiRequest(`/scans/${id}`, { method: 'DELETE' });
      setScans((prev) => prev.filter((s) => s._id !== id));
      setSelectedIds((prev) => prev.filter((x) => x !== id));
    } catch (err) {
      setError(err.message || 'Could not delete scan');
    }
  };

  const toggleSelect = (id) => {
    setSelectedIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 2) return [prev[1], id];
      return [...prev, id];
    });
  };

  const compareSelected = async () => {
    if (selectedIds.length !== 2) return;
    setComparing(true);
    setError('');
    try {
      const res = await apiRequest(`/scans/compare/${selectedIds[0]}/${selectedIds[1]}`);
      setComparison(res.data?.comparison ?? null);
    } catch (err) {
      setError(err.message || 'Could not compare scans');
    } finally {
      setComparing(false);
    }
  };

  return (
    <div className="shell">
      <Sidebar activePath="/history" />
      <main className="main">
        <Topbar title="Scan History" subtitle="View, filter, and compare your past crop scans.">
          {selectedIds.length === 2 && (
            <button type="button" className="btn btn-primary btn-sm" onClick={compareSelected} disabled={comparing}>
              <GitCompare size={14} /> {comparing ? 'Comparing...' : 'Compare Selected (2)'}
            </button>
          )}
        </Topbar>

        {error && <div className="auth-alert" role="alert">{error}</div>}

        {comparison && (
          <section className="card" style={{ marginBottom: 16 }}>
            <div className="card-head">
              <h3>Scan Comparison ({comparison.trend})</h3>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setComparison(null)}>Close</button>
            </div>
            <div className="form-grid-3" style={{ fontSize: 13 }}>
              <div><b>Diagnosis:</b> {comparison.diagnosis.from} → {comparison.diagnosis.to}</div>
              <div><b>Severity:</b> {comparison.severity.from} → {comparison.severity.to}</div>
              <div><b>Confidence Change:</b> {comparison.confidenceChange > 0 ? `+${comparison.confidenceChange}` : comparison.confidenceChange}%</div>
              <div><b>Days Between:</b> {comparison.daysBetween}</div>
              <div><b>Symptoms Added:</b> {comparison.symptoms.added.join(', ') || 'None'}</div>
              <div><b>Symptoms Removed:</b> {comparison.symptoms.removed.join(', ') || 'None'}</div>
            </div>
          </section>
        )}

        <section className="card">
          <div className="filters">
            <select className="select" value={farmId} onChange={(e) => setFarmId(e.target.value)}>
              <option value="">All Farms</option>
              {farms.map((f) => <option key={f._id} value={f._id}>{f.farmName}</option>)}
            </select>
            <input className="input" placeholder="Crop (e.g. Tomato)" value={crop} onChange={(e) => setCrop(e.target.value)} />
            <select className="select" value={healthy} onChange={(e) => setHealthy(e.target.value)}>
              <option value="">All Results</option>
              <option value="true">Healthy</option>
              <option value="false">Diseased</option>
            </select>
            <input className="input" type="date" value={date} onChange={(e) => setDate(e.target.value)} aria-label="Select date" />
            <select className="select" value={sort} onChange={(e) => setSort(e.target.value)}>
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
            </select>
            <button type="button" className="btn btn-primary btn-sm" onClick={handleSearch}>
              <Search size={14} /> Search
            </button>
          </div>

          <table>
            <thead>
              <tr>
                <th>Compare</th><th>#</th><th>Date &amp; Time</th><th>Farm</th><th>Crop</th><th>Image</th><th>Prediction</th><th>Confidence</th><th>Action</th>
              </tr>
            </thead>
            <tbody>
              {!loading && scans.map((s, i) => (
                <tr key={s._id}>
                  <td>
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(s._id)}
                      onChange={() => toggleSelect(s._id)}
                      aria-label={`Select ${s.cropName} scan for comparison`}
                    />
                  </td>
                  <td>{i + 1}</td>
                  <td>{new Date(s.createdAt).toLocaleString()}</td>
                  <td>{s.farm?.farmName || '—'}</td>
                  <td>{s.cropName}</td>
                  <td><LeafImage src={resolveImageUrl(s.plantImage)} diseased={!s.isHealthy} /></td>
                  <td>
                    <span className={`pill ${s.isHealthy ? 'pill-green' : 'pill-red'}`}>
                      {s.isHealthy ? <CheckCircle2 size={12} /> : <Bug size={12} />} {s.isHealthy ? 'Healthy' : s.diseaseName}
                    </span>
                  </td>
                  <td>{s.confidenceScore}%</td>
                  <td>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button type="button" className="eye" aria-label={`View ${s.cropName} scan`} onClick={() => navigate(`/result/${s._id}`)}>
                        <Eye size={18} />
                      </button>
                      <button type="button" className="icon-btn danger" aria-label={`Delete ${s.cropName} scan`} onClick={() => handleDelete(s._id)}>
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {loading && (
                <tr><td colSpan="9" style={{ textAlign: 'center', padding: 28, color: 'var(--muted)' }}>Loading scan history...</td></tr>
              )}
              {!loading && scans.length === 0 && (
                <tr><td colSpan="9" style={{ textAlign: 'center', padding: 28, color: 'var(--muted)' }}>No scans match these filters.</td></tr>
              )}
            </tbody>
          </table>
        </section>
      </main>
    </div>
  );
}
