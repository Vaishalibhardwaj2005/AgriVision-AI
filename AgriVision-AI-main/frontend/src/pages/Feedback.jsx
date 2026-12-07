import { useCallback, useEffect, useState } from 'react';
import { MessageSquare, Star } from 'lucide-react';
import Sidebar from '../components/Sidebar.jsx';
import Topbar from '../components/Topbar.jsx';
import { apiRequest } from '../lib/api.js';

export default function Feedback() {
  const [scans, setScans] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [scanId, setScanId] = useState('');
  const [rating, setRating] = useState(5);
  const [isCorrect, setIsCorrect] = useState(true);
  const [comment, setComment] = useState('');
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [scansRes, fbRes] = await Promise.all([
        apiRequest('/scans/history?limit=50'),
        apiRequest('/feedback/my?limit=50'),
      ]);
      const scanList = scansRes.data?.scans ?? [];
      setScans(scanList);
      if (scanList.length > 0) {
        setScanId((prev) => prev || scanList[0]._id);
      }
      setHistory(fbRes.data?.feedback ?? []);
    } catch (err) {
      setError(err.message || 'Failed to load feedback');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!scanId) return setError('Select a scan to rate.');
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      await apiRequest('/feedback', {
        method: 'POST',
        body: {
          scanId,
          rating: Number(rating),
          isPredictionCorrect: isCorrect,
          comment: comment.trim() || undefined,
        },
      });
      setComment('');
      setSuccess('Feedback saved successfully.');
      await loadData();
    } catch (err) {
      setError(err.message || 'Could not submit feedback');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="shell">
      <Sidebar activePath="/feedback" />
      <main className="main">
        <Topbar title="Feedback" subtitle="Rate AI predictions to help improve disease detection accuracy." />

        {error && <div className="auth-alert" role="alert">{error}</div>}
        {success && <div className="auth-success" role="status">{success}</div>}

        <section className="card" style={{ marginBottom: 18 }}>
          <div className="card-head"><h3>Submit Scan Feedback</h3></div>
          {scans.length === 0 ? (
            <p style={{ fontSize: 13, color: 'var(--muted)' }}>
              You need at least one completed crop scan before submitting feedback.
            </p>
          ) : (
            <form className="page-form" onSubmit={handleSubmit}>
              <div className="form-grid-3">
                <div className="field">
                  <label>Select Scan</label>
                  <select className="select" value={scanId} onChange={(e) => setScanId(e.target.value)}>
                    {scans.map((s) => (
                      <option key={s._id} value={s._id}>
                        {s.cropName} – {s.isHealthy ? 'Healthy' : s.diseaseName} ({new Date(s.createdAt).toLocaleDateString()})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label>Rating</label>
                  <select className="select" value={rating} onChange={(e) => setRating(Number(e.target.value))}>
                    {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} Star{n > 1 ? 's' : ''}</option>)}
                  </select>
                </div>
                <div className="field">
                  <label>Was prediction accurate?</label>
                  <select className="select" value={String(isCorrect)} onChange={(e) => setIsCorrect(e.target.value === 'true')}>
                    <option value="true">Yes</option>
                    <option value="false">No</option>
                  </select>
                </div>
              </div>
              <div className="field" style={{ marginTop: 12 }}>
                <label>Comment (optional)</label>
                <input className="input" value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Share what happened in the field..." />
              </div>
              <div style={{ marginTop: 14 }}>
                <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>
                  {saving ? 'Submitting...' : 'Submit Feedback'}
                </button>
              </div>
            </form>
          )}
        </section>

        <section className="card">
          <div className="card-head"><h3>My Submitted Feedback</h3></div>
          {loading ? (
            <p className="muted-empty">Loading feedback...</p>
          ) : history.length === 0 ? (
            <div className="muted-empty">
              <MessageSquare size={32} style={{ marginBottom: 8, opacity: 0.7 }} />
              <p>You have not submitted any feedback yet.</p>
            </div>
          ) : (
            <table>
              <thead>
                <tr><th>Date</th><th>Crop &amp; Prediction</th><th>Rating</th><th>Accurate?</th><th>Comment</th></tr>
              </thead>
              <tbody>
                {history.map((item) => (
                  <tr key={item._id}>
                    <td>{new Date(item.createdAt).toLocaleDateString()}</td>
                    <td>{item.scan ? `${item.scan.cropName} – ${item.scan.diseaseName}` : 'Deleted scan'}</td>
                    <td><span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}><Star size={14} color="#f5b301" /> {item.rating}/5</span></td>
                    <td>
                      <span className={`pill ${item.isPredictionCorrect ? 'pill-green' : 'pill-red'}`}>
                        {item.isPredictionCorrect ? 'Yes' : 'No'}
                      </span>
                    </td>
                    <td>{item.comment || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      </main>
    </div>
  );
}
