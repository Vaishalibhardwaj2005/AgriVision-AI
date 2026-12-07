import { Link } from 'react-router-dom';
import { ArrowRight, Leaf, BarChart3, Cloud, BookOpen, Camera, Cpu, ShieldCheck } from 'lucide-react';
import PublicNav from '../components/PublicNav.jsx';
import Logo from '../components/Logo.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const features = [
  { icon: Leaf, title: 'AI Disease Detection', text: 'Identify crop diseases with high accuracy' },
  { icon: BarChart3, title: 'Crop Health Monitoring', text: 'Track crop condition over time' },
  { icon: Cloud, title: 'Weather Insights', text: 'Get weather updates and crop risk alerts' },
  { icon: BookOpen, title: 'Farming Advisory', text: 'Receive treatment and prevention guidance' },
];

const workflow = [
  { icon: Camera, step: '01', title: 'Upload Leaf Photo', text: 'Snap or drop a clear plant leaf image.' },
  { icon: Cpu, step: '02', title: 'AI Visual Analysis', text: 'Detect disease likelihood, symptoms & severity.' },
  { icon: ShieldCheck, step: '03', title: 'Act & Track', text: 'Follow treatment guides & compare scans.' },
];

export default function Landing() {
  const { user } = useAuth();
  const dashboardPath = user?.role === 'admin' ? '/admin' : '/dashboard';

  return (
    <div className="landing">
      <PublicNav />

      <section className="hero" id="home">
        <div>
          <h1>
            AI-Powered<br />Crop Disease Detection<br />&amp; Crop Health Monitoring
          </h1>
          <p className="lead">
            Identify crop diseases from leaf images, monitor crop health, get weather-based risk
            insights, and receive expert farming guidance.
          </p>
          <div className="hero-cta">
            <Link to={user ? dashboardPath : '/signup'} className="btn btn-primary">
              Get Started <ArrowRight size={16} />
            </Link>
            <Link to="/features" className="btn btn-outline">Learn More</Link>
          </div>
        </div>
        <div className="hero-visual" role="img" aria-label="Farmer scanning a crop leaf with AgriVision AI" />
      </section>

      <section className="features" id="features">
        {features.map(({ icon: Icon, title, text }) => (
          <Link to="/features" className="feature" key={title}>
            <Icon size={30} />
            <h4>{title}</h4>
            <p>{text}</p>
          </Link>
        ))}
      </section>

      <section className="landing-band" id="about">
        <div className="card landing-showcase">
          <div className="showcase-copy">
            <span className="pill pill-green">Field to Forecast</span>
            <h2>Smarter crop care, from field to forecast</h2>
            <p>
              AgriVision AI brings disease detection, weather-based stress indicators, and practical
              advisory guidance into one organized workspace for your farms.
            </p>
            <div className="hero-cta">
              <Link to={user ? '/scan' : '/signup'} className="btn btn-primary btn-sm">
                {user ? 'Scan a Crop' : 'Create Free Account'} <ArrowRight size={14} />
              </Link>
              <Link to="/about" className="btn btn-ghost btn-sm">How It Works</Link>
            </div>
          </div>

          <div className="showcase-steps">
            {workflow.map(({ icon: Icon, step, title, text }) => (
              <div className="mini-step" key={step}>
                <div className="mini-step-icon"><Icon size={18} /></div>
                <div>
                  <small>Step {step}</small>
                  <h4>{title}</h4>
                  <p>{text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="landing-footer" id="contact">
        <div className="footer-brand">
          <Logo to="/" />
          <p>Preliminary AI crop-health insights, farm tracking, and weather risk guidance.</p>
        </div>
        <div className="footer-links">
          <Link to="/">Home</Link>
          <Link to="/features">Features</Link>
          <Link to="/about">About</Link>
          <Link to="/contact">Contact</Link>
          <a href="mailto:support@agrivision.ai">vaishalibhardwaj1705@gmail.com</a>
        </div>
      </footer>
    </div>
  );
}
