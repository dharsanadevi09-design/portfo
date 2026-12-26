import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Database,
  Download,
  Lock,
  LogOut,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  ADMIN_PASS_SESSION_KEY,
  changeAdminPasswordRemote,
  makeId,
  readImageFileAsDataUrl,
  verifyAdminLoginRemote,
} from '../utils/portfolioStore';

const ADMIN_TABS = [
  { id: 'brand', label: 'Brand & Photo' },
  { id: 'home', label: 'Home & Stats' },
  { id: 'resume', label: 'Resume Image' },
  { id: 'services', label: 'Services Modal' },
  { id: 'about', label: 'About Page' },
  { id: 'projects', label: 'Projects' },
  { id: 'experience', label: 'Experience' },
  { id: 'education', label: 'Education' },
  { id: 'skills', label: 'Skills' },
  { id: 'certificates', label: 'Certificates' },
  { id: 'contact', label: 'Contact & Socials' },
  { id: 'footer', label: 'Footer' },
  { id: 'inbox', label: 'Inbox Messages' },
  { id: 'security', label: 'Password & DB' },
];

const splitComma = (val) =>
  val
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

export default function AdminPanel({
  data,
  dbSource,
  onSave,
  onReset,
  onFetchMessages,
  onDeleteMessage,
  onExitToSite,
}) {
  const [sessionPass, setSessionPass] = useState(() => {
    try {
      return sessionStorage.getItem(ADMIN_PASS_SESSION_KEY) || '';
    } catch {
      return '';
    }
  });
  const [unlocked, setUnlocked] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [saving, setSaving] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [activeTab, setActiveTab] = useState('brand');
  const [draft, setDraft] = useState(() => structuredClone(data));
  const [inbox, setInbox] = useState([]);
  const [loadingInbox, setLoadingInbox] = useState(false);
  const [toast, setToast] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const importRef = useRef(null);

  const showToast = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2800);
  }, []);

  const refreshInbox = useCallback(
    async (pass) => {
      if (!pass) return;
      setLoadingInbox(true);
      const res = await onFetchMessages(pass);
      setLoadingInbox(false);
      if (res.ok) {
        setInbox(res.data || []);
      }
    },
    [onFetchMessages]
  );

  // Restore session seamlessly by re-verifying against Supabase bcrypt hash
  useEffect(() => {
    if (!sessionPass || unlocked) return undefined;
    let active = true;
    verifyAdminLoginRemote(sessionPass).then((res) => {
      if (!active) return;
      if (res.ok) {
        setUnlocked(true);
        setDraft(structuredClone(data));
        refreshInbox(sessionPass);
      } else {
        setSessionPass('');
        try {
          sessionStorage.removeItem(ADMIN_PASS_SESSION_KEY);
        } catch {
          // ignore
        }
      }
    });
    return () => {
      active = false;
    };
  }, [sessionPass, unlocked, data, refreshInbox]);

  const handleUnlock = async (e) => {
    e.preventDefault();
    const cleaned = passwordInput.trim();
    if (!cleaned) return;
    setVerifying(true);
    setAuthError('');
    const res = await verifyAdminLoginRemote(cleaned);
    setVerifying(false);

    if (res.ok) {
      setSessionPass(cleaned);
      setUnlocked(true);
      setDraft(structuredClone(data));
      try {
        sessionStorage.setItem(ADMIN_PASS_SESSION_KEY, cleaned);
      } catch {
        // ignore
      }
      refreshInbox(cleaned);
    } else {
      setAuthError(res.error || 'Incorrect password (case-sensitive). Access denied.');
    }
  };

  const handleLock = () => {
    setUnlocked(false);
    setSessionPass('');
    setPasswordInput('');
    setInbox([]);
    try {
      sessionStorage.removeItem(ADMIN_PASS_SESSION_KEY);
    } catch {
      // ignore
    }
  };

  const handleSaveAll = async () => {
    setSaving(true);
    const res = await onSave(sessionPass, draft);
    setSaving(false);
    if (res?.ok) {
      showToast('Saved to Supabase database!');
    } else {
      showToast(res?.error || 'Could not save to database.');
    }
  };

  const handleResetAll = async () => {
    if (!window.confirm('Reset the entire Supabase database back to default content?')) return;
    setSaving(true);
    const res = await onReset(sessionPass);
    setSaving(false);
    if (res?.ok) {
      setDraft(structuredClone(res.data));
      showToast('Database reset to defaults.');
    } else {
      showToast(res?.error || 'Failed to reset database.');
    }
  };

  const handleDeleteMsg = async (id) => {
    const res = await onDeleteMessage(sessionPass, id);
    if (res.ok) {
      setInbox((prev) => prev.filter((m) => m.id !== id));
      showToast('Message deleted from database.');
    } else {
      showToast(res.error || 'Failed to delete message.');
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (newPassword.length < 4) {
      showToast('Password must be at least 4 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      showToast('Passwords do not match.');
      return;
    }
    const res = await changeAdminPasswordRemote(sessionPass, newPassword);
    if (res.ok) {
      setSessionPass(newPassword);
      try {
        sessionStorage.setItem(ADMIN_PASS_SESSION_KEY, newPassword);
      } catch {
        // ignore
      }
      setNewPassword('');
      setConfirmPassword('');
      showToast('Admin password updated in Supabase!');
    } else {
      showToast(res.error || 'Failed to update password.');
    }
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(draft, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'portfolio-backup.json';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Backup JSON exported.');
  };

  const handleImportJson = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        setDraft(parsed);
        setSaving(true);
        const res = await onSave(sessionPass, parsed);
        setSaving(false);
        showToast(res?.ok ? 'Backup imported to Supabase!' : res?.error || 'Import error.');
      } catch {
        showToast('Invalid JSON backup file.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handlePhotoUpload = async (file, onDone, maxWidth = 1280) => {
    try {
      const dataUrl = await readImageFileAsDataUrl(file, maxWidth);
      onDone(dataUrl);
      showToast('Image ready — click Save Changes.');
    } catch (err) {
      showToast(err.message);
    }
  };

  const setSectionField = (section, field, value) => {
    setDraft((prev) => ({
      ...prev,
      [section]: { ...prev[section], [field]: value },
    }));
  };

  const updateArrayItem = (path, idx, patch) => {
    setDraft((prev) => {
      const next = structuredClone(prev);
      const arr = path.reduce((obj, k) => obj[k], next);
      arr[idx] = { ...arr[idx], ...patch };
      return next;
    });
  };

  const addArrayItem = (path, item) => {
    setDraft((prev) => {
      const next = structuredClone(prev);
      const arr = path.reduce((obj, k) => obj[k], next);
      arr.push(item);
      return next;
    });
  };

  const removeArrayItem = (path, idx) => {
    setDraft((prev) => {
      const next = structuredClone(prev);
      const arr = path.reduce((obj, k) => obj[k], next);
      arr.splice(idx, 1);
      return next;
    });
  };

  if (!unlocked) {
    return (
      <div className="admin-lock-screen">
        <div className="admin-lock-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
            <span className="brand-badge">
              <Lock size={17} />
            </span>
            <div>
              <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.35rem', fontWeight: 700 }}>
                Admin Access
              </h1>
              <p className="mono" style={{ fontSize: '0.68rem', color: 'var(--accent)' }}>
                SUPABASE AUTH // #admin
              </p>
            </div>
          </div>

          <p style={{ fontSize: '0.88rem', color: 'var(--light-muted)', marginBottom: 20, lineHeight: 1.55 }}>
            Enter your admin password to manage all database content live on Supabase.
          </p>

          <form onSubmit={handleUnlock}>
            <div className="field">
              <label htmlFor="admin-pass">Password</label>
              <input
                id="admin-pass"
                type="password"
                autoFocus
                placeholder="Enter admin password"
                value={passwordInput}
                onChange={(e) => {
                  setPasswordInput(e.target.value);
                  if (authError) setAuthError('');
                }}
              />
            </div>
            {authError && (
              <p className="mono" style={{ fontSize: '0.72rem', color: 'var(--accent)', marginBottom: 14 }}>
                {authError}
              </p>
            )}
            <button type="submit" className="btn btn-accent" style={{ width: '100%', marginBottom: 10 }} disabled={verifying}>
              {verifying ? 'Verifying...' : 'Unlock Admin Panel'}
            </button>
          </form>

          <button type="button" className="btn btn-outline btn-sm" style={{ width: '100%' }} onClick={onExitToSite}>
            <ArrowLeft size={14} />
            Return to Portfolio
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-shell">
      <header className="admin-topbar">
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span className="brand-badge">DB</span>
            <div>
              <strong style={{ fontFamily: 'var(--font-display)', fontSize: '1.05rem' }}>
                Portfolio Admin Control
              </strong>
              <div className="mono" style={{ fontSize: '0.66rem', color: 'var(--accent)', display: 'flex', alignItems: 'center', gap: 6 }}>
                <Database size={11} />
                {dbSource === 'supabase' ? 'CONNECTED TO SUPABASE POSTGRES' : 'SYNC READY'}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-accent btn-sm" onClick={handleSaveAll} disabled={saving}>
              <Save size={14} />
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
            <button type="button" className="btn btn-outline btn-sm" onClick={handleExportJson}>
              <Download size={14} />
              Export JSON
            </button>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => importRef.current?.click()}>
              <Upload size={14} />
              Import JSON
            </button>
            <input ref={importRef} type="file" accept="application/json" hidden onChange={handleImportJson} />
            <button type="button" className="btn btn-outline btn-sm" onClick={handleResetAll} disabled={saving}>
              <RotateCcw size={14} />
              Reset
            </button>
            <button type="button" className="btn btn-outline btn-sm" onClick={onExitToSite}>
              <ArrowLeft size={14} />
              View Site
            </button>
            <button type="button" className="btn btn-danger btn-sm" onClick={handleLock}>
              <LogOut size={14} />
              Lock
            </button>
          </div>
        </div>
      </header>

      <div className="container" style={{ flex: 1 }}>
        <div className="admin-layout">
          <aside className="admin-sidebar">
            {ADMIN_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={`admin-tab ${activeTab === tab.id ? 'active' : ''}`}
                onClick={() => {
                  setActiveTab(tab.id);
                  if (tab.id === 'inbox') refreshInbox(sessionPass);
                }}
              >
                <span>{tab.label}</span>
                {tab.id === 'inbox' && inbox.length > 0 && (
                  <span className="mono" style={{ fontSize: '0.68rem' }}>
                    {inbox.length}
                  </span>
                )}
              </button>
            ))}
          </aside>

          <div className="surface-card" style={{ padding: 26 }}>
            {/* 1. BRAND & PHOTO */}
            {activeTab === 'brand' && (
              <div>
                <h2 className="section-subhead" style={{ marginTop: 0 }}>
                  <span className="dot" /> Brand &amp; 3D Right-Side Avatar
                </h2>

                <div className="admin-item-card" style={{ display: 'flex', gap: 20, flexWrap: 'wrap', alignItems: 'center' }}>
                  <img
                    src={draft.brand.heroPhoto}
                    alt="Current avatar"
                    style={{ width: 96, height: 120, objectFit: 'cover', objectPosition: 'center top', borderRadius: 10, border: '1px solid var(--accent-border)' }}
                  />
                  <div style={{ flex: 1, minWidth: 220 }}>
                    <div className="field" style={{ marginBottom: 10 }}>
                      <label>Avatar / Photo Path or URL (shown in header &amp; RIGHT side of ALL pages)</label>
                      <input
                        value={draft.brand.heroPhoto}
                        onChange={(e) => setSectionField('brand', 'heroPhoto', e.target.value)}
                      />
                    </div>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      <label className="btn btn-accent btn-sm" style={{ cursor: 'pointer' }}>
                        <Upload size={14} />
                        Upload New Photo
                        <input
                          type="file"
                          accept="image/*"
                          hidden
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) handlePhotoUpload(f, (url) => setSectionField('brand', 'heroPhoto', url), 1000);
                          }}
                        />
                      </label>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => setSectionField('brand', 'heroPhoto', '/assets/my-3d-avatar-full.png')}
                      >
                        Full-Body 3D Avatar
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => setSectionField('brand', 'heroPhoto', '/assets/my-3d-avatar.jpg')}
                      >
                        Portrait 3D Avatar
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => setSectionField('brand', 'heroPhoto', '/assets/my-photo.jpg')}
                      >
                        My Original Photo
                      </button>
                    </div>
                  </div>
                </div>

                <div className="form-row-2">
                  <div className="field">
                    <label>Header Display Name</label>
                    <input value={draft.brand.name} onChange={(e) => setSectionField('brand', 'name', e.target.value)} />
                  </div>
                  <div className="field">
                    <label>Availability Pill</label>
                    <input value={draft.brand.availability} onChange={(e) => setSectionField('brand', 'availability', e.target.value)} />
                  </div>
                  <div className="field">
                    <label>Location</label>
                    <input value={draft.brand.location} onChange={(e) => setSectionField('brand', 'location', e.target.value)} />
                  </div>
                  <div className="field">
                    <label>Coordinates</label>
                    <input value={draft.brand.coordinates} onChange={(e) => setSectionField('brand', 'coordinates', e.target.value)} />
                  </div>
                </div>
              </div>
            )}

            {/* 2. HOME & STATS */}
            {activeTab === 'home' && (
              <div>
                <h2 className="section-subhead" style={{ marginTop: 0 }}>
                  <span className="dot" /> Home Page &amp; Stats
                </h2>
                <div className="field">
                  <label>Role / Greeting Eyebrow</label>
                  <input value={draft.home.role} onChange={(e) => setSectionField('home', 'role', e.target.value)} />
                </div>
                <div className="form-row-2">
                  <div className="field">
                    <label>Headline Line 1</label>
                    <input value={draft.home.headlineLine1} onChange={(e) => setSectionField('home', 'headlineLine1', e.target.value)} />
                  </div>
                  <div className="field">
                    <label>Headline Gold Accent</label>
                    <input value={draft.home.headlineAccent} onChange={(e) => setSectionField('home', 'headlineAccent', e.target.value)} />
                  </div>
                </div>
                <div className="field">
                  <label>Tagline / Intro</label>
                  <textarea value={draft.home.tagline} onChange={(e) => setSectionField('home', 'tagline', e.target.value)} />
                </div>
                <div className="form-row-2">
                  <div className="field">
                    <label>Button 1 Label (Resume Image Modal)</label>
                    <input value={draft.home.resumeButtonLabel} onChange={(e) => setSectionField('home', 'resumeButtonLabel', e.target.value)} />
                  </div>
                  <div className="field">
                    <label>Button 2 Label (Service Modal)</label>
                    <input value={draft.home.serviceButtonLabel} onChange={(e) => setSectionField('home', 'serviceButtonLabel', e.target.value)} />
                  </div>
                </div>

                <div className="admin-item-head" style={{ marginTop: 20 }}>
                  <strong className="mono" style={{ color: 'var(--accent)', fontSize: '0.78rem' }}>HOME STATS</strong>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => addArrayItem(['home', 'stats'], { id: makeId('st'), value: '10+', label: 'New Metric' })}
                  >
                    <Plus size={14} /> Add Stat
                  </button>
                </div>
                {draft.home.stats.map((st, i) => (
                  <div key={st.id || i} className="admin-item-card">
                    <div className="admin-item-head">
                      <span className="mono" style={{ fontSize: '0.74rem' }}>Stat #{i + 1}</span>
                      <button type="button" className="btn btn-danger btn-sm" onClick={() => removeArrayItem(['home', 'stats'], i)}>
                        <Trash2 size={13} /> Delete
                      </button>
                    </div>
                    <div className="form-row-2">
                      <div className="field" style={{ marginBottom: 0 }}>
                        <label>Value</label>
                        <input value={st.value} onChange={(e) => updateArrayItem(['home', 'stats'], i, { value: e.target.value })} />
                      </div>
                      <div className="field" style={{ marginBottom: 0 }}>
                        <label>Label</label>
                        <input value={st.label} onChange={(e) => updateArrayItem(['home', 'stats'], i, { label: e.target.value })} />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* 3. RESUME IMAGE ONLY */}
            {activeTab === 'resume' && (
              <div>
                <h2 className="section-subhead" style={{ marginTop: 0 }}>
                  <span className="dot" /> Resume Image (Image-Only Modal)
                </h2>
                <div className="admin-item-card" style={{ display: 'flex', gap: 20, flexWrap: 'wrap', alignItems: 'flex-start' }}>
                  <img
                    src={draft.resume.resumeImage || '/assets/resume-preview.svg'}
                    alt="Resume preview"
                    style={{ width: 150, aspectRatio: '3 / 4', objectFit: 'cover', borderRadius: 10, border: '1px solid var(--accent-border)', background: '#1C1D20' }}
                  />
                  <div style={{ flex: 1, minWidth: 240 }}>
                    <div className="field">
                      <label>Resume Image Path / URL</label>
                      <input
                        value={draft.resume.resumeImage || ''}
                        onChange={(e) => setSectionField('resume', 'resumeImage', e.target.value)}
                      />
                    </div>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>
                      <label className="btn btn-accent btn-sm" style={{ cursor: 'pointer' }}>
                        <Upload size={14} />
                        Upload Resume Image
                        <input
                          type="file"
                          accept="image/*"
                          hidden
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) handlePhotoUpload(f, (url) => setSectionField('resume', 'resumeImage', url), 1400);
                          }}
                        />
                      </label>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => setSectionField('resume', 'resumeImage', '/assets/resume-preview.svg')}
                      >
                        Reset Sample
                      </button>
                    </div>
                    <div className="form-row-2">
                      <div className="field" style={{ marginBottom: 0 }}>
                        <label>Download Button Label</label>
                        <input value={draft.resume.downloadLabel || ''} onChange={(e) => setSectionField('resume', 'downloadLabel', e.target.value)} />
                      </div>
                      <div className="field" style={{ marginBottom: 0 }}>
                        <label>Optional External File URL</label>
                        <input value={draft.resume.downloadUrl || ''} onChange={(e) => setSectionField('resume', 'downloadUrl', e.target.value)} placeholder="https://..." />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 4. SERVICES */}
            {activeTab === 'services' && (
              <div>
                <div className="admin-item-head">
                  <h2 className="section-subhead" style={{ margin: 0 }}>
                    <span className="dot" /> Services (Inside Home Button)
                  </h2>
                  <button
                    type="button"
                    className="btn btn-accent btn-sm"
                    onClick={() =>
                      addArrayItem(['services'], {
                        id: makeId('srv'),
                        code: `S-0${draft.services.length + 1}`,
                        title: 'New Service',
                        price: 'Custom Quote',
                        delivery: '2 Weeks',
                        description: 'Describe this service offering.',
                        deliverables: ['Design', 'Development'],
                      })
                    }
                  >
                    <Plus size={14} /> Add Service
                  </button>
                </div>

                {draft.services.map((srv, i) => (
                  <div key={srv.id} className="admin-item-card">
                    <div className="admin-item-head">
                      <strong>{srv.title || `Service #${i + 1}`}</strong>
                      <button type="button" className="btn btn-danger btn-sm" onClick={() => removeArrayItem(['services'], i)}>
                        <Trash2 size={13} /> Delete
                      </button>
                    </div>
                    <div className="form-row-2">
                      <div className="field">
                        <label>Code</label>
                        <input value={srv.code} onChange={(e) => updateArrayItem(['services'], i, { code: e.target.value })} />
                      </div>
                      <div className="field">
                        <label>Title</label>
                        <input value={srv.title} onChange={(e) => updateArrayItem(['services'], i, { title: e.target.value })} />
                      </div>
                      <div className="field">
                        <label>Price Label</label>
                        <input value={srv.price} onChange={(e) => updateArrayItem(['services'], i, { price: e.target.value })} />
                      </div>
                      <div className="field">
                        <label>Delivery Timeline</label>
                        <input value={srv.delivery} onChange={(e) => updateArrayItem(['services'], i, { delivery: e.target.value })} />
                      </div>
                    </div>
                    <div className="field">
                      <label>Description</label>
                      <textarea value={srv.description} onChange={(e) => updateArrayItem(['services'], i, { description: e.target.value })} />
                    </div>
                    <div className="field" style={{ marginBottom: 0 }}>
                      <label>Deliverables (comma separated)</label>
                      <input
                        value={(srv.deliverables || []).join(', ')}
                        onChange={(e) => updateArrayItem(['services'], i, { deliverables: splitComma(e.target.value) })}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* 5. ABOUT */}
            {activeTab === 'about' && (
              <div>
                <h2 className="section-subhead" style={{ marginTop: 0 }}>
                  <span className="dot" /> About Page
                </h2>
                <div className="form-row-2">
                  <div className="field">
                    <label>Eyebrow</label>
                    <input value={draft.about.eyebrow} onChange={(e) => setSectionField('about', 'eyebrow', e.target.value)} />
                  </div>
                  <div className="field">
                    <label>Page Title</label>
                    <input value={draft.about.title} onChange={(e) => setSectionField('about', 'title', e.target.value)} />
                  </div>
                </div>
                <div className="field">
                  <label>Lead Intro</label>
                  <textarea value={draft.about.lead} onChange={(e) => setSectionField('about', 'lead', e.target.value)} />
                </div>

                <div className="admin-item-head" style={{ marginTop: 18 }}>
                  <strong className="mono" style={{ color: 'var(--accent)', fontSize: '0.78rem' }}>PARAGRAPHS</strong>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => setSectionField('about', 'paragraphs', [...draft.about.paragraphs, 'New bio paragraph...'])}
                  >
                    <Plus size={14} /> Add Paragraph
                  </button>
                </div>
                {draft.about.paragraphs.map((p, i) => (
                  <div key={i} className="admin-item-card">
                    <div className="admin-item-head">
                      <span className="mono" style={{ fontSize: '0.72rem' }}>Paragraph #{i + 1}</span>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => setSectionField('about', 'paragraphs', draft.about.paragraphs.filter((_, idx) => idx !== i))}
                      >
                        <Trash2 size={13} /> Delete
                      </button>
                    </div>
                    <textarea
                      style={{ width: '100%', minHeight: 84, padding: 10, borderRadius: 9, background: '#1C1D20', border: '1px solid var(--border)' }}
                      value={p}
                      onChange={(e) => {
                        const next = [...draft.about.paragraphs];
                        next[i] = e.target.value;
                        setSectionField('about', 'paragraphs', next);
                      }}
                    />
                  </div>
                ))}

                <div className="admin-item-head" style={{ marginTop: 18 }}>
                  <strong className="mono" style={{ color: 'var(--accent)', fontSize: '0.78rem' }}>QUICK FACTS</strong>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => addArrayItem(['about', 'facts'], { id: makeId('fact'), label: 'Label', value: 'Value' })}
                  >
                    <Plus size={14} /> Add Fact
                  </button>
                </div>
                {draft.about.facts.map((fact, i) => (
                  <div key={fact.id} className="admin-item-card">
                    <div className="admin-item-head">
                      <span className="mono" style={{ fontSize: '0.72rem' }}>{fact.label}</span>
                      <button type="button" className="btn btn-danger btn-sm" onClick={() => removeArrayItem(['about', 'facts'], i)}>
                        <Trash2 size={13} /> Delete
                      </button>
                    </div>
                    <div className="form-row-2">
                      <div className="field" style={{ marginBottom: 0 }}>
                        <label>Label</label>
                        <input value={fact.label} onChange={(e) => updateArrayItem(['about', 'facts'], i, { label: e.target.value })} />
                      </div>
                      <div className="field" style={{ marginBottom: 0 }}>
                        <label>Value</label>
                        <input value={fact.value} onChange={(e) => updateArrayItem(['about', 'facts'], i, { value: e.target.value })} />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* 6. PROJECTS */}
            {activeTab === 'projects' && (
              <div>
                <div className="admin-item-card" style={{ marginBottom: 22 }}>
                  <p className="mono" style={{ fontSize: '0.72rem', color: 'var(--accent)', marginBottom: 12 }}>
                    PROJECTS PAGE HEADING &amp; SUBTITLE
                  </p>
                  <div className="form-row-2">
                    <div className="field">
                      <label>Eyebrow</label>
                      <input
                        value={draft.projectsHeader?.eyebrow || ''}
                        onChange={(e) => setSectionField('projectsHeader', 'eyebrow', e.target.value)}
                      />
                    </div>
                    <div className="field">
                      <label>Page Heading</label>
                      <input
                        value={draft.projectsHeader?.title || ''}
                        onChange={(e) => setSectionField('projectsHeader', 'title', e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="field" style={{ marginBottom: 0 }}>
                    <label>Subtitle</label>
                    <textarea
                      value={draft.projectsHeader?.subtitle || ''}
                      onChange={(e) => setSectionField('projectsHeader', 'subtitle', e.target.value)}
                    />
                  </div>
                </div>

                <div className="admin-item-head">
                  <h2 className="section-subhead" style={{ margin: 0 }}>
                    <span className="dot" /> Projects ({draft.projects.length})
                  </h2>
                  <button
                    type="button"
                    className="btn btn-accent btn-sm"
                    onClick={() =>
                      addArrayItem(['projects'], {
                        id: makeId('proj'),
                        code: `NODE-0${draft.projects.length + 1}`,
                        title: 'New Project',
                        subtitle: 'Project Subtitle',
                        category: '3D Web',
                        year: '2026',
                        role: 'Developer',
                        image: '/assets/project-terrain.jpg',
                        summary: 'Short project summary.',
                        challenge: 'Problem solved.',
                        solution: 'How it was built.',
                        stack: ['Three.js', 'React'],
                        metrics: [{ label: 'FPS', value: '60' }],
                        liveUrl: '#',
                        repoUrl: '#',
                      })
                    }
                  >
                    <Plus size={14} /> Add Project
                  </button>
                </div>

                {draft.projects.map((proj, i) => (
                  <div key={proj.id} className="admin-item-card">
                    <div className="admin-item-head">
                      <strong>{proj.title || `Project #${i + 1}`}</strong>
                      <button type="button" className="btn btn-danger btn-sm" onClick={() => removeArrayItem(['projects'], i)}>
                        <Trash2 size={13} /> Delete
                      </button>
                    </div>
                    <div className="form-row-2">
                      <div className="field">
                        <label>Title</label>
                        <input value={proj.title} onChange={(e) => updateArrayItem(['projects'], i, { title: e.target.value })} />
                      </div>
                      <div className="field">
                        <label>Category</label>
                        <input value={proj.category} onChange={(e) => updateArrayItem(['projects'], i, { category: e.target.value })} />
                      </div>
                      <div className="field">
                        <label>Code</label>
                        <input value={proj.code} onChange={(e) => updateArrayItem(['projects'], i, { code: e.target.value })} />
                      </div>
                      <div className="field">
                        <label>Year</label>
                        <input value={proj.year} onChange={(e) => updateArrayItem(['projects'], i, { year: e.target.value })} />
                      </div>
                      <div className="field">
                        <label>Role</label>
                        <input value={proj.role} onChange={(e) => updateArrayItem(['projects'], i, { role: e.target.value })} />
                      </div>
                      <div className="field">
                        <label>Subtitle</label>
                        <input value={proj.subtitle} onChange={(e) => updateArrayItem(['projects'], i, { subtitle: e.target.value })} />
                      </div>
                    </div>
                    <div className="field">
                      <label>Image Path / URL (or upload)</label>
                      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                        <input style={{ flex: 1, minWidth: 200 }} value={proj.image} onChange={(e) => updateArrayItem(['projects'], i, { image: e.target.value })} />
                        <label className="btn btn-outline btn-sm" style={{ cursor: 'pointer' }}>
                          <Upload size={13} /> Upload
                          <input
                            type="file"
                            accept="image/*"
                            hidden
                            onChange={(e) => {
                              const f = e.target.files?.[0];
                              if (f) handlePhotoUpload(f, (url) => updateArrayItem(['projects'], i, { image: url }));
                            }}
                          />
                        </label>
                      </div>
                    </div>
                    <div className="field">
                      <label>Summary</label>
                      <textarea value={proj.summary} onChange={(e) => updateArrayItem(['projects'], i, { summary: e.target.value })} />
                    </div>
                    <div className="form-row-2">
                      <div className="field">
                        <label>Challenge</label>
                        <textarea value={proj.challenge} onChange={(e) => updateArrayItem(['projects'], i, { challenge: e.target.value })} />
                      </div>
                      <div className="field">
                        <label>Solution</label>
                        <textarea value={proj.solution} onChange={(e) => updateArrayItem(['projects'], i, { solution: e.target.value })} />
                      </div>
                    </div>
                    <div className="form-row-2">
                      <div className="field" style={{ marginBottom: 0 }}>
                        <label>Tech Stack (comma separated)</label>
                        <input value={(proj.stack || []).join(', ')} onChange={(e) => updateArrayItem(['projects'], i, { stack: splitComma(e.target.value) })} />
                      </div>
                      <div className="field" style={{ marginBottom: 0 }}>
                        <label>Live URL</label>
                        <input value={proj.liveUrl || ''} onChange={(e) => updateArrayItem(['projects'], i, { liveUrl: e.target.value })} />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* 7. EXPERIENCE */}
            {activeTab === 'experience' && (
              <div>
                <div className="admin-item-card" style={{ marginBottom: 22 }}>
                  <p className="mono" style={{ fontSize: '0.72rem', color: 'var(--accent)', marginBottom: 12 }}>
                    EXPERIENCE &amp; EDUCATION PAGE HEADING &amp; SUBTITLE
                  </p>
                  <div className="form-row-2">
                    <div className="field">
                      <label>Eyebrow</label>
                      <input
                        value={draft.experienceHeader?.eyebrow || ''}
                        onChange={(e) => setSectionField('experienceHeader', 'eyebrow', e.target.value)}
                      />
                    </div>
                    <div className="field">
                      <label>Page Heading</label>
                      <input
                        value={draft.experienceHeader?.title || ''}
                        onChange={(e) => setSectionField('experienceHeader', 'title', e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="field" style={{ marginBottom: 0 }}>
                    <label>Subtitle</label>
                    <textarea
                      value={draft.experienceHeader?.subtitle || ''}
                      onChange={(e) => setSectionField('experienceHeader', 'subtitle', e.target.value)}
                    />
                  </div>
                </div>

                <div className="admin-item-head">
                  <h2 className="section-subhead" style={{ margin: 0 }}>
                    <span className="dot" /> Work Experience ({draft.experience.length})
                  </h2>
                  <button
                    type="button"
                    className="btn btn-accent btn-sm"
                    onClick={() =>
                      addArrayItem(['experience'], {
                        id: makeId('exp'),
                        period: '2026 — PRESENT',
                        role: 'New Role',
                        company: 'Company Name',
                        location: 'City',
                        summary: 'Describe your role and impact.',
                        highlights: ['Achievement 1'],
                      })
                    }
                  >
                    <Plus size={14} /> Add Experience
                  </button>
                </div>

                {draft.experience.map((exp, i) => (
                  <div key={exp.id} className="admin-item-card">
                    <div className="admin-item-head">
                      <strong>{exp.role} — {exp.company}</strong>
                      <button type="button" className="btn btn-danger btn-sm" onClick={() => removeArrayItem(['experience'], i)}>
                        <Trash2 size={13} /> Delete
                      </button>
                    </div>
                    <div className="form-row-2">
                      <div className="field">
                        <label>Period</label>
                        <input value={exp.period} onChange={(e) => updateArrayItem(['experience'], i, { period: e.target.value })} />
                      </div>
                      <div className="field">
                        <label>Role</label>
                        <input value={exp.role} onChange={(e) => updateArrayItem(['experience'], i, { role: e.target.value })} />
                      </div>
                      <div className="field">
                        <label>Company</label>
                        <input value={exp.company} onChange={(e) => updateArrayItem(['experience'], i, { company: e.target.value })} />
                      </div>
                      <div className="field">
                        <label>Location</label>
                        <input value={exp.location} onChange={(e) => updateArrayItem(['experience'], i, { location: e.target.value })} />
                      </div>
                    </div>
                    <div className="field">
                      <label>Summary</label>
                      <textarea value={exp.summary} onChange={(e) => updateArrayItem(['experience'], i, { summary: e.target.value })} />
                    </div>
                    <div className="field" style={{ marginBottom: 0 }}>
                      <label>Highlights (comma separated)</label>
                      <input value={(exp.highlights || []).join(', ')} onChange={(e) => updateArrayItem(['experience'], i, { highlights: splitComma(e.target.value) })} />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* 8. EDUCATION */}
            {activeTab === 'education' && (
              <div>
                <div className="admin-item-head">
                  <h2 className="section-subhead" style={{ margin: 0 }}>
                    <span className="dot" /> Education (Inside Experience Page)
                  </h2>
                  <button
                    type="button"
                    className="btn btn-accent btn-sm"
                    onClick={() =>
                      addArrayItem(['education'], {
                        id: makeId('edu'),
                        period: '2020 — 2024',
                        degree: 'Degree Name',
                        institution: 'University / School',
                        location: 'City',
                        score: 'CGPA / %',
                        summary: 'Key coursework and focus areas.',
                      })
                    }
                  >
                    <Plus size={14} /> Add Education
                  </button>
                </div>

                {draft.education.map((edu, i) => (
                  <div key={edu.id} className="admin-item-card">
                    <div className="admin-item-head">
                      <strong>{edu.degree}</strong>
                      <button type="button" className="btn btn-danger btn-sm" onClick={() => removeArrayItem(['education'], i)}>
                        <Trash2 size={13} /> Delete
                      </button>
                    </div>
                    <div className="form-row-2">
                      <div className="field">
                        <label>Period</label>
                        <input value={edu.period} onChange={(e) => updateArrayItem(['education'], i, { period: e.target.value })} />
                      </div>
                      <div className="field">
                        <label>Score / CGPA</label>
                        <input value={edu.score || ''} onChange={(e) => updateArrayItem(['education'], i, { score: e.target.value })} />
                      </div>
                      <div className="field">
                        <label>Degree</label>
                        <input value={edu.degree} onChange={(e) => updateArrayItem(['education'], i, { degree: e.target.value })} />
                      </div>
                      <div className="field">
                        <label>Institution</label>
                        <input value={edu.institution} onChange={(e) => updateArrayItem(['education'], i, { institution: e.target.value })} />
                      </div>
                    </div>
                    <div className="field">
                      <label>Location</label>
                      <input value={edu.location} onChange={(e) => updateArrayItem(['education'], i, { location: e.target.value })} />
                    </div>
                    <div className="field" style={{ marginBottom: 0 }}>
                      <label>Summary</label>
                      <textarea value={edu.summary} onChange={(e) => updateArrayItem(['education'], i, { summary: e.target.value })} />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* 9. SKILLS */}
            {activeTab === 'skills' && (
              <div>
                <div className="admin-item-card" style={{ marginBottom: 22 }}>
                  <p className="mono" style={{ fontSize: '0.72rem', color: 'var(--accent)', marginBottom: 12 }}>
                    SKILLS &amp; CERTIFICATES PAGE HEADING &amp; SUBTITLE
                  </p>
                  <div className="form-row-2">
                    <div className="field">
                      <label>Eyebrow</label>
                      <input
                        value={draft.skillsHeader?.eyebrow || ''}
                        onChange={(e) => setSectionField('skillsHeader', 'eyebrow', e.target.value)}
                      />
                    </div>
                    <div className="field">
                      <label>Page Heading</label>
                      <input
                        value={draft.skillsHeader?.title || ''}
                        onChange={(e) => setSectionField('skillsHeader', 'title', e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="field" style={{ marginBottom: 0 }}>
                    <label>Subtitle</label>
                    <textarea
                      value={draft.skillsHeader?.subtitle || ''}
                      onChange={(e) => setSectionField('skillsHeader', 'subtitle', e.target.value)}
                    />
                  </div>
                </div>

                <div className="admin-item-head">
                  <h2 className="section-subhead" style={{ margin: 0 }}>
                    <span className="dot" /> Skills ({draft.skills.length})
                  </h2>
                  <button
                    type="button"
                    className="btn btn-accent btn-sm"
                    onClick={() =>
                      addArrayItem(['skills'], {
                        id: makeId('sk'),
                        axis: `AXIS-${draft.skills.length + 1}`,
                        domain: 'New Skill Domain',
                        score: 85,
                        description: 'Describe your capability.',
                        tools: ['Tool 1', 'Tool 2'],
                      })
                    }
                  >
                    <Plus size={14} /> Add Skill
                  </button>
                </div>

                {draft.skills.map((sk, i) => (
                  <div key={sk.id} className="admin-item-card">
                    <div className="admin-item-head">
                      <strong>{sk.domain}</strong>
                      <button type="button" className="btn btn-danger btn-sm" onClick={() => removeArrayItem(['skills'], i)}>
                        <Trash2 size={13} /> Delete
                      </button>
                    </div>
                    <div className="form-row-2">
                      <div className="field">
                        <label>Axis Label</label>
                        <input value={sk.axis} onChange={(e) => updateArrayItem(['skills'], i, { axis: e.target.value })} />
                      </div>
                      <div className="field">
                        <label>Domain Title</label>
                        <input value={sk.domain} onChange={(e) => updateArrayItem(['skills'], i, { domain: e.target.value })} />
                      </div>
                    </div>
                    <div className="field">
                      <label>Description</label>
                      <textarea value={sk.description} onChange={(e) => updateArrayItem(['skills'], i, { description: e.target.value })} />
                    </div>
                    <div className="field" style={{ marginBottom: 0 }}>
                      <label>Tools (comma separated)</label>
                      <input value={(sk.tools || []).join(', ')} onChange={(e) => updateArrayItem(['skills'], i, { tools: splitComma(e.target.value) })} />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* 10. CERTIFICATES */}
            {activeTab === 'certificates' && (
              <div>
                <div className="admin-item-head">
                  <h2 className="section-subhead" style={{ margin: 0 }}>
                    <span className="dot" /> Certificates (Inside Skills Page)
                  </h2>
                  <button
                    type="button"
                    className="btn btn-accent btn-sm"
                    onClick={() =>
                      addArrayItem(['certificates'], {
                        id: makeId('cert'),
                        title: 'New Certificate',
                        issuer: 'Issuing Organization',
                        year: '2026',
                        credentialId: '',
                        companyIcon: '',
                        image: '/assets/certificate-preview.svg',
                      })
                    }
                  >
                    <Plus size={14} /> Add Certificate
                  </button>
                </div>

                {draft.certificates.map((cert, i) => (
                  <div key={cert.id} className="admin-item-card">
                    <div className="admin-item-head">
                      <strong>{cert.title}</strong>
                      <button type="button" className="btn btn-danger btn-sm" onClick={() => removeArrayItem(['certificates'], i)}>
                        <Trash2 size={13} /> Delete
                      </button>
                    </div>
                    <div className="form-row-2">
                      <div className="field">
                        <label>Title</label>
                        <input value={cert.title} onChange={(e) => updateArrayItem(['certificates'], i, { title: e.target.value })} />
                      </div>
                      <div className="field">
                        <label>Issuer</label>
                        <input value={cert.issuer} onChange={(e) => updateArrayItem(['certificates'], i, { issuer: e.target.value })} />
                      </div>
                      <div className="field">
                        <label>Year</label>
                        <input value={cert.year} onChange={(e) => updateArrayItem(['certificates'], i, { year: e.target.value })} />
                      </div>
                      <div className="field">
                        <label>Credential ID</label>
                        <input value={cert.credentialId || ''} onChange={(e) => updateArrayItem(['certificates'], i, { credentialId: e.target.value })} />
                      </div>
                    </div>

                    {/* Company Icon Image */}
                    <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', alignItems: 'center', marginBottom: 14 }}>
                      <div className={`cert-icon-box ${cert.companyIcon ? 'has-image' : ''}`} style={{ marginBottom: 0 }}>
                        {cert.companyIcon ? (
                          <img src={cert.companyIcon} alt="Company icon" className="cert-company-logo" />
                        ) : (
                          <span className="mono" style={{ fontSize: '0.62rem' }}>LOGO</span>
                        )}
                      </div>
                      <div className="field" style={{ flex: 1, minWidth: 200, marginBottom: 0 }}>
                        <label>Company Icon Image URL (or upload logo)</label>
                        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                          <input
                            style={{ flex: 1, minWidth: 160 }}
                            placeholder="https://... or upload PNG/SVG"
                            value={cert.companyIcon || ''}
                            onChange={(e) => updateArrayItem(['certificates'], i, { companyIcon: e.target.value })}
                          />
                          <label className="btn btn-outline btn-sm" style={{ cursor: 'pointer' }}>
                            <Upload size={13} /> Upload Icon
                            <input
                              type="file"
                              accept="image/*"
                              hidden
                              onChange={(e) => {
                                const f = e.target.files?.[0];
                                if (f) handlePhotoUpload(f, (url) => updateArrayItem(['certificates'], i, { companyIcon: url }), 256);
                              }}
                            />
                          </label>
                          {cert.companyIcon && (
                            <button
                              type="button"
                              className="btn btn-outline btn-sm"
                              onClick={() => updateArrayItem(['certificates'], i, { companyIcon: '' })}
                            >
                              Clear
                            </button>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Full Certificate Image */}
                    <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', alignItems: 'center' }}>
                      <img
                        src={cert.image || '/assets/certificate-preview.svg'}
                        alt={cert.title}
                        style={{ width: 96, aspectRatio: '10 / 7', objectFit: 'cover', borderRadius: 8, border: '1px solid var(--border)' }}
                      />
                      <div className="field" style={{ flex: 1, minWidth: 200, marginBottom: 0 }}>
                        <label>Certificate Image Path / URL (or upload)</label>
                        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                          <input
                            style={{ flex: 1, minWidth: 160 }}
                            value={cert.image || ''}
                            onChange={(e) => updateArrayItem(['certificates'], i, { image: e.target.value })}
                          />
                          <label className="btn btn-outline btn-sm" style={{ cursor: 'pointer' }}>
                            <Upload size={13} /> Upload Image
                            <input
                              type="file"
                              accept="image/*"
                              hidden
                              onChange={(e) => {
                                const f = e.target.files?.[0];
                                if (f) handlePhotoUpload(f, (url) => updateArrayItem(['certificates'], i, { image: url }));
                              }}
                            />
                          </label>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* 11. CONTACT & SOCIALS */}
            {activeTab === 'contact' && (
              <div>
                <h2 className="section-subhead" style={{ marginTop: 0 }}>
                  <span className="dot" /> Contact &amp; Social Links
                </h2>
                <div className="form-row-2">
                  <div className="field">
                    <label>Eyebrow</label>
                    <input value={draft.contact.eyebrow} onChange={(e) => setSectionField('contact', 'eyebrow', e.target.value)} />
                  </div>
                  <div className="field">
                    <label>Title</label>
                    <input value={draft.contact.title} onChange={(e) => setSectionField('contact', 'title', e.target.value)} />
                  </div>
                  <div className="field">
                    <label>Email</label>
                    <input value={draft.contact.email} onChange={(e) => setSectionField('contact', 'email', e.target.value)} />
                  </div>
                  <div className="field">
                    <label>Phone</label>
                    <input value={draft.contact.phone} onChange={(e) => setSectionField('contact', 'phone', e.target.value)} />
                  </div>
                </div>
                <div className="field">
                  <label>Location</label>
                  <input value={draft.contact.location} onChange={(e) => setSectionField('contact', 'location', e.target.value)} />
                </div>
                <div className="field">
                  <label>Subtitle</label>
                  <textarea value={draft.contact.subtitle} onChange={(e) => setSectionField('contact', 'subtitle', e.target.value)} />
                </div>

                <div className="admin-item-head" style={{ marginTop: 18 }}>
                  <strong className="mono" style={{ color: 'var(--accent)', fontSize: '0.78rem' }}>SOCIAL LINKS</strong>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => addArrayItem(['contact', 'socials'], { id: makeId('soc'), label: 'Platform', handle: '@handle', url: 'https://' })}
                  >
                    <Plus size={14} /> Add Social
                  </button>
                </div>
                {draft.contact.socials.map((soc, i) => (
                  <div key={soc.id} className="admin-item-card">
                    <div className="admin-item-head">
                      <strong>{soc.label}</strong>
                      <button type="button" className="btn btn-danger btn-sm" onClick={() => removeArrayItem(['contact', 'socials'], i)}>
                        <Trash2 size={13} /> Delete
                      </button>
                    </div>
                    <div className="form-row-2">
                      <div className="field">
                        <label>Label</label>
                        <input value={soc.label} onChange={(e) => updateArrayItem(['contact', 'socials'], i, { label: e.target.value })} />
                      </div>
                      <div className="field">
                        <label>Handle</label>
                        <input value={soc.handle} onChange={(e) => updateArrayItem(['contact', 'socials'], i, { handle: e.target.value })} />
                      </div>
                    </div>
                    <div className="field" style={{ marginBottom: 0 }}>
                      <label>URL</label>
                      <input value={soc.url} onChange={(e) => updateArrayItem(['contact', 'socials'], i, { url: e.target.value })} />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* 12. FOOTER */}
            {activeTab === 'footer' && (
              <div>
                <h2 className="section-subhead" style={{ marginTop: 0 }}>
                  <span className="dot" /> Footer Settings (4-Column Layout on ALL Pages)
                </h2>
                <div className="form-row-2">
                  <div className="field">
                    <label>Left Heading</label>
                    <input value={draft.footer.heading || ''} onChange={(e) => setSectionField('footer', 'heading', e.target.value)} />
                  </div>
                  <div className="field">
                    <label>Footer Email</label>
                    <input value={draft.footer.email || ''} onChange={(e) => setSectionField('footer', 'email', e.target.value)} />
                  </div>
                  <div className="field">
                    <label>Column 2 Label</label>
                    <input value={draft.footer.findLabel || ''} onChange={(e) => setSectionField('footer', 'findLabel', e.target.value)} />
                  </div>
                  <div className="field">
                    <label>Column 3 Label</label>
                    <input value={draft.footer.followLabel || ''} onChange={(e) => setSectionField('footer', 'followLabel', e.target.value)} />
                  </div>
                  <div className="field">
                    <label>Column 4 Label</label>
                    <input value={draft.footer.menuLabel || ''} onChange={(e) => setSectionField('footer', 'menuLabel', e.target.value)} />
                  </div>
                  <div className="field">
                    <label>Copyright Note</label>
                    <input value={draft.footer.note || ''} onChange={(e) => setSectionField('footer', 'note', e.target.value)} />
                  </div>
                </div>
                <div className="field">
                  <label>Location Address (one line per row)</label>
                  <textarea value={draft.footer.addressLines || ''} onChange={(e) => setSectionField('footer', 'addressLines', e.target.value)} />
                </div>
              </div>
            )}

            {/* 13. LIVE SUPABASE INBOX */}
            {activeTab === 'inbox' && (
              <div>
                <div className="admin-item-head">
                  <h2 className="section-subhead" style={{ margin: 0 }}>
                    <span className="dot" /> Supabase Inbox ({inbox.length})
                  </h2>
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => refreshInbox(sessionPass)} disabled={loadingInbox}>
                    <RefreshCw size={13} /> {loadingInbox ? 'Loading...' : 'Refresh'}
                  </button>
                </div>
                {inbox.length === 0 ? (
                  <p style={{ color: 'var(--light-muted)' }}>No messages in `contact_messages` yet.</p>
                ) : (
                  inbox.map((msg) => (
                    <div key={msg.id} className="admin-item-card">
                      <div className="admin-item-head">
                        <div>
                          <strong>{msg.name}</strong>{' '}
                          <span className="mono" style={{ fontSize: '0.72rem', color: 'var(--accent)' }}>
                            ({msg.email})
                          </span>
                        </div>
                        <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDeleteMsg(msg.id)}>
                          <Trash2 size={13} /> Delete
                        </button>
                      </div>
                      {msg.subject && (
                        <div className="mono" style={{ fontSize: '0.74rem', color: 'var(--light-muted)', marginBottom: 6 }}>
                          Subject: {msg.subject}
                        </div>
                      )}
                      <p style={{ fontSize: '0.9rem', lineHeight: 1.6, color: 'var(--light)' }}>{msg.message}</p>
                      <div className="mono" style={{ fontSize: '0.66rem', color: 'var(--light-subtle)', marginTop: 10 }}>
                        {msg.createdAt}
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* 14. SECURITY / CHANGE PASSWORD */}
            {activeTab === 'security' && (
              <div>
                <h2 className="section-subhead" style={{ marginTop: 0 }}>
                  <span className="dot" /> Admin Password &amp; Database Info
                </h2>
                <div className="admin-item-card">
                  <p className="mono" style={{ fontSize: '0.72rem', color: 'var(--accent)', marginBottom: 6 }}>
                    SUPABASE PROJECT
                  </p>
                  <p style={{ fontSize: '0.9rem', color: 'var(--light-muted)' }}>
                    https://prmxowfwknffvuchlldl.supabase.co · Postgres 17 · RLS Enabled
                  </p>
                </div>

                <form onSubmit={handlePasswordChange} className="admin-item-card">
                  <div className="form-row-2">
                    <div className="field">
                      <label>New Admin Password</label>
                      <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="Minimum 4 characters" />
                    </div>
                    <div className="field">
                      <label>Confirm New Password</label>
                      <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Re-enter password" />
                    </div>
                  </div>
                  <button type="submit" className="btn btn-accent btn-sm">
                    Update Password in Supabase
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>

      {toast && <div className="admin-toast">{toast}</div>}
    </div>
  );
}
