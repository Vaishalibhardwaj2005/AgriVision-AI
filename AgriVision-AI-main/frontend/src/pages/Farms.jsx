import { useCallback, useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Plus, Pencil, Trash2, Search, MapPin, Sprout, ScanLine, X } from 'lucide-react';
import Sidebar from '../components/Sidebar.jsx';
import Topbar from '../components/Topbar.jsx';
import { apiRequest } from '../lib/api.js';

const EMPTY_FORM = {
  farmName: '',
  location: '',
  state: '',
  district: '',
  village: '',
  area: '',
  areaUnit: 'acre',
  soilType: '',
  irrigationType: '',
  crops: '',
};

const AREA_UNITS = ['acre', 'hectare', 'bigha', 'sq_meter'];

export default function Farms() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [farms, setFarms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(() => searchParams.get('new') === '1');
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const loadFarms = useCallback(async (q = '') => {
    setLoading(true);
    setError('');
    try {
      const qs = new URLSearchParams({ limit: '50' });
      if (q.trim()) qs.set('search', q.trim());
      const res = await apiRequest(`/farms?${qs.toString()}`);
      setFarms(res.data?.farms ?? []);
    } catch (err) {
      setError(err.message || 'Failed to load farms');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadFarms();
  }, [loadFarms]);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setShowForm(true);
    setError('');
  };

  const openEdit = (farm) => {
    setEditingId(farm._id);
    setForm({
      farmName: farm.farmName || '',
      location: farm.location || '',
      state: farm.state || '',
      district: farm.district || '',
      village: farm.village || '',
      area: farm.area ?? '',
      areaUnit: farm.areaUnit || 'acre',
      soilType: farm.soilType || '',
      irrigationType: farm.irrigationType || '',
      crops: Array.isArray(farm.crops) ? farm.crops.join(', ') : '',
    });
    setShowForm(true);
    setError('');
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    if (searchParams.get('new')) setSearchParams({});
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.farmName.trim().length < 2) {
      setError('Farm name must be at least 2 characters.');
      return;
    }

    const body = { farmName: form.farmName.trim() };
    for (const key of ['location', 'state', 'district', 'village', 'soilType', 'irrigationType']) {
      if (form[key].trim()) body[key] = form[key].trim();
    }
    if (form.area !== '' && Number(form.area) > 0) {
      body.area = Number(form.area);
      body.areaUnit = form.areaUnit;
    }
    const crops = form.crops
      .split(',')
      .map((c) => c.trim())
      .filter(Boolean);
    if (crops.length > 0) body.crops = crops;

    setSaving(true);
    setError('');
    try {
      if (editingId) {
        await apiRequest(`/farms/${editingId}`, { method: 'PUT', body });
      } else {
        await apiRequest('/farms', { method: 'POST', body });
      }
      closeForm();
      await loadFarms(search);
    } catch (err) {
      setError(err.message || 'Could not save farm');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (farm) => {
    if (!window.confirm(`Delete farm "${farm.farmName}"? Existing scan history will be preserved.`)) return;
    setError('');
    try {
      await apiRequest(`/farms/${farm._id}`, { method: 'DELETE' });
      setFarms((prev) => prev.filter((f) => f._id !== farm._id));
    } catch (err) {
      setError(err.message || 'Could not delete farm');
    }
  };

  return (
    <div className="shell">
      <Sidebar activePath="/farms" />
      <main className="main">
        <Topbar title="My Farms" subtitle="Manage your registered farms, locations, and crops.">
          <button type="button" className="btn btn-primary btn-sm" onClick={openCreate}>
            <Plus size={15} /> Add Farm
          </button>
        </Topbar>

        {error && <div className="auth-alert" role="alert">{error}</div>}

        {showForm && (
          <section className="card" style={{ marginBottom: 18 }}>
            <div className="card-head">
              <h3>{editingId ? 'Edit Farm' : 'Add New Farm'}</h3>
              <button type="button" className="btn btn-ghost btn-sm" onClick={closeForm}>
                <X size={14} /> Cancel
              </button>
            </div>
            <form className="page-form" onSubmit={handleSubmit}>
              <div className="form-grid-3">
                <div className="field">
                  <label>Farm Name *</label>
                  <input className="input" value={form.farmName} onChange={(e) => setForm({ ...form, farmName: e.target.value })} placeholder="Mohan Farm" required />
                </div>
                <div className="field">
                  <label>Location / City</label>
                  <input className="input" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="Pune, Maharashtra" />
                </div>
                <div className="field">
                  <label>Crops (comma separated)</label>
                  <input className="input" value={form.crops} onChange={(e) => setForm({ ...form, crops: e.target.value })} placeholder="Tomato, Potato, Chilli" />
                </div>
                <div className="field">
                  <label>State</label>
                  <input className="input" value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} placeholder="Maharashtra" />
                </div>
                <div className="field">
                  <label>District</label>
                  <input className="input" value={form.district} onChange={(e) => setForm({ ...form, district: e.target.value })} placeholder="Pune" />
                </div>
                <div className="field">
                  <label>Village</label>
                  <input className="input" value={form.village} onChange={(e) => setForm({ ...form, village: e.target.value })} placeholder="Baramati" />
                </div>
                <div className="field">
                  <label>Area</label>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <input className="input" type="number" step="0.1" min="0" value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })} placeholder="5" />
                    <select className="select" style={{ maxWidth: 110 }} value={form.areaUnit} onChange={(e) => setForm({ ...form, areaUnit: e.target.value })}>
                      {AREA_UNITS.map((u) => <option key={u} value={u}>{u}</option>)}
                    </select>
                  </div>
                </div>
                <div className="field">
                  <label>Soil Type</label>
                  <input className="input" value={form.soilType} onChange={(e) => setForm({ ...form, soilType: e.target.value })} placeholder="Loamy" />
                </div>
                <div className="field">
                  <label>Irrigation Type</label>
                  <input className="input" value={form.irrigationType} onChange={(e) => setForm({ ...form, irrigationType: e.target.value })} placeholder="Drip" />
                </div>
              </div>
              <div style={{ marginTop: 14, display: 'flex', gap: 10 }}>
                <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>
                  {saving ? 'Saving...' : editingId ? 'Update Farm' : 'Save Farm'}
                </button>
              </div>
            </form>
          </section>
        )}

        <section className="card">
          <div className="filters">
            <input
              className="input"
              placeholder="Search by farm name, state, district, or village..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && loadFarms(search)}
            />
            <button type="button" className="btn btn-primary btn-sm" onClick={() => loadFarms(search)}>
              <Search size={14} /> Search
            </button>
          </div>

          {loading ? (
            <p className="muted-empty">Loading farms...</p>
          ) : farms.length === 0 ? (
            <div className="muted-empty">
              <Sprout size={34} style={{ marginBottom: 8, opacity: 0.7 }} />
              <p>No farms found yet. Add your first farm to start scanning crops.</p>
            </div>
          ) : (
            <div className="farm-grid">
              {farms.map((farm) => (
                <div className="card farm-card" key={farm._id}>
                  <div className="card-head" style={{ marginBottom: 8 }}>
                    <h3>{farm.farmName}</h3>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button type="button" className="icon-btn" title="Edit farm" onClick={() => openEdit(farm)}>
                        <Pencil size={15} />
                      </button>
                      <button type="button" className="icon-btn danger" title="Delete farm" onClick={() => handleDelete(farm)}>
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                  <p className="farm-meta">
                    <MapPin size={13} />
                    {[farm.village, farm.district, farm.state, farm.location].filter(Boolean).join(', ') || 'Location not specified'}
                  </p>
                  {farm.area && (
                    <p className="farm-meta">Area: <b>{farm.area} {farm.areaUnit}</b></p>
                  )}
                  {(farm.soilType || farm.irrigationType) && (
                    <p className="farm-meta">
                      {[farm.soilType && `Soil: ${farm.soilType}`, farm.irrigationType && `Irrigation: ${farm.irrigationType}`].filter(Boolean).join(' · ')}
                    </p>
                  )}
                  {farm.crops?.length > 0 && (
                    <div className="tag-row">
                      {farm.crops.map((c) => <span className="pill pill-green" key={c}>{c}</span>)}
                    </div>
                  )}
                  <div style={{ marginTop: 12 }}>
                    <Link to={`/scan?farmId=${farm._id}`} className="btn btn-outline btn-sm">
                      <ScanLine size={14} /> Scan Crop Here
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
