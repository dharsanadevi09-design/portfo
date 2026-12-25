import { useEffect } from 'react';
import { ArrowUpRight, Code2, Download, X } from 'lucide-react';

function ModalShell({ onClose, titleId, imageOnly = false, children }) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  return (
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      onClick={onClose}
    >
      <div
        className={`modal-box ${imageOnly ? 'modal-box-image' : ''}`}
        onClick={(e) => e.stopPropagation()}
      >
        <button type="button" className="modal-close" onClick={onClose} aria-label="Close modal">
          <X size={18} />
        </button>
        {children}
      </div>
    </div>
  );
}

/** Resume Modal — IMAGE ONLY as requested (no extra text blocks) */
export function ResumeModal({ data, onClose }) {
  const resumeImg = data.resume?.resumeImage || '/assets/resume-preview.svg';
  const downloadHref = data.resume?.downloadUrl || resumeImg;

  return (
    <ModalShell onClose={onClose} titleId="resume-modal-title" imageOnly>
      <div className="image-modal-frame">
        <h2 id="resume-modal-title" className="sr-only">
          Resume Image
        </h2>
        <img src={resumeImg} alt="Resume" className="image-modal-img" />
        <a
          href={downloadHref}
          download="Resume"
          target={data.resume?.downloadUrl ? '_blank' : undefined}
          rel={data.resume?.downloadUrl ? 'noreferrer' : undefined}
          className="image-modal-download btn btn-accent btn-sm"
        >
          <Download size={14} />
          {data.resume?.downloadLabel || 'Download'}
        </a>
      </div>
    </ModalShell>
  );
}

/** Certificate Image Modal — opened via "View Certificate" button on Skills page */
export function CertificateModal({ certificate, onClose }) {
  if (!certificate) return null;
  const certImg = certificate.image || '/assets/certificate-preview.svg';

  return (
    <ModalShell onClose={onClose} titleId="cert-modal-title" imageOnly>
      <div className="image-modal-frame">
        <h2 id="cert-modal-title" className="sr-only">
          {certificate.title}
        </h2>
        <img src={certImg} alt={certificate.title} className="image-modal-img" />
      </div>
    </ModalShell>
  );
}

/** Service Modal — opened strictly inside Home page via "Service" button (no extra page) */
export function ServiceModal({ services, onClose, onBook }) {
  return (
    <ModalShell onClose={onClose} titleId="service-modal-title">
      <div className="modal-content">
        <p className="eyebrow">Services &amp; Capabilities</p>
        <h2
          id="service-modal-title"
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'clamp(1.6rem, 3vw, 2.2rem)',
            fontWeight: 700,
            marginBottom: 8,
          }}
        >
          What I Can Build For You
        </h2>
        <p style={{ color: 'var(--light-muted)', marginBottom: 24, lineHeight: 1.6 }}>
          Flexible offerings tailored to your goals, timeline, and product architecture.
        </p>

        <div className="stack-list">
          {services.map((srv) => (
            <div key={srv.id} className="surface-card" style={{ padding: 22 }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  flexWrap: 'wrap',
                  gap: 10,
                  marginBottom: 10,
                }}
              >
                <div>
                  <span className="mono" style={{ fontSize: '0.7rem', color: 'var(--accent)' }}>
                    {srv.code} · {srv.delivery}
                  </span>
                  <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.28rem', marginTop: 4 }}>
                    {srv.title}
                  </h3>
                </div>
                <span className="gold-chip" style={{ fontSize: '0.72rem' }}>{srv.price}</span>
              </div>

              <p style={{ fontSize: '0.9rem', color: 'var(--light-muted)', lineHeight: 1.6, marginBottom: 14 }}>
                {srv.description}
              </p>

              <div className="chip-row">
                {(srv.deliverables || []).map((item, idx) => (
                  <span key={`${item}-${idx}`} className="chip">{item}</span>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div style={{ marginTop: 24, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-accent"
            onClick={() => {
              onClose();
              onBook();
            }}
          >
            Start a Project
            <ArrowUpRight size={16} />
          </button>
          <button type="button" className="btn btn-outline" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </ModalShell>
  );
}

/** Case Study Modal for Projects Page */
export function CaseStudyModal({ project, onClose }) {
  if (!project) return null;

  return (
    <ModalShell onClose={onClose} titleId="project-modal-title">
      <img
        src={project.image}
        alt={project.title}
        style={{ width: '100%', aspectRatio: '16 / 8.5', objectFit: 'cover', borderBottom: '1px solid var(--border)' }}
      />
      <div className="modal-content">
        <p className="mono" style={{ fontSize: '0.72rem', color: 'var(--accent)', marginBottom: 8 }}>
          {project.code} · {project.category} · {project.year} · {project.role}
        </p>
        <h2
          id="project-modal-title"
          style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.6rem, 3vw, 2.2rem)', marginBottom: 8 }}
        >
          {project.title}
        </h2>
        <p style={{ color: 'var(--light-muted)', lineHeight: 1.65, marginBottom: 20 }}>
          {project.subtitle} — {project.summary}
        </p>

        {project.metrics?.length > 0 && (
          <div className="stats-row" style={{ maxWidth: '100%', marginBottom: 22 }}>
            {project.metrics.map((m, i) => (
              <div key={`${m.label}-${i}`} className="stat-tile">
                <div className="stat-val">{m.value}</div>
                <div className="stat-label">{m.label}</div>
              </div>
            ))}
          </div>
        )}

        <div className="facts-grid" style={{ marginTop: 0, marginBottom: 22 }}>
          <div className="fact-box">
            <div className="fact-label">Challenge</div>
            <p style={{ fontSize: '0.88rem', lineHeight: 1.6, color: 'var(--light-muted)' }}>
              {project.challenge}
            </p>
          </div>
          <div className="fact-box">
            <div className="fact-label">Solution</div>
            <p style={{ fontSize: '0.88rem', lineHeight: 1.6, color: 'var(--light-muted)' }}>
              {project.solution}
            </p>
          </div>
        </div>

        <div className="chip-row" style={{ marginBottom: 22 }}>
          {(project.stack || []).map((tech, i) => (
            <span key={`${tech}-${i}`} className="chip">{tech}</span>
          ))}
        </div>

        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <a
            href={project.liveUrl || '#'}
            target={project.liveUrl && project.liveUrl !== '#' ? '_blank' : undefined}
            rel={project.liveUrl && project.liveUrl !== '#' ? 'noreferrer' : undefined}
            onClick={(e) => (!project.liveUrl || project.liveUrl === '#') && e.preventDefault()}
            className="btn btn-accent btn-sm"
          >
            Live Project
            <ArrowUpRight size={14} />
          </a>
          <a
            href={project.repoUrl || '#'}
            target={project.repoUrl && project.repoUrl !== '#' ? '_blank' : undefined}
            rel={project.repoUrl && project.repoUrl !== '#' ? 'noreferrer' : undefined}
            onClick={(e) => (!project.repoUrl || project.repoUrl === '#') && e.preventDefault()}
            className="btn btn-outline btn-sm"
          >
            <Code2 size={14} />
            Source / Notes
          </a>
        </div>
      </div>
    </ModalShell>
  );
}
