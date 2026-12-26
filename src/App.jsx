import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import MatrixBackground3D from './components/MatrixBackground3D';
import RightPortrait3D from './components/RightPortrait3D';
import {
  AboutPage,
  ContactPage,
  ExperiencePage,
  HomePage,
  ProjectsPage,
  SkillsPage,
} from './components/PortfolioPages';
import {
  CaseStudyModal,
  CertificateModal,
  ResumeModal,
  ServiceModal,
} from './components/PortfolioModals';
import AdminPanel from './components/AdminPanel';
import {
  deleteAdminMessageRemote,
  fetchAdminMessagesRemote,
  fetchPortfolioFromSupabase,
  loadPortfolioData,
  savePortfolioToSupabase,
  submitContactMessageToSupabase,
} from './utils/portfolioStore';
import { DEFAULT_PORTFOLIO_DATA } from './data/defaultPortfolioData';

const CURRENT_YEAR = new Date().getFullYear();

// Visible navigation — strictly NO admin link anywhere!
const NAV_PAGES = [
  { id: 'home', idx: '01', label: 'Home' },
  { id: 'about', idx: '02', label: 'About' },
  { id: 'projects', idx: '03', label: 'Projects' },
  { id: 'experience', idx: '04', label: 'Experience' },
  { id: 'skills', idx: '05', label: 'Skills' },
  { id: 'contact', idx: '06', label: 'Contact' },
];

const VALID_PAGES = new Set(['home', 'about', 'projects', 'experience', 'skills', 'contact', 'admin']);

function SocialBrandIcon({ label = '', url = '' }) {
  const text = `${label} ${url}`.toLowerCase();
  const props = {
    width: 15,
    height: 15,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.9,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    className: 'footer-social-icon',
    'aria-hidden': true,
  };

  if (text.includes('instagram')) {
    return (
      <svg {...props}>
        <rect x="2" y="2" width="20" height="20" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none" />
      </svg>
    );
  }
  if (text.includes('linkedin')) {
    return (
      <svg {...props}>
        <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z" />
        <rect x="2" y="9" width="4" height="12" />
        <circle cx="4" cy="4" r="2" />
      </svg>
    );
  }
  if (text.includes('github')) {
    return (
      <svg {...props}>
        <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.4 5.4 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65S8.93 17.38 9 18v4" />
        <path d="M9 18c-4.51 2-5-2-7-2" />
      </svg>
    );
  }
  if (text.includes('twitter') || text.includes('x.com')) {
    return (
      <svg {...props}>
        <path d="M4 4l11.73 16h4.27L8.27 4H4z" />
        <path d="M4 20l6.77-6.77M20 4l-6.77 6.77" />
      </svg>
    );
  }
  if (text.includes('youtube')) {
    return (
      <svg {...props}>
        <rect x="2" y="5" width="20" height="14" rx="4" />
        <polygon points="10 9 15 12 10 15 10 9" fill="currentColor" stroke="none" />
      </svg>
    );
  }
  if (text.includes('mail') || text.includes('@')) {
    return (
      <svg {...props}>
        <rect x="2" y="4" width="20" height="16" rx="2" />
        <path d="m22 7-10 6L2 7" />
      </svg>
    );
  }
  return (
    <svg {...props}>
      <circle cx="12" cy="12" r="10" />
      <path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
    </svg>
  );
}

