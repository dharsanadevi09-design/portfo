import { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Award,
  Briefcase,
  Check,
  Copy,
  FileText,
  GraduationCap,
  Layers,
  Mail,
  MapPin,
  Phone,
  Send,
} from 'lucide-react';

/** 01 / HOME PAGE — Strictly 2 main buttons: Resume & Service (both open modals, no extra pages) */
export function HomePage({ data, onOpenResume, onOpenServices }) {
  const { brand, home } = data;

  return (
    <div className="home-hero-block">
      <div className="status-pill" style={{ alignSelf: 'flex-start', marginBottom: 22 }}>
        <span className="status-dot-gold" aria-hidden="true" />
        <span>{brand.availability}</span>
      </div>

      <p className="eyebrow">{home.role}</p>

      <h1 className="home-title">
        {home.headlineLine1}
        <br />
        <span style={{ color: 'var(--accent)' }}>{home.headlineAccent}</span>
      </h1>

      <p className="page-lead">{home.tagline}</p>

      {/* Exactly 2 primary buttons on Home: Resume & Service */}
      <div className="home-cta-pair">
        <button type="button" className="btn btn-accent" onClick={onOpenResume}>
          <FileText size={17} />
          {home.resumeButtonLabel || 'Resume'}
        </button>
        <button type="button" className="btn btn-outline" onClick={onOpenServices}>
          <Layers size={17} />
          {home.serviceButtonLabel || 'Service'}
        </button>
      </div>

      <div className="stats-row">
        {(home.stats || []).map((st) => (
          <div key={st.id} className="stat-tile">
            <div className="stat-val">{st.value}</div>
            <div className="stat-label">{st.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

/** 02 / ABOUT PAGE */
export function AboutPage({ data }) {
  const { about } = data;

  return (
    <div>
      <p className="eyebrow">{about.eyebrow}</p>
      <h1 className="page-title">{about.title}</h1>
      <p className="page-lead">{about.lead}</p>

      <div className="stack-list">
        {(about.paragraphs || []).map((para, i) => (
          <div key={i} className="surface-card">
            <p style={{ fontSize: '0.96rem', lineHeight: 1.72, color: 'var(--light-muted)' }}>
              {para}
            </p>
          </div>
        ))}
      </div>

      <div className="facts-grid">
        {(about.facts || []).map((fact) => (
          <div key={fact.id} className="fact-box">
            <div className="fact-label">{fact.label}</div>
            <div className="fact-value">{fact.value}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

/** 03 / PROJECTS PAGE */
export function ProjectsPage({ data, onSelectProject }) {
  const [activeCategory, setActiveCategory] = useState('All');

  const categories = useMemo(() => {
    const set = new Set((data.projects || []).map((p) => p.category).filter(Boolean));
    return ['All', ...Array.from(set)];
  }, [data.projects]);

  const filtered = useMemo(() => {
    if (activeCategory === 'All') return data.projects || [];
    return (data.projects || []).filter((p) => p.category === activeCategory);
  }, [data.projects, activeCategory]);

  return (
    <div>
      <p className="eyebrow">03 / Projects</p>
      <h1 className="page-title">
        Selected <span className="accent">3D Work</span>
      </h1>
      <p className="page-lead">
        Filter by discipline or click any project card to inspect full architecture notes, metrics,
        and technical stack.
      </p>

      <div className="filter-row" role="tablist" aria-label="Project categories">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            role="tab"
            aria-selected={activeCategory === cat}
            className={`filter-btn ${activeCategory === cat ? 'active' : ''}`}
            onClick={() => setActiveCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="projects-grid-2">
        {filtered.map((project) => (
          <button
            key={project.id}
            type="button"
            className="project-tile"
            onClick={() => onSelectProject(project)}
          >
            <div className="project-tile-img-wrap">
              <img
                src={project.image}
                alt={project.title}
                className="project-tile-img"
                loading="lazy"
              />
              <span className="project-code-badge">
                {project.code} · {project.year}
              </span>
            </div>
            <div className="project-tile-body">
              <div className="project-tile-meta">
                <span>{project.category}</span>
                <ArrowUpRight size={14} />
              </div>
              <h3 className="project-tile-title">{project.title}</h3>
              <p className="project-tile-desc">{project.summary}</p>
              <div className="chip-row">
                {(project.stack || []).slice(0, 3).map((tech, idx) => (
                  <span key={`${tech}-${idx}`} className="chip">{tech}</span>
                ))}
              </div>
            </div>
          </button>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="surface-card" style={{ textAlign: 'center', color: 'var(--light-muted)' }}>
          No projects found in this category yet.
        </div>
      )}
    </div>
  );
}

/** 04 / EXPERIENCE PAGE — Includes EDUCATION inside the same page */
export function ExperiencePage({ data }) {
  return (
    <div>
      <p className="eyebrow">04 / Experience &amp; Education</p>
      <h1 className="page-title">
        Career &amp; <span className="accent">Education</span>
      </h1>
      <p className="page-lead">
        Professional timeline alongside academic background and foundational engineering milestones.
      </p>

      <h2 className="section-subhead" style={{ marginTop: 12 }}>
        <Briefcase size={20} style={{ color: 'var(--accent)' }} />
        Work Experience
      </h2>
      <div className="stack-list">
        {(data.experience || []).map((item) => (
          <article key={item.id} className="surface-card timeline-item">
            <div>
              <div className="timeline-date">{item.period}</div>
              <span className="timeline-badge">EXPERIENCE</span>
            </div>
            <div>
              <h3 className="timeline-heading">{item.role}</h3>
              <p className="timeline-org">
                {item.company} · {item.location}
              </p>
              <p className="timeline-text">{item.summary}</p>
              <div className="chip-row">
                {(item.highlights || []).map((hl, i) => (
                  <span key={`${hl}-${i}`} className="chip">{hl}</span>
                ))}
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Education lives right inside the Experience page as requested */}
      <h2 className="section-subhead">
        <GraduationCap size={22} style={{ color: 'var(--accent)' }} />
        Education
      </h2>
      <div className="stack-list">
        {(data.education || []).map((edu) => (
          <article key={edu.id} className="surface-card timeline-item">
            <div>
              <div className="timeline-date">{edu.period}</div>
              {edu.score && <span className="timeline-badge">{edu.score}</span>}
            </div>
            <div>
              <h3 className="timeline-heading">{edu.degree}</h3>
              <p className="timeline-org">
                {edu.institution} · {edu.location}
              </p>
              <p className="timeline-text" style={{ marginBottom: 0 }}>
                {edu.summary}
              </p>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

/** 05 / SKILLS PAGE — Includes CERTIFICATES inside the same page */
export function SkillsPage({ data, onViewCertificate }) {
  return (
    <div>
      <p className="eyebrow">05 / Skills &amp; Certificates</p>
      <h1 className="page-title">
        Skills &amp; <span className="accent">Certificates</span>
      </h1>
      <p className="page-lead">
        Core technical matrix spanning WebGL graphics, frontend architecture, spatial data, and
        verified credentials.
      </p>

      <h2 className="section-subhead" style={{ marginTop: 12 }}>
        <span className="dot" />
        Technical Matrix
      </h2>
      <div className="skills-grid-2">
        {(data.skills || []).map((skill) => (
          <article key={skill.id} className="surface-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
              <div>
                <p className="mono" style={{ fontSize: '0.68rem', color: 'var(--accent)', marginBottom: 4 }}>
                  {skill.axis}
                </p>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.16rem' }}>
                  {skill.domain}
                </h3>
              </div>
              <span className="mono" style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--accent)' }}>
                {skill.score}%
              </span>
            </div>

            <div className="skill-bar" aria-hidden="true">
              <div className="skill-bar-fill" style={{ width: `${Math.min(100, Math.max(0, Number(skill.score) || 0))}%` }} />
            </div>

            <p style={{ fontSize: '0.86rem', color: 'var(--light-muted)', lineHeight: 1.55, marginBottom: 14 }}>
              {skill.description}
            </p>
            <div className="chip-row">
              {(skill.tools || []).map((tool, i) => (
                <span key={`${tool}-${i}`} className="chip">{tool}</span>
              ))}
            </div>
          </article>
        ))}
      </div>

      {/* Certificates live right inside the Skills page as requested */}
      <h2 className="section-subhead">
        <Award size={22} style={{ color: 'var(--accent)' }} />
        Certificates
      </h2>
      <div className="cert-grid">
        {(data.certificates || []).map((cert) => (
          <article key={cert.id} className="surface-card cert-card">
            <div>
              <div className="cert-icon-box">
                <Award size={20} />
              </div>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.08rem', lineHeight: 1.32, marginBottom: 6 }}>
                {cert.title}
              </h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--light-muted)' }}>
                {cert.issuer}
              </p>
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 8,
                flexWrap: 'wrap',
                paddingTop: 12,
                borderTop: '1px solid var(--border)',
              }}
            >
              <span className="mono" style={{ fontSize: '0.68rem', color: 'var(--accent)' }}>
                {cert.year} {cert.credentialId ? `· ${cert.credentialId}` : ''}
              </span>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                style={{ padding: '7px 12px', fontSize: '0.74rem' }}
                onClick={() => onViewCertificate(cert)}
              >
                View Certificate
                <ArrowUpRight size={13} />
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

/** 06 / CONTACT PAGE */
export function ContactPage({ data, onSubmitMessage }) {
  const { contact } = data;
  const [copied, setCopied] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [sent, setSent] = useState(false);
  const [sentConfirmation, setSentConfirmation] = useState('');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(contact.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) return;
    setSubmitting(true);
    setSubmitError('');
    try {
      const res = await onSubmitMessage(form);
      if (res && res.ok === false) {
        setSubmitError(res.error || 'Could not send message. Please try again.');
      } else {
        const userGotMail = Boolean(res?.emailStatus?.userSent);
        setSentConfirmation(
          userGotMail
            ? 'Thank you for reaching out. Your message has been received and a confirmation email was sent to your inbox.'
            : 'Thank you for reaching out. Your message has been received.'
        );
        setForm({ name: '', email: '', subject: '', message: '' });
        setSent(true);
      }
    } catch (err) {
      setSubmitError(err?.message || 'Could not send message. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <p className="eyebrow">{contact.eyebrow}</p>
      <h1 className="page-title">{contact.title}</h1>
      <p className="page-lead">{contact.subtitle}</p>

      <div className="contact-layout">
        <div className="surface-card">
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 20, marginBottom: 6 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.9rem', color: 'var(--light-muted)' }}>
              <Phone size={15} style={{ color: 'var(--accent)' }} />
              {contact.phone}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.9rem', color: 'var(--light-muted)' }}>
              <MapPin size={15} style={{ color: 'var(--accent)' }} />
              {contact.location}
            </div>
          </div>

          <div className="email-strip">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
              <Mail size={16} style={{ color: 'var(--accent)', flexShrink: 0 }} />
              <span className="mono" style={{ fontSize: '0.84rem', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {contact.email}
              </span>
            </div>
            <button type="button" className="btn btn-outline btn-sm" onClick={handleCopy}>
              {copied ? <Check size={14} /> : <Copy size={14} />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>

          <div className="social-grid">
            {(contact.socials || []).map((soc) => (
              <a
                key={soc.id}
                href={soc.url}
                target={soc.url?.startsWith('http') ? '_blank' : undefined}
                rel={soc.url?.startsWith('http') ? 'noreferrer' : undefined}
                className="social-card"
              >
                <div>
                  <div style={{ fontSize: '0.88rem', fontWeight: 600 }}>{soc.label}</div>
                  <div className="mono" style={{ fontSize: '0.68rem', color: 'var(--light-subtle)' }}>
                    {soc.handle}
                  </div>
                </div>
                <ArrowUpRight size={15} style={{ color: 'var(--accent)' }} />
              </a>
            ))}
          </div>
        </div>

        <div className="surface-card">
          {sent ? (
            <div style={{ textAlign: 'center', padding: '26px 12px' }}>
              <Check size={34} style={{ color: 'var(--accent)', margin: '0 auto 12px' }} />
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.35rem', marginBottom: 8 }}>
                Message Sent
              </h3>
              <p style={{ color: 'var(--light-muted)', fontSize: '0.92rem', marginBottom: 18 }}>
                {sentConfirmation || 'Thank you for reaching out. Your message has been received.'}
              </p>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => setSent(false)}>
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <div className="form-row-2">
                <div className="field">
                  <label htmlFor="c-name">Your Name</label>
                  <input
                    id="c-name"
                    type="text"
                    required
                    placeholder="Enter your name"
                    value={form.name}
                    onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  />
                </div>
                <div className="field">
                  <label htmlFor="c-email">Email</label>
                  <input
                    id="c-email"
                    type="email"
                    required
                    placeholder="you@example.com"
                    value={form.email}
                    onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                  />
                </div>
              </div>
              <div className="field">
                <label htmlFor="c-subject">Subject</label>
                <input
                  id="c-subject"
                  type="text"
                  placeholder="Project Inquiry / Collaboration"
                  value={form.subject}
                  onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))}
                />
              </div>
              <div className="field">
                <label htmlFor="c-msg">Message</label>
                <textarea
                  id="c-msg"
                  required
                  placeholder="Write your message here..."
                  value={form.message}
                  onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                />
              </div>
              {submitError && (
                <p className="mono" style={{ fontSize: '0.72rem', color: 'var(--accent)', marginBottom: 12 }}>
                  {submitError}
                </p>
              )}
              <button type="submit" className="btn btn-accent" style={{ width: '100%' }} disabled={submitting}>
                <Send size={15} />
                {submitting ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
