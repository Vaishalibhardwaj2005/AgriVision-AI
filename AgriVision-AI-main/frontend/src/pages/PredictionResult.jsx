import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  Download, ScanLine, ShieldCheck, Bug, Pill, Leaf, CheckCircle2, Info, Trash2, Star,
} from 'lucide-react';
import Sidebar from '../components/Sidebar.jsx';
import Topbar from '../components/Topbar.jsx';
import LeafImage from '../components/LeafImage.jsx';
import { apiRequest, resolveImageUrl } from '../lib/api.js';

export default function PredictionResult() {
  const { id } = useParams();
  const { state } = useLocation();
  const navigate = useNavigate();

  const [scan, setScan] = useState(state?.scan ?? null);
  const [loading, setLoading] = useState(!state?.scan);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('Symptoms & Causes');

  const [rating, setRating] = useState(5);
  const [isCorrect, setIsCorrect] = useState(true);
  const [comment, setComment] = useState('');
  const [fbSaving, setFbSaving] = useState(false);
  const [fbMsg, setFbMsg] = useState('');

  useEffect(() => {
    if (state?.scan && (!id || state.scan.scanId === id)) {
      setScan(state.scan);
      setLoading(false);
      return;
    }

    let active = true;
    (async () => {
      setLoading(true);
      setError('');
      try {
        if (id) {
          const res = await apiRequest(`/scans/${id}`);
          if (active) setScan(res.data?.scan ?? null);
        } else {
          const hist = await apiRequest('/scans/history?limit=1');
          const latest = hist.data?.scans?.[0];
          if (latest) {
            const detail = await apiRequest(`/scans/${latest._id}`);
            if (active) setScan(detail.data?.scan ?? null);
          } else if (active) {
            setScan(null);
          }
        }
      } catch (err) {
        if (active) setError(err.message || 'Could not load scan result');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, [id, state]);

  const saveReport = () => {
    if (!scan) return;
    const report = [
      'AgriVision AI - Crop Analysis Report',
      '',
      `Crop: ${scan.cropName}`,
      `Result: ${scan.isHealthy ? 'Healthy' : scan.diseaseName}`,
      scan.scientificName ? `Scientific Name: ${scan.scientificName}` : '',
      `Confidence: ${scan.confidenceScore}%`,
      `Severity: ${scan.severity}`,
      '',
      'Symptoms:',
      ...(scan.symptoms?.length ? scan.symptoms.map((s) => `- ${s}`) : ['- None listed']),
      '',
      'Prevention:',
      ...(scan.prevention?.length ? scan.prevention.map((p) => `- ${p}`) : ['- None listed']),
      '',
      'Organic Treatment:',
      ...(scan.organicTreatment?.length ? scan.organicTreatment.map((t) => `- ${t}`) : ['- None listed']),
      '',
      'Chemical Treatment:',
      ...(scan.chemicalTreatment?.length ? scan.chemicalTreatment.map((t) => `- ${t}`) : ['- None listed']),
      '',
      scan.disclaimer || 'Preliminary visual assessment only.',
    ].filter(Boolean).join('\n');

    const url = URL.createObjectURL(new Blob([report], { type: 'text/plain;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `agrivision-scan-${scan.scanId || 'report'}.txt`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const handleDelete = async () => {
    if (!scan?.scanId || !window.confirm('Delete this scan permanently?')) return;
    try {
      await apiRequest(`/scans/${scan.scanId}`, { method: 'DELETE' });
      navigate('/history', { replace: true });
    } catch (err) {
      setError(err.message || 'Could not delete scan');
    }
  };

  const submitFeedback = async (e) => {
    e.preventDefault();
    if (!scan?.scanId) return;
    setFbSaving(true);
    setFbMsg('');
    try {
      await apiRequest('/feedback', {
        method: 'POST',
        body: {
          scanId: scan.scanId,
          rating: Number(rating),
          isPredictionCorrect: isCorrect,
          comment: comment.trim() || undefined,
        },
      });
      setFbMsg('Thank you! Your feedback has been saved.');
    } catch (err) {
      setFbMsg(err.message || 'Failed to submit feedback.');
    } finally {
      setFbSaving(false);
    }
  };

  const envItems = Array.isArray(scan?.environmentalFactors)
    ? scan.environmentalFactors.map((f) => `Factor: ${f}`)
    : scan?.environmentalFactors && typeof scan.environmentalFactors === 'object'
      ? [
          scan.environmentalFactors.humidityRisk && `Humidity risk: ${scan.environmentalFactors.humidityRisk}`,
          scan.environmentalFactors.temperatureRisk && `Temperature risk: ${scan.environmentalFactors.temperatureRisk}`,
          scan.environmentalFactors.observations && `Observations: ${scan.environmentalFactors.observations}`,
        ].filter(Boolean)
      : [];

  const tabs = scan ? {
    'Symptoms & Causes': {
      icon: Bug,
      items: [
        ...(Array.isArray(scan.symptoms) ? scan.symptoms : []).map((s) => `Symptom: ${s}`),
        ...(Array.isArray(scan.causes) ? scan.causes : []).map((c) => `Cause: ${c}`),
        ...envItems,
      ],
    },
    Prevention: {
      icon: Leaf,
      items: Array.isArray(scan.prevention) ? scan.prevention : [],
    },
    Treatment: {
      icon: Pill,
      items: [
        ...(Array.isArray(scan.organicTreatment) ? scan.organicTreatment : []).map((t) => `[Organic] ${t}`),
        ...(Array.isArray(scan.chemicalTreatment) ? scan.chemicalTreatment : []).map((t) => `[Chemical] ${t}`),
      ],
    },
    Details: {
      icon: Info,
      items: [
        scan.scientificName ? `Scientific name: ${scan.scientificName}` : null,
        `Severity: ${scan.severity}`,
        scan.aiModel ? `AI Model: ${scan.aiModel}` : null,
        ...(Array.isArray(scan.alternativeDiagnoses) ? scan.alternativeDiagnoses : []).map((d) =>
          typeof d === 'string'
            ? `Alternative: ${d}`
            : `Alternative: ${d.diseaseName || d.name || JSON.stringify(d)}${d.confidenceScore !== undefined ? ` (${d.confidenceScore}%)` : ''}`
        ),
      ].filter(Boolean),
    },
  } : {};

  return (
    <div className="shell">
      <Sidebar activePath="/result" />
      <main className="main">
        <Topbar title="Prediction Result">
          <div className="actions">
            {scan && (
              <>
                <button type="button" className="btn btn-outline btn-sm" onClick={saveReport}>
                  <Download size={14} /> Save Report
                </button>
                <button type="button" className="btn btn-ghost btn-sm" onClick={handleDelete}>
                  <Trash2 size={14} /> Delete
                </button>
              </>
            )}
            <Link to="/scan" className="btn btn-primary btn-sm"><ScanLine size={14} /> Scan Another</Link>
          </div>
        </Topbar>

        {error && <div className="auth-alert" role="alert">{error}</div>}

        {loading ? (
          <section className="card"><p className="muted-empty">Loading scan result...</p></section>
        ) : !scan ? (
          <section className="card">
            <div className="muted-empty">
              <p>No scan found yet. Upload a crop leaf photo to see AI analysis results.</p>
              <Link to="/scan" className="btn btn-primary btn-sm" style={{ marginTop: 12 }}>
                <ScanLine size={14} /> Scan Crop
              </Link>
            </div>
          </section>
        ) : (
          <>
            <section className="card" style={{ marginBottom: 16 }}>
              <div className="result-top">
                <LeafImage src={resolveImageUrl(scan.plantImage)} diseased={!scan.isHealthy} />
                <div>
                  <span className={`pill ${scan.isHealthy ? 'pill-green' : 'pill-red'}`}>
                    {scan.isHealthy ? <CheckCircle2 size={13} /> : <Bug size={13} />}
                    {scan.isHealthy ? 'Healthy Plant' : `Disease Detected (${scan.severity})`}
                  </span>
                  <h2>{scan.cropName} – {scan.diseaseName}</h2>
                  <div className="score">Confidence Score: <b>{scan.confidenceScore}%</b></div>
                  <p style={{ marginTop: 12, color: 'var(--muted)', fontSize: 14, lineHeight: 1.5 }}>
                    {scan.modelExplanation || 'Preliminary AI visual analysis completed.'}
                  </p>
                  {scan.disclaimer && (
                    <p style={{ marginTop: 8, color: 'var(--muted)', fontSize: 12, fontStyle: 'italic' }}>
                      {scan.disclaimer}
                    </p>
                  )}
                </div>
              </div>

              <div className="tabs" role="tablist">
                {Object.entries(tabs).map(([name, { icon: Icon }]) => (
                  <button key={name} type="button" role="tab" aria-selected={tab === name} className={tab === name ? 'active' : ''} onClick={() => setTab(name)}>
                    <Icon size={15} /> {name}
                  </button>
                ))}
              </div>
              <div className="tab-body">
                {tabs[tab]?.items?.length > 0 ? (
                  <ul>{tabs[tab].items.map((t, i) => <li key={i}>{t}</li>)}</ul>
                ) : (
                  <p style={{ color: 'var(--muted)' }}>No items reported for this section.</p>
                )}
                <div className="shield"><ShieldCheck size={64} strokeWidth={1.5} /></div>
              </div>
            </section>

            <section className="card">
              <div className="card-head"><h3><Star size={16} style={{ verticalAlign: 'text-bottom' }} /> Rate This Prediction</h3></div>
              <form className="page-form" onSubmit={submitFeedback}>
                <div className="form-grid-3">
                  <div className="field">
                    <label>Rating (1 to 5)</label>
                    <select className="select" value={rating} onChange={(e) => setRating(Number(e.target.value))}>
                      {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} Star{n > 1 ? 's' : ''}</option>)}
                    </select>
                  </div>
                  <div className="field">
                    <label>Was the prediction accurate?</label>
                    <select className="select" value={String(isCorrect)} onChange={(e) => setIsCorrect(e.target.value === 'true')}>
                      <option value="true">Yes, accurate</option>
                      <option value="false">No, inaccurate</option>
                    </select>
                  </div>
                  <div className="field">
                    <label>Comment (optional)</label>
                    <input className="input" value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Notes about field outcome..." />
                  </div>
                </div>
                <div style={{ marginTop: 12, display: 'flex', alignItems: 'center', gap: 14 }}>
                  <button type="submit" className="btn btn-primary btn-sm" disabled={fbSaving}>
                    {fbSaving ? 'Submitting...' : 'Submit Feedback'}
                  </button>
                  {fbMsg && <span style={{ fontSize: 13, color: 'var(--g600)', fontWeight: 600 }}>{fbMsg}</span>}
                </div>
              </form>
            </section>
          </>
        )}
      </main>
    </div>
  );
}
