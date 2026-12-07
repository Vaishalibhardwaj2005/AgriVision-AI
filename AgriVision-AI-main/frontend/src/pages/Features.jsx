import { Link } from 'react-router-dom';
import {
  Leaf, BarChart3, Cloud, BookOpen, Sprout, GitCompare, MessageSquare, ShieldCheck, ArrowRight,
} from 'lucide-react';
import PublicNav from '../components/PublicNav.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const CAPABILITIES = [
  {
    icon: Leaf,
    title: 'AI Leaf Disease Detection',
    text: 'Upload a plant leaf photo and receive structured disease predictions, confidence scores, severity levels, and observable symptoms powered by Google Gemini.',
  },
  {
    icon: Sprout,
    title: 'Multi-Farm Management',
    text: 'Register multiple farms with location, area, soil type, irrigation method, and crop lists so every scan stays organized by field.',
  },
  {
    icon: GitCompare,
    title: 'Scan History & Comparison',
    text: 'Filter past scans by farm, crop, health status, or date, export text reports, and compare two scans side-by-side to track recovery or spread.',
  },
  {
    icon: Cloud,
    title: 'Weather & Crop Risk Insights',
    text: 'Check real-time temperature, humidity, and rainfall alongside rule-based stress indicators for fungal pressure, heat stress, and cold stress.',
  },
  {
    icon: BookOpen,
    title: 'Farming & Treatment Advisories',
    text: 'Access preventive practices, organic treatment options, and safe chemical guidance searchable by crop, disease, and language.',
  },
  {
    icon: MessageSquare,
    title: 'Farmer Feedback & Analytics',
    text: 'Rate AI predictions, record field accuracy, and monitor crop health trends across farmer and administrator dashboards.',
  },
];

export default function Features() {
  const { user } = useAuth();
  const ctaPath = user ? (user.role === 'admin' ? '/admin' : '/scan') : '/signup';

  return (
    <div className="public-page">
      <PublicNav />

      <main className="public-wrap">
        <section className="public-hero">
          <span className="pill pill-green"><BarChart3 size={13} /> Platform Capabilities</span>
          <h1>Everything you need to monitor crop health</h1>
          <p>
            AgriVision AI combines multimodal leaf analysis, farm record keeping, weather-based risk
            indicators, and expert agricultural advisories in a single farmer-friendly workspace.
          </p>
          <div className="hero-cta" style={{ justifyContent: 'center' }}>
            <Link to={ctaPath} className="btn btn-primary">
              {user ? 'Scan a Crop Now' : 'Get Started Free'} <ArrowRight size={16} />
            </Link>
            <Link to="/about" className="btn btn-outline">How It Works</Link>
          </div>
        </section>

        <section className="info-grid">
          {CAPABILITIES.map(({ icon: Icon, title, text }) => (
            <article className="card info-card" key={title}>
              <div className="stat-icon green"><Icon size={24} /></div>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </section>

        <section className="card disclaimer-box">
          <ShieldCheck size={22} color="var(--g600)" style={{ flexShrink: 0 }} />
          <div>
            <strong>Preliminary Visual Assessment</strong>
            <p>
              AI crop-health results provide preliminary visual guidance and should always be verified
              with qualified agricultural experts and local product labels before treatment.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
