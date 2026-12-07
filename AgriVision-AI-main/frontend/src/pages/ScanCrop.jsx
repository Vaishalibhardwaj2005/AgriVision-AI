import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { UploadCloud, Sparkles, Plus } from 'lucide-react';
import Sidebar from '../components/Sidebar.jsx';
import Topbar from '../components/Topbar.jsx';
import { apiRequest } from '../lib/api.js';
import { useAuth } from '../context/AuthContext.jsx';

const MAX_BYTES = 5 * 1024 * 1024;
const OK_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export default function ScanCrop() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const inputRef = useRef(null);

  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [fileName, setFileName] = useState('');
  const [drag, setDrag] = useState(false);
  const [error, setError] = useState('');
  const [analyzing, setAnalyzing] = useState(false);

  const [farms, setFarms] = useState([]);
  const [farmsLoading, setFarmsLoading] = useState(true);
  const [farmId, setFarmId] = useState(searchParams.get('farmId') || '');
  const [cropName, setCropName] = useState('Tomato');
  const [language, setLanguage] = useState(user?.preferredLanguage || 'en');

  useEffect(() => {
    let active = true;
    apiRequest('/farms?limit=50')
      .then((res) => {
        if (!active) return;
        const list = res.data?.farms ?? [];
        setFarms(list);
        if (list.length > 0) {
          setFarmId((prev) => (prev && list.some((f) => f._id === prev) ? prev : list[0]._id));
        }
      })
      .catch((err) => {
        if (active) setError(err.message || 'Could not load farms');
      })
      .finally(() => {
        if (active) setFarmsLoading(false);
      });
    return () => { active = false; };
  }, []);

  useEffect(() => () => {
    if (preview?.startsWith('blob:')) URL.revokeObjectURL(preview);
  }, [preview]);

  const handleFile = (chosen) => {
    if (!chosen) return;
    if (!OK_TYPES.includes(chosen.type)) return setError('Please choose a JPG, JPEG, PNG or WEBP image.');
    if (chosen.size > MAX_BYTES) return setError('Image must be 5 MB or smaller.');
    setError('');
    setFile(chosen);
    setFileName(chosen.name);
    const nextPreview = URL.createObjectURL(chosen);
    setPreview((current) => {
      if (current?.startsWith('blob:')) URL.revokeObjectURL(current);
      return nextPreview;
    });
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDrag(false);
    handleFile(e.dataTransfer.files?.[0]);
  };

  const analyze = async () => {
    if (!file) return setError('Upload a leaf image first.');
    if (!farmId) return setError('Please add and select a farm first.');

    setError('');
    setAnalyzing(true);
    try {
      const formData = new FormData();
      formData.append('image', file);
      formData.append('farmId', farmId);
      if (cropName.trim()) formData.append('cropName', cropName.trim());
      if (language) formData.append('language', language);

      const res = await apiRequest('/scans/predict', {
        method: 'POST',
        body: formData,
      });

      navigate(`/result/${res.data.scanId}`, { state: { scan: res.data } });
    } catch (err) {
      setError(err.message || 'Analysis failed. Please try again.');
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="shell">
      <Sidebar activePath="/scan" />
      <main className="main scan-wrap">
        <Topbar title="Scan Crop" subtitle="Upload a plant leaf image to detect potential disease using AI." />

        <div
          className={`dropzone ${drag ? 'drag' : ''}`}
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
          onDragLeave={() => setDrag(false)}
          onDrop={onDrop}
        >
          {preview ? (
            <>
              <img src={preview} alt="Selected leaf" />
              <h4>{fileName}</h4>
              <small>Click to choose a different image</small>
            </>
          ) : (
            <>
              <UploadCloud size={44} />
              <h4>Drag &amp; drop a leaf image here<br />or click to browse</h4>
              <small>JPG, PNG, JPEG or WEBP (Max 5 MB)</small>
            </>
          )}
          <input
            ref={inputRef} type="file" accept="image/png,image/jpeg,image/webp" hidden
            onChange={(e) => handleFile(e.target.files?.[0])}
          />
        </div>

        {error && (
          <div className="auth-alert" style={{ maxWidth: 620, margin: '0 auto 14px' }} role="alert">
            {error}
          </div>
        )}

        {!farmsLoading && farms.length === 0 ? (
          <div className="card" style={{ maxWidth: 620, margin: '0 auto 16px', textAlign: 'center' }}>
            <p style={{ marginBottom: 12, color: 'var(--muted)' }}>
              You need at least one farm registered before scanning a crop.
            </p>
            <Link to="/farms?new=1" className="btn btn-primary btn-sm">
              <Plus size={14} /> Add Your First Farm
            </Link>
          </div>
        ) : (
          <>
            <div className="form-row">
              <label htmlFor="scan-farm">Select Farm</label>
              <select id="scan-farm" className="select" value={farmId} onChange={(e) => setFarmId(e.target.value)} disabled={farmsLoading}>
                {farms.map((f) => (
                  <option key={f._id} value={f._id}>{f.farmName}</option>
                ))}
              </select>

              <label htmlFor="scan-crop">Crop Hint</label>
              <input
                id="scan-crop"
                className="input"
                value={cropName}
                onChange={(e) => setCropName(e.target.value)}
                placeholder="e.g. Tomato"
                list="common-crops"
              />
              <datalist id="common-crops">
                <option value="Tomato" />
                <option value="Potato" />
                <option value="Chilli" />
                <option value="Wheat" />
                <option value="Rice" />
                <option value="Cotton" />
              </datalist>
            </div>

            <div className="form-row">
              <label htmlFor="scan-lang">Response Language</label>
              <select id="scan-lang" className="select" value={language} onChange={(e) => setLanguage(e.target.value)}>
                <option value="en">English (en)</option>
                <option value="hi">Hindi (hi)</option>
                <option value="mr">Marathi (mr)</option>
                <option value="ta">Tamil (ta)</option>
                <option value="te">Telugu (te)</option>
              </select>
            </div>

            <div className="form-row">
              <button type="button" className="btn btn-primary btn-block" onClick={analyze} disabled={analyzing || farmsLoading}>
                <Sparkles size={16} /> {analyzing ? 'Analyzing with Gemini AI...' : 'Analyze Crop'}
              </button>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