function getRouteFromHash() {
  const raw = window.location.hash.replace(/^#\/?/, '').trim().toLowerCase();
  return VALID_PAGES.has(raw) ? raw : 'home';
}

export default function App() {
  const [data, setData] = useState(() => loadPortfolioData());
  const [dbSource, setDbSource] = useState('loading');
  const [route, setRoute] = useState(() => getRouteFromHash());
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // In-page modals
  const [showResumeModal, setShowResumeModal] = useState(false);
  const [showServiceModal, setShowServiceModal] = useState(false);
  const [activeProject, setActiveProject] = useState(null);
  const [activeCertificate, setActiveCertificate] = useState(null);

  // Hydrate portfolio live from Supabase Postgres on startup
  useEffect(() => {
    let active = true;
    fetchPortfolioFromSupabase().then((res) => {
      if (!active) return;
      if (res?.data) {
        setData(res.data);
      }
      setDbSource(res?.ok ? 'supabase' : 'local');
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      setRoute(getRouteFromHash());
      setMobileMenuOpen(false);
      window.scrollTo({ top: 0, behavior: 'instant' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = (pageId) => {
    window.location.hash = pageId;
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveData = async (password, nextData) => {
    const res = await savePortfolioToSupabase(password, nextData);
    if (res.ok) {
      setData(nextData);
      setDbSource('supabase');
    }
    return res;
  };

  const handleResetData = async (password) => {
    const res = await savePortfolioToSupabase(password, DEFAULT_PORTFOLIO_DATA);
    if (res.ok) {
      setData(DEFAULT_PORTFOLIO_DATA);
      setDbSource('supabase');
    }
    return { ...res, data: DEFAULT_PORTFOLIO_DATA };
  };

  const handleInboxSubmit = async (msg) => {
    return submitContactMessageToSupabase(msg);
  };

  const handleFetchInbox = async (password) => {
    return fetchAdminMessagesRemote(password);
  };

  const handleDeleteInboxMessage = async (password, id) => {
    return deleteAdminMessageRemote(password, id);
  };

  // Hidden #admin route — only reachable by typing #admin in the URL
  if (route === 'admin') {
    return (
      <AdminPanel
        data={data}
        dbSource={dbSource}
        onSave={handleSaveData}
        onReset={handleResetData}
        onFetchMessages={handleFetchInbox}
        onDeleteMessage={handleDeleteInboxMessage}
        onExitToSite={() => navigate('home')}
      />
    );
  }

  const footerEmail = data.footer?.email || data.contact?.email || '';
  const addressLines = (data.footer?.addressLines || data.contact?.location || '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  return (
    <>
      {/* Subtle 3D Matrix Wave Background strictly in #1C1D20 / #F2F4F1 / #FFC928 */}
      <MatrixBackground3D activePage={route} />

      <div className="app-frame">
        {/* Top Navigation Bar — Avatar image on left, borderless underline menus, NO Admin link */}
        <header className="site-header">
          <div className="container header-inner">
            <button type="button" className="brand-btn" onClick={() => navigate('home')}>
              <span className="header-avatar-ring">
                <img
                  src="/assets/my-3d-avatar.jpg"
                  alt={data.brand.name || 'Avatar'}
                  className="header-avatar-img"
                />
              </span>
              {data.brand.name && <span>{data.brand.name}</span>}
            </button>

            <nav className="nav-bar" aria-label="Main navigation">
              {NAV_PAGES.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className={`nav-pill ${route === p.id ? 'active' : ''}`}
                  onClick={() => navigate(p.id)}
                >
                  <span className="idx">{p.idx}</span>
                  <span>{p.label}</span>
                </button>
              ))}
            </nav>

            <div className="header-right">
              <button
                type="button"
                className="mobile-toggle"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                aria-label="Toggle menu"
              >
                {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
              </button>
            </div>
          </div>
        </header>

        {/* Mobile Drawer Navigation */}
        {mobileMenuOpen && (
          <div className="mobile-nav-drawer" role="menu">
            {NAV_PAGES.map((p) => (
              <button
                key={p.id}
                type="button"
                className={`nav-pill ${route === p.id ? 'active' : ''}`}
                style={{ width: '100%', justifyContent: 'flex-start' }}
                onClick={() => navigate(p.id)}
              >
                <span className="idx">{p.idx}</span>
                <span>{p.label}</span>
              </button>
            ))}
          </div>
        )}

        {/* Main Split Page Shell: Dedicated Page (Left) + Full-Body Standing 3D Avatar (Right) */}
        <main className={`page-shell ${route === 'home' ? 'page-shell-home' : ''}`}>
          <div className="container">
            <div className={`split-grid ${route === 'home' ? 'split-grid-home' : ''}`}>
              <section key={route} className="page-main-column">
                {route === 'home' && (
                  <HomePage
                    data={data}
                    onOpenResume={() => setShowResumeModal(true)}
                    onOpenServices={() => setShowServiceModal(true)}
                  />
                )}
                {route === 'about' && <AboutPage data={data} />}
                {route === 'projects' && (
                  <ProjectsPage data={data} onSelectProject={setActiveProject} />
                )}
                {route === 'experience' && <ExperiencePage data={data} />}
                {route === 'skills' && (
                  <SkillsPage data={data} onViewCertificate={setActiveCertificate} />
                )}
                {route === 'contact' && (
                  <ContactPage data={data} onSubmitMessage={handleInboxSubmit} />
                )}
              </section>

              {/* Pure Frameless 3D Animated Avatar on RIGHT Side of EVERY Page */}
              <RightPortrait3D brand={data.brand} />
            </div>
          </div>
        </main>

        {/* Reference-Based 4-Column Editorial Footer on EVERY Page */}
        <footer className="editorial-footer">
          <div className="container">
            <div className="footer-grid">
              {/* Column 1: Keep in touch + email + copyright */}
              <div className="footer-col-lead">
                <div>
                  <h2 className="footer-lead-heading">
                    {data.footer?.heading || 'Keep in touch'}
                  </h2>
                  {footerEmail && (
                    <a href={`mailto:${footerEmail}`} className="footer-lead-email">
                      {footerEmail}
                    </a>
                  )}
                </div>
                <p className="footer-copyright">
                  {CURRENT_YEAR} {data.footer?.note || 'All Rights Reserved'}
                </p>
              </div>

              {/* Column 2: FIND US HERE */}
              <div>
                <p className="footer-col-label">{data.footer?.findLabel || 'FIND US HERE'}</p>
                <div className="footer-address">
                  {addressLines.map((line, i) => (
                    <div key={i}>{line}</div>
                  ))}
                </div>
              </div>

              {/* Column 3: FOLLOW US with crisp social icons */}
              <div>
                <p className="footer-col-label">{data.footer?.followLabel || 'FOLLOW US'}</p>
                <div className="footer-col-links">
                  {(data.contact?.socials || []).map((soc) => (
                    <a
                      key={soc.id}
                      href={soc.url}
                      target={soc.url?.startsWith('http') ? '_blank' : undefined}
                      rel={soc.url?.startsWith('http') ? 'noreferrer' : undefined}
                      className="footer-col-link"
                    >
                      <SocialBrandIcon label={soc.label} url={soc.url} />
                      <span>{soc.label}</span>
                    </a>
                  ))}
                </div>
              </div>

              {/* Column 4: MENU */}
              <div>
                <p className="footer-col-label">{data.footer?.menuLabel || 'MENU'}</p>
                <div className="footer-col-links">
                  {NAV_PAGES.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      className="footer-col-link"
                      onClick={() => navigate(p.id)}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </footer>
      </div>

      {/* Image-Only Resume Modal */}
      {showResumeModal && (
        <ResumeModal data={data} onClose={() => setShowResumeModal(false)} />
      )}

      {/* Certificate Image Modal */}
      {activeCertificate && (
        <CertificateModal
          certificate={activeCertificate}
          onClose={() => setActiveCertificate(null)}
        />
      )}

      {/* Service Modal */}
      {showServiceModal && (
        <ServiceModal
          services={data.services}
          onClose={() => setShowServiceModal(false)}
          onBook={() => navigate('contact')}
        />
      )}

      {/* Project Case Study Modal */}
      {activeProject && (
        <CaseStudyModal project={activeProject} onClose={() => setActiveProject(null)} />
      )}
    </>
  );
}
