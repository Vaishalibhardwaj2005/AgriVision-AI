import { useState } from 'react';
import { Mail, MapPin, Clock, Send, CheckCircle2 } from 'lucide-react';
import PublicNav from '../components/PublicNav.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function Contact() {
  const { user } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    subject: '',
    message: '',
  });
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (form.name.trim().length < 2) return setError('Please enter your name (at least 2 characters).');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) return setError('Please enter a valid email address.');
    if (form.subject.trim().length < 3) return setError('Please enter a brief subject.');
    if (form.message.trim().length < 10) return setError('Please write a message of at least 10 characters.');

    setSent(true);
  };

  return (
    <div className="public-page">
      <PublicNav />

      <main className="public-wrap">
        <section className="public-hero">
          <span className="pill pill-green">Contact Us</span>
          <h1>We are here to help growers and partners</h1>
          <p>
            Have questions about crop scans, farm onboarding, regional language support, or
            agronomy partnerships? Reach out to the AgriVision AI team.
          </p>
        </section>

        <section className="contact-grid">
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div>
              <h3 style={{ marginBottom: 6 }}>Get in Touch</h3>
              <p style={{ fontSize: 13, color: 'var(--muted)', lineHeight: 1.6 }}>
                Our support team responds to farmer inquiries, feedback, and technical questions.
              </p>
            </div>

            <div className="contact-item">
              <div className="stat-icon green"><Mail size={20} /></div>
              <div>
                <small>Email Support</small>
                <strong><a href="mailto:support@agrivision.ai">vaishalibhardwaj1705@gmail.com</a></strong>
              </div>
            </div>

            <div className="contact-item">
              <div className="stat-icon blue"><Clock size={20} /></div>
              <div>
                <small>Support Hours</small>
                <strong>Mon – Sat, 9:00 AM – 6:00 PM IST</strong>
              </div>
            </div>

            <div className="contact-item">
              <div className="stat-icon green"><MapPin size={20} /></div>
              <div>
                <small>Agricultural Tech Hub</small>
                <strong>Delhi, India</strong>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-head"><h3>Send a Message</h3></div>

            {sent ? (
              <div className="muted-empty" style={{ padding: '24px 12px' }}>
                <CheckCircle2 size={40} color="var(--g600)" style={{ marginBottom: 10 }} />
                <h4 style={{ marginBottom: 6 }}>Message received</h4>
                <p style={{ marginBottom: 16 }}>
                  Thanks, {form.name.trim()}. We noted your inquiry regarding &ldquo;{form.subject.trim()}&rdquo; and will follow up at {form.email.trim()}.
                </p>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => {
                    setSent(false);
                    setForm((prev) => ({ ...prev, subject: '', message: '' }));
                  }}
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form className="page-form" onSubmit={handleSubmit} noValidate>
                {error && <div className="auth-alert" role="alert">{error}</div>}
                <div className="auth-row-2">
                  <div className="field">
                    <label htmlFor="contact-name">Your Name</label>
                    <input
                      id="contact-name"
                      className="input"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="Vaishali Bhardwaj"
                      required
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="contact-email">Email Address</label>
                    <input
                      id="contact-email"
                      className="input"
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="you@example.com"
                      required
                    />
                  </div>
                </div>

                <div className="field" style={{ marginTop: 12 }}>
                  <label htmlFor="contact-subject">Subject</label>
                  <input
                    id="contact-subject"
                    className="input"
                    value={form.subject}
                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                    placeholder="Question about crop scan or farm setup"
                    required
                  />
                </div>

                <div className="field" style={{ marginTop: 12 }}>
                  <label htmlFor="contact-msg">Message</label>
                  <textarea
                    id="contact-msg"
                    className="input"
                    rows={4}
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder="Tell us how we can help..."
                    required
                  />
                </div>

                <button type="submit" className="btn btn-primary btn-sm" style={{ marginTop: 14 }}>
                  <Send size={14} /> Send Message
                </button>
              </form>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
