import { DEFAULT_PORTFOLIO_DATA } from '../data/defaultPortfolioData';
import { isSupabaseConfigured, supabase } from './supabaseClient';

export const PORTFOLIO_STORAGE_KEY = 'portfolio_cms_data_v7';
export const INBOX_STORAGE_KEY = 'portfolio_contact_inbox_v2';
export const ADMIN_PASS_SESSION_KEY = 'portfolio_admin_session_pass_v1';

function mergeDeep(defaults, saved) {
  if (Array.isArray(defaults)) {
    return Array.isArray(saved) ? saved : defaults;
  }
  if (defaults && typeof defaults === 'object') {
    const out = { ...defaults };
    if (saved && typeof saved === 'object') {
      Object.keys(saved).forEach((key) => {
        if (key in defaults) {
          out[key] = mergeDeep(defaults[key], saved[key]);
        } else {
          out[key] = saved[key];
        }
      });
    }
    return out;
  }
  return saved !== undefined ? saved : defaults;
}

export function loadPortfolioData() {
  try {
    const raw = localStorage.getItem(PORTFOLIO_STORAGE_KEY);
    if (!raw) return DEFAULT_PORTFOLIO_DATA;
    return mergeDeep(DEFAULT_PORTFOLIO_DATA, JSON.parse(raw));
  } catch {
    return DEFAULT_PORTFOLIO_DATA;
  }
}

export function savePortfolioCache(data) {
  try {
    localStorage.setItem(PORTFOLIO_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // ignore storage quota errors when caching
  }
}

/** Load the entire portfolio from Supabase Postgres tables */
export async function fetchPortfolioFromSupabase() {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, data: loadPortfolioData(), source: 'local' };
  }

  try {
    const [
      settingsRes,
      servicesRes,
      projectsRes,
      experienceRes,
      educationRes,
      skillsRes,
      certificatesRes,
    ] = await Promise.all([
      supabase.from('site_settings').select('key, value'),
      supabase.from('services').select('*').order('sort_order', { ascending: true }),
      supabase.from('projects').select('*').order('sort_order', { ascending: true }),
      supabase.from('experience').select('*').order('sort_order', { ascending: true }),
      supabase.from('education').select('*').order('sort_order', { ascending: true }),
      supabase.from('skills').select('*').order('sort_order', { ascending: true }),
      supabase.from('certificates').select('*').order('sort_order', { ascending: true }),
    ]);

    const firstError = [
      settingsRes.error,
      servicesRes.error,
      projectsRes.error,
      experienceRes.error,
      educationRes.error,
      skillsRes.error,
      certificatesRes.error,
    ].find(Boolean);

    if (firstError) {
      return { ok: false, error: firstError.message, data: loadPortfolioData(), source: 'local' };
    }

    const settingsMap = {};
    (settingsRes.data || []).forEach((row) => {
      settingsMap[row.key] = row.value;
    });

    const mapped = {
      brand: mergeDeep(DEFAULT_PORTFOLIO_DATA.brand, settingsMap.brand),
      home: mergeDeep(DEFAULT_PORTFOLIO_DATA.home, settingsMap.home),
      resume: mergeDeep(DEFAULT_PORTFOLIO_DATA.resume, settingsMap.resume),
      about: mergeDeep(DEFAULT_PORTFOLIO_DATA.about, settingsMap.about),
      projectsHeader: mergeDeep(DEFAULT_PORTFOLIO_DATA.projectsHeader, settingsMap.projectsHeader),
      experienceHeader: mergeDeep(DEFAULT_PORTFOLIO_DATA.experienceHeader, settingsMap.experienceHeader),
      skillsHeader: mergeDeep(DEFAULT_PORTFOLIO_DATA.skillsHeader, settingsMap.skillsHeader),
      contact: mergeDeep(DEFAULT_PORTFOLIO_DATA.contact, settingsMap.contact),
      footer: mergeDeep(DEFAULT_PORTFOLIO_DATA.footer, settingsMap.footer),
      services: (servicesRes.data || []).map((s) => ({
        id: s.id,
        code: s.code,
        title: s.title,
        price: s.price,
        delivery: s.delivery,
        description: s.description,
        deliverables: s.deliverables || [],
      })),
      projects: (projectsRes.data || []).map((p) => ({
        id: p.id,
        code: p.code,
        title: p.title,
        subtitle: p.subtitle,
        category: p.category,
        year: p.year,
        role: p.role,
        image: p.image,
        summary: p.summary,
        challenge: p.challenge,
        solution: p.solution,
        stack: p.stack || [],
        metrics: Array.isArray(p.metrics) ? p.metrics : [],
        liveUrl: p.live_url || '#',
        repoUrl: p.repo_url || '#',
      })),
      experience: (experienceRes.data || []).map((e) => ({
        id: e.id,
        period: e.period,
        role: e.role,
        company: e.company,
        location: e.location,
        summary: e.summary,
        highlights: e.highlights || [],
      })),
      education: (educationRes.data || []).map((ed) => ({
        id: ed.id,
        period: ed.period,
        degree: ed.degree,
        institution: ed.institution,
        location: ed.location,
        score: ed.score,
        summary: ed.summary,
      })),
      skills: (skillsRes.data || []).map((sk) => ({
        id: sk.id,
        axis: sk.axis,
        domain: sk.domain,
        score: sk.score,
        description: sk.description,
        tools: sk.tools || [],
      })),
      certificates: (certificatesRes.data || []).map((c) => ({
        id: c.id,
        title: c.title,
        issuer: c.issuer,
        year: c.year,
        credentialId: c.credential_id || '',
        companyIcon: c.company_icon || '',
        image: c.image || '/assets/certificate-preview.svg',
      })),
    };

    savePortfolioCache(mapped);
    return { ok: true, data: mapped, source: 'supabase' };
  } catch (err) {
    return {
      ok: false,
      error: err?.message || 'Unable to connect to database.',
      data: loadPortfolioData(),
      source: 'local',
    };
  }
}

