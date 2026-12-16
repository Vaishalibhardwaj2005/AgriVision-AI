import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  Download, ScanLine, ShieldCheck, Bug, Pill, Leaf, CheckCircle2, Info, Trash2, Star,
  Activity, Sprout, FlaskConical, Thermometer, Droplets, CircleAlert,
} from 'lucide-react';
import Sidebar from '../components/Sidebar.jsx';
import Topbar from '../components/Topbar.jsx';
import LeafImage from '../components/LeafImage.jsx';
import { apiRequest, resolveImageUrl } from '../lib/api.js';

const listValues = (value) => (
  Array.isArray(value)
    ? value.filter((item) => typeof item === 'string' && item.trim()).map((item) => item.trim())
    : []
);

const formatLabel = (value) => (
  typeof value === 'string' && value.trim()
    ? value.trim().replace(/\b\w/g, (letter) => letter.toUpperCase())
    : 'Not reported'
);

const imageAsJpeg = async (source) => {
  if (!source) throw new Error('The uploaded crop image is not available for this scan.');

  let response;
  try {
    response = await fetch(source);
  } catch {
    throw new Error('Could not access the uploaded crop image. Check that it is still available and try again.');
  }
  if (!response.ok) {
    throw new Error('Could not load the uploaded crop image for the report.');
  }

  const image = await createImageBitmap(await response.blob());
  try {
    const scale = Math.min(1, 1400 / Math.max(image.width, image.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Image processing is unavailable in this browser.');
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return { data: canvas.toDataURL('image/jpeg', 0.9), width: canvas.width, height: canvas.height };
  } finally {
    image.close();
  }
};

function RecommendationList({ items, emptyMessage }) {
  if (!items.length) return <p className="result-empty">{emptyMessage}</p>;

  return (
    <ul className="result-list">
      {items.map((item, index) => (
        <li key={`${index}-${item}`}>
          <CheckCircle2 size={17} aria-hidden="true" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

export default function PredictionResult() {
  const { id } = useParams();
  const { state } = useLocation();
  const navigate = useNavigate();

  const [scan, setScan] = useState(state?.scan ?? null);
  const [loading, setLoading] = useState(!state?.scan);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('symptoms');
  const [reportSaving, setReportSaving] = useState(false);
  const [reportError, setReportError] = useState('');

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

  const downloadReport = async () => {
    if (!scan) return;
    setReportSaving(true);
    setReportError('');

    try {
      const photo = await imageAsJpeg(resolveImageUrl(scan.plantImage));
      const { jsPDF } = await import('jspdf');
      const pdf = new jsPDF({ unit: 'mm', format: 'a4' });
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const margin = 16;
      const contentWidth = pageWidth - margin * 2;
      let y = margin;

      pdf.setFillColor(20, 83, 45);
      pdf.roundedRect(margin, y, contentWidth, 25, 3, 3, 'F');
      pdf.setTextColor(255, 255, 255);
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(17);
      pdf.text('AgriVision AI', margin + 6, y + 10);
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(10);
      pdf.text('Crop Health Analysis Report', margin + 6, y + 18);

      const imageTop = y + 33;
      const imageMaxWidth = 58;
      const imageMaxHeight = 48;
      const imageScale = Math.min(imageMaxWidth / photo.width, imageMaxHeight / photo.height);
      const imageWidth = photo.width * imageScale;
      const imageHeight = photo.height * imageScale;
      pdf.addImage(photo.data, 'JPEG', margin, imageTop, imageWidth, imageHeight, undefined, 'FAST');

      const summaryX = margin + imageMaxWidth + 8;
      const summaryWidth = pageWidth - margin - summaryX;
      const createdAt = scan.createdAt ? new Date(scan.createdAt) : null;
      const dateLabel = createdAt && !Number.isNaN(createdAt.getTime())
        ? createdAt.toLocaleString()
        : 'Not recorded';
      const summary = [
        ['Affected crop', scan.detectedCropName || scan.cropName || 'Not identified'],
        ['Detected result', scan.isHealthy ? (scan.diseaseName || 'Healthy') : (scan.diseaseName || 'Undetermined issue')],
        ['Scientific name', scan.scientificName || 'Not identified by the analysis'],
        ['Severity', formatLabel(scan.severity)],
        ['Confidence', Number.isFinite(scan.confidenceScore) ? `${scan.confidenceScore}%` : 'Not reported'],
        ['Analysis date', dateLabel],
      ];
      let summaryY = imageTop + 4;
      summary.forEach(([label, value]) => {
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(9);
        pdf.setTextColor(65, 85, 70);
        pdf.text(`${label}:`, summaryX, summaryY);
        pdf.setFont('helvetica', 'normal');
        pdf.setTextColor(30, 45, 34);
        const lines = pdf.splitTextToSize(String(value), summaryWidth - 25);
        pdf.text(lines, summaryX + 25, summaryY);
        summaryY += Math.max(5, lines.length * 4.2);
      });

      y = Math.max(imageTop + imageHeight, summaryY) + 10;
      const ensureSpace = (height) => {
        if (y + height > pageHeight - margin) {
          pdf.addPage();
          y = margin;
        }
      };
      const addParagraph = (text, { bold = false, color = [47, 64, 51], fontSize = 10 } = {}) => {
        pdf.setFont('helvetica', bold ? 'bold' : 'normal');
        pdf.setFontSize(fontSize);
        pdf.setTextColor(...color);
        const lines = pdf.splitTextToSize(String(text), contentWidth);
        ensureSpace(lines.length * 5 + 2);
        pdf.text(lines, margin, y);
        y += lines.length * 5 + 2;
      };
      const addSection = (title, items) => {
        ensureSpace(12);
        pdf.setFillColor(232, 244, 233);
        pdf.roundedRect(margin, y - 4, contentWidth, 9, 2, 2, 'F');
        addParagraph(title, { bold: true, color: [20, 83, 45], fontSize: 10 });
        (items.length ? items : ['No details were returned for this section.'])
          .forEach((item) => addParagraph(`- ${item}`));
        y += 2;
      };

      addSection('Symptoms', listValues(scan.symptoms));
      addSection('Possible causes', listValues(scan.causes));

      const environmental = scan.environmentalFactors && typeof scan.environmentalFactors === 'object'
        ? [
            scan.environmentalFactors.humidityRisk && `Humidity risk: ${scan.environmentalFactors.humidityRisk}`,
            scan.environmentalFactors.temperatureRisk && `Temperature risk: ${scan.environmentalFactors.temperatureRisk}`,
            scan.environmentalFactors.observations,
          ].filter(Boolean)
        : [];
      addSection('Environmental factors', environmental);
      addSection('Prevention and agricultural practices', listValues(scan.prevention));
      addSection('Organic treatment options', listValues(scan.organicTreatment));
      addSection('Chemical treatment options', listValues(scan.chemicalTreatment));
      if (!listValues(scan.organicTreatment).length && !listValues(scan.chemicalTreatment).length) {
        addSection('Additional treatment notes', listValues(scan.treatment));
      }
      const alternativeNotes = alternatives.map((item) => (
        typeof item.confidenceScore === 'number'
          ? `${item.name} (${item.confidenceScore}%)`
          : item.name
      ));
      if (alternativeNotes.length) addSection('Alternative possibilities', alternativeNotes);
      if (scan.disclaimer) addSection('Important note', [scan.disclaimer]);

      const safeId = String(scan.scanId || 'report').replace(/[^a-z0-9_-]/gi, '_');
      pdf.save(`agrivision-crop-report-${safeId}.pdf`);
    } catch (err) {
      setReportError(err.message || 'Could not generate the PDF report. Please try again.');
    } finally {
      setReportSaving(false);
    }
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

  const symptoms = listValues(scan?.symptoms);
  const causes = listValues(scan?.causes);
  const prevention = listValues(scan?.prevention);
  const organicTreatment = listValues(scan?.organicTreatment);
  const chemicalTreatment = listValues(scan?.chemicalTreatment);
  const treatmentNotes = !organicTreatment.length && !chemicalTreatment.length
    ? listValues(scan?.treatment)
    : [];
  const confidenceScore = typeof scan?.confidenceScore === 'number' && Number.isFinite(scan.confidenceScore)
    ? scan.confidenceScore
    : null;
  const affectedCrop = scan?.detectedCropName || scan?.cropName || 'Not identified';
  const diseaseName = scan?.isHealthy
    ? (scan.diseaseName || 'Healthy')
    : (scan?.diseaseName || 'Undetermined issue');
  const environmentalItems = scan?.environmentalFactors && typeof scan.environmentalFactors === 'object'
    ? [
        scan.environmentalFactors.humidityRisk && { label: 'Humidity risk', value: scan.environmentalFactors.humidityRisk, icon: Droplets },
        scan.environmentalFactors.temperatureRisk && { label: 'Temperature risk', value: scan.environmentalFactors.temperatureRisk, icon: Thermometer },
        scan.environmentalFactors.observations && { label: 'Observations', value: scan.environmentalFactors.observations, icon: Activity },
      ].filter(Boolean)
    : [];
  const alternatives = Array.isArray(scan?.alternativeDiagnoses)
    ? scan.alternativeDiagnoses.map((item) => (
        typeof item === 'string'
          ? { name: item, confidenceScore: null }
          : { name: item.name, confidenceScore: item.confidenceScore }
      )).filter((item) => item.name)
    : [];

  const tabs = [
    { id: 'symptoms', label: 'Symptoms & Causes', icon: Bug },
    { id: 'prevention', label: 'Prevention', icon: Leaf },
    { id: 'treatment', label: 'Treatment', icon: Pill },
    { id: 'details', label: 'Details', icon: Info },
  ];

  const changeTabByKey = (event, currentIndex) => {
    let nextIndex = currentIndex;
    if (event.key === 'ArrowRight') nextIndex = (currentIndex + 1) % tabs.length;
    else if (event.key === 'ArrowLeft') nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
    else if (event.key === 'Home') nextIndex = 0;
    else if (event.key === 'End') nextIndex = tabs.length - 1;
    else return;

    event.preventDefault();
    setTab(tabs[nextIndex].id);
    document.getElementById(`result-tab-${tabs[nextIndex].id}`)?.focus();
  };

  const renderActiveTab = () => {
    if (tab === 'symptoms') {
      return (
        <div className="result-content-grid">
          <section className="result-panel-card">
            <h3><Bug size={18} /> Observed symptoms</h3>
            <RecommendationList items={symptoms} emptyMessage="No symptoms were returned by this analysis." />
          </section>
          <section className="result-panel-card">
            <h3><Activity size={18} /> Possible causes</h3>
            <RecommendationList items={causes} emptyMessage="No causes were returned by this analysis." />
          </section>
          {environmentalItems.length > 0 && (
            <section className="result-panel-card result-environment-card">
              <h3><Thermometer size={18} /> Environmental factors</h3>
              <div className="result-environment-list">
                {environmentalItems.map(({ label, value, icon: Icon }) => (
                  <div className="result-environment-item" key={label}>
                    <Icon size={16} aria-hidden="true" />
                    <span><b>{label}</b>{value}</span>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      );
    }

    if (tab === 'prevention') {
      return (
        <div className="result-content-grid">
          <section className="result-panel-card result-panel-primary">
            <h3><Sprout size={18} /> Prevention and recommended practices</h3>
            <RecommendationList
              items={prevention}
              emptyMessage="No prevention recommendations were returned for this scan. Confirm the diagnosis with a local agricultural expert before making crop-management changes."
            />
          </section>
          <aside className="result-safety-note">
            <ShieldCheck size={20} />
            <p>Recommendations shown here come from this scan’s analysis. Adapt them to your crop, local conditions, and agricultural extension guidance.</p>
          </aside>
        </div>
      );
    }

    if (tab === 'treatment') {
      return scan.isHealthy ? (
        <div className="result-safety-note result-safety-success">
          <CheckCircle2 size={20} />
          <p>This scan did not identify a disease requiring treatment. Continue monitoring the crop and use the prevention guidance provided for this scan.</p>
        </div>
      ) : (
        <div className="result-content-grid">
          <section className="result-panel-card">
            <h3><Leaf size={18} /> Organic options</h3>
            <RecommendationList
              items={organicTreatment}
              emptyMessage="No organic treatment options were returned by this analysis."
            />
          </section>
          <section className="result-panel-card">
            <h3><FlaskConical size={18} /> Chemical options</h3>
            <RecommendationList
              items={chemicalTreatment}
              emptyMessage={treatmentNotes.length ? 'No separately categorized chemical options were returned.' : 'No chemical treatment options were returned by this analysis.'}
            />
          </section>
          {treatmentNotes.length > 0 && (
            <section className="result-panel-card result-environment-card">
              <h3><Info size={18} /> Additional treatment notes</h3>
              <RecommendationList items={treatmentNotes} emptyMessage="" />
            </section>
          )}
          <aside className="result-safety-note">
            <CircleAlert size={20} />
            <p>Confirm the diagnosis before treatment. Use only products registered for the crop and disease in your area, and follow the product label, protective-equipment requirements, and pre-harvest interval. Do not mix products unless the label permits it.</p>
          </aside>
        </div>
      );
    }

    return (
      <div className="result-details">
        <div className="result-detail-grid">
          <div className="result-detail-card">
            <span>Detected disease</span>
            <strong>{diseaseName}</strong>
          </div>
          <div className="result-detail-card">
            <span>Scientific name</span>
            <strong>{scan.scientificName || (scan.isHealthy ? 'Not applicable' : 'Not identified by the analysis')}</strong>
          </div>
          <div className="result-detail-card">
            <span>Affected crop</span>
            <strong>{affectedCrop}</strong>
          </div>
          <div className="result-detail-card">
            <span>Severity</span>
            <strong className={`severity-text severity-${String(scan.severity || 'unknown').toLowerCase()}`}>{formatLabel(scan.severity)}</strong>
          </div>
          <div className="result-detail-card">
            <span>Confidence score</span>
            <strong>{confidenceScore === null ? 'Not reported' : `${confidenceScore}%`}</strong>
          </div>
          {scan.aiModel && (
            <div className="result-detail-card">
              <span>Analysis model</span>
              <strong>{scan.aiModel}</strong>
            </div>
          )}
        </div>
        <section className="result-panel-card result-detail-symptoms">
          <h3><Bug size={18} /> Symptoms recorded</h3>
          <RecommendationList items={symptoms} emptyMessage="No symptoms were returned by this analysis." />
        </section>
        {alternatives.length > 0 && (
          <section className="result-panel-card result-detail-alternatives">
            <h3><Info size={18} /> Alternative possibilities</h3>
            <ul className="result-alternatives">
              {alternatives.map((alternative, index) => (
                <li key={`${index}-${alternative.name}`}>
                  <span>{alternative.name}</span>
                  {typeof alternative.confidenceScore === 'number' && (
                    <b>{alternative.confidenceScore}%</b>
                  )}
                </li>
              ))}
            </ul>
          </section>
        )}
        {scan.modelExplanation && <p className="result-explanation">{scan.modelExplanation}</p>}
      </div>
    );
  };

  return (
    <div className="shell">
      <Sidebar activePath="/result" />
      <main className="main prediction-result">
        <Topbar title="Prediction Result">
          <div className="actions result-actions">
            {scan && (
              <>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={downloadReport}
                  disabled={reportSaving}
                >
                  <Download size={14} /> {reportSaving ? 'Preparing PDF...' : 'Download PDF Report'}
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
        {reportError && <div className="auth-alert result-report-error" role="alert">{reportError}</div>}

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
            <section className="card prediction-card">
              <div className="result-hero">
                <div className="result-photo-frame">
                  {scan.plantImage ? (
                    <LeafImage
                      src={resolveImageUrl(scan.plantImage)}
                      diseased={!scan.isHealthy}
                      className="result-photo"
                    />
                  ) : (
                    <div className="result-photo-missing">
                      <Info size={24} />
                      <span>Uploaded image unavailable</span>
                    </div>
                  )}
                  {scan.plantImage && <span className="result-photo-caption">Uploaded leaf image</span>}
                </div>
                <div className="result-hero-content">
                  <div className="result-kicker"><Sprout size={15} /> Crop health analysis</div>
                  <span className={`result-status ${scan.isHealthy ? 'is-healthy' : 'is-diseased'}`}>
                    {scan.isHealthy ? <CheckCircle2 size={13} /> : <Bug size={13} />}
                    {scan.isHealthy ? 'Healthy plant' : 'Disease detected'}
                  </span>
                  <h2>{diseaseName}</h2>
                  <p className="result-crop-line">Affected crop: <strong>{affectedCrop}</strong></p>
                  <div className="result-confidence">
                    <div className="result-confidence-label">
                      <span>AI confidence</span>
                      <strong>{confidenceScore === null ? 'Not reported' : `${confidenceScore}%`}</strong>
                    </div>
                    <div
                      className="result-confidence-track"
                      role="progressbar"
                      aria-label="AI confidence score"
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={confidenceScore ?? 0}
                    >
                      <span style={{ width: `${confidenceScore ?? 0}%` }} />
                    </div>
                  </div>
                  <div className="result-hero-meta">
                    <span className={`severity-badge severity-${String(scan.severity || 'unknown').toLowerCase()}`}>
                      Severity: {formatLabel(scan.severity)}
                    </span>
                    {scan.aiModel && <span>Model: {scan.aiModel}</span>}
                  </div>
                  {scan.modelExplanation && <p className="result-explanation">{scan.modelExplanation}</p>}
                  {scan.disclaimer && <p className="result-disclaimer">{scan.disclaimer}</p>}
                </div>
              </div>

              <div className="tabs result-tabs" role="tablist" aria-label="Crop analysis details">
                {tabs.map(({ id: tabId, label, icon: Icon }, index) => (
                  <button
                    key={tabId}
                    id={`result-tab-${tabId}`}
                    type="button"
                    role="tab"
                    aria-controls="result-tabpanel"
                    aria-selected={tab === tabId}
                    tabIndex={tab === tabId ? 0 : -1}
                    className={tab === tabId ? 'active' : ''}
                    onClick={() => setTab(tabId)}
                    onKeyDown={(event) => changeTabByKey(event, index)}
                  >
                    <Icon size={16} /> {label}
                  </button>
                ))}
              </div>
              <div
                className="tab-body result-tab-body"
                id="result-tabpanel"
                role="tabpanel"
                aria-labelledby={`result-tab-${tab}`}
                tabIndex={0}
              >
                {renderActiveTab()}
              </div>
            </section>

            <section className="card result-feedback">
              <div className="card-head"><h3><Star size={16} /> Rate This Prediction</h3></div>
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
