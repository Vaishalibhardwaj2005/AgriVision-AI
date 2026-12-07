import { Link } from 'react-router-dom';
import { Camera, Cpu, ClipboardCheck, Sprout, ArrowRight, ShieldAlert } from 'lucide-react';
import PublicNav from '../components/PublicNav.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const STEPS = [
  {
    step: '01',
    icon: Sprout,
    title: 'Register Your Farm',
    text: 'Create an account and add your farm plots, crops, soil type, and irrigation details.',
  },
  {
    step: '02',
    icon: Camera,
    title: 'Upload a Leaf Photo',
    text: 'Drag and drop or capture a clear photo of an affected or healthy leaf in JPG, PNG, or WEBP format.',
  },
  {
    step: '03',
    icon: Cpu,
    title: 'AI Visual Analysis',
    text: 'Google Gemini evaluates visible symptoms, estimates likelihood and severity, and flags non-plant images safely.',
  },
  {
    step: '04',
    icon: ClipboardCheck,
    title: 'Act & Track Over Time',
    text: 'Review prevention, organic, and chemical guidance, save reports, and compare follow-up scans.',
  },
];

export default function About() {
  const { user } = useAuth();

  return (
    <div className="public-page">
      <PublicNav />

      <main className="public-wrap">
        <section className="public-hero">
          <span className="pill pill-green">About AgriVision AI</span>
          <h1>Empowering farmers with accessible crop-health intelligence</h1>
          <p>
            Early recognition of leaf stress and plant disease helps protect yields and reduce
            unnecessary chemical sprays. AgriVision AI turns everyday leaf photos into structured,
            multilingual agricultural insights.
          </p>
        </section>

        <section className="card" style={{ marginBottom: 22 }}>
          <div className="card-head"><h3>How AgriVision AI Works</h3></div>
          <div className="step-grid">
            {STEPS.map(({ step, icon: Icon, title, text }) => (
              <div className="step-item" key={step}>
                <div className="step-top">
                  <span className="step-num">{step}</span>
                  <Icon size={20} color="var(--g600)" />
                </div>
                <h4>{title}</h4>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="grid-2" style={{ marginBottom: 22 }}>
          <div className="card">
            <div className="card-head"><h3>Our Mission</h3></div>
            <p style={{ fontSize: 14, lineHeight: 1.7, color: 'var(--muted)' }}>
              Smallholder and commercial growers alike need fast, clear guidance when symptoms appear
              in the field. AgriVision AI pairs modern vision models with structured farm history and
              weather context so growers can spot patterns early and consult experts with better data.
            </p>
          </div>
          <div className="card">
            <div className="card-head"><h3>Responsible AI Practices</h3></div>
            <p style={{ fontSize: 14, lineHeight: 1.7, color: 'var(--muted)' }}>
              Our analysis pipeline validates every response, avoids fabricated dosages or false
              certainty, supports multiple regional languages, and collects farmer feedback to
              continuously benchmark real-world accuracy.
            </p>
          </div>
        </section>

        <section className="card disclaimer-box" style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start', flex: 1, minWidth: 240 }}>
            <ShieldAlert size={22} color="var(--amber)" style={{ flexShrink: 0 }} />
            <div>
              <strong>Agricultural Advisory Notice</strong>
              <p>
                Predictions are preliminary assessments only. Always consult a local agronomist and
                follow registered product instructions before applying treatments.
              </p>
            </div>
          </div>
          <Link to={user ? '/dashboard' : '/signup'} className="btn btn-primary btn-sm">
            {user ? 'Go to Dashboard' : 'Create Free Account'} <ArrowRight size={14} />
          </Link>
        </section>
      </main>
    </div>
  );
}