/** Public contact form submission -> saves to DB AND invokes dual-email Edge Function */
export async function submitContactMessageToSupabase(msg) {
  const id = makeId('msg');
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, error: 'Database is not configured.' };
  }

  const cleanPayload = {
    id,
    name: msg.name.trim(),
    email: msg.email.trim(),
    subject: (msg.subject || '').trim(),
    message: msg.message.trim(),
  };

  const { error } = await supabase.from('contact_messages').insert(cleanPayload);
  if (error) {
    return { ok: false, error: error.message };
  }

  // Trigger dual email notifications (Admin alert + User "received" confirmation)
  let emailStatus = { ok: false, adminSent: false, userSent: false };
  try {
    const { data, error: fnError } = await supabase.functions.invoke('send-contact-emails', {
      body: {
        name: cleanPayload.name,
        email: cleanPayload.email,
        subject: cleanPayload.subject,
        message: cleanPayload.message,
      },
    });
    if (!fnError && data) {
      emailStatus = data;
    }
  } catch {
    // Message is already safely saved in contact_messages
  }

  return { ok: true, id, emailStatus };
}

/** Admin login verified server-side against bcrypt hash in private.admin_config */
export async function verifyAdminLoginRemote(password) {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, error: 'Database not configured.' };
  }
  const { data, error } = await supabase.rpc('verify_admin_login', {
    p_password: password,
  });
  if (error) {
    return { ok: false, error: error.message };
  }
  return { ok: Boolean(data) };
}

/** Save entire portfolio atomically inside Supabase Postgres */
export async function savePortfolioToSupabase(password, payload) {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, error: 'Database not configured.' };
  }
  const { data, error } = await supabase.rpc('admin_save_portfolio', {
    p_password: password,
    p_payload: payload,
  });
  if (error) {
    return { ok: false, error: error.message };
  }
  savePortfolioCache(payload);
  return { ok: true, result: data };
}

/** Fetch contact inbox messages via password-guarded RPC */
export async function fetchAdminMessagesRemote(password) {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, data: [], error: 'Database not configured.' };
  }
  const { data, error } = await supabase.rpc('admin_get_messages', {
    p_password: password,
  });
  if (error) {
    return { ok: false, data: [], error: error.message };
  }
  const formatted = (data || []).map((m) => ({
    id: m.id,
    name: m.name,
    email: m.email,
    subject: m.subject,
    message: m.message,
    createdAt: m.created_at ? new Date(m.created_at).toLocaleString() : '',
  }));
  return { ok: true, data: formatted };
}

/** Delete a contact message via password-guarded RPC */
export async function deleteAdminMessageRemote(password, id) {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, error: 'Database not configured.' };
  }
  const { error } = await supabase.rpc('admin_delete_message', {
    p_password: password,
    p_id: id,
  });
  if (error) {
    return { ok: false, error: error.message };
  }
  return { ok: true };
}

/** Change admin password inside private.admin_config (bcrypt hashed) */
export async function changeAdminPasswordRemote(currentPassword, newPassword) {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, error: 'Database not configured.' };
  }
  const { error } = await supabase.rpc('admin_change_password', {
    p_current_password: currentPassword,
    p_new_password: newPassword,
  });
  if (error) {
    return { ok: false, error: error.message };
  }
  return { ok: true };
}

export function resetPortfolioCache() {
  try {
    localStorage.removeItem(PORTFOLIO_STORAGE_KEY);
  } catch {
    // ignore
  }
  return DEFAULT_PORTFOLIO_DATA;
}

export function makeId(prefix = 'item') {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

/**
 * Compress & convert uploaded image to WebP/JPEG data URL so uploads stay fast
 * and fit comfortably in Postgres.
 */
export function readImageFileAsDataUrl(file, maxWidth = 1280) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith('image/')) {
      reject(new Error('Please choose a valid image file.'));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const src = typeof reader.result === 'string' ? reader.result : '';
      if (!src) {
        reject(new Error('Could not read image file.'));
        return;
      }
      if (file.type === 'image/svg+xml' || file.size < 180 * 1024) {
        resolve(src);
        return;
      }
      const img = new Image();
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', 0.84));
      };
      img.onerror = () => resolve(src);
      img.src = src;
    };
    reader.onerror = () => reject(new Error('Failed to load image file.'));
    reader.readAsDataURL(file);
  });
}
