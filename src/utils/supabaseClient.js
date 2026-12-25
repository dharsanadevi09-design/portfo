import { createClient } from '@supabase/supabase-js';

// Public Supabase URL & publishable key (safe for client-side bundles; all private reads/writes
// are guarded by Postgres RLS and server-side bcrypt RPC verification).
const DEFAULT_SUPABASE_URL = 'https://prmxowfwknffvuchlldl.supabase.co';
const DEFAULT_PUBLISHABLE_KEY = 'sb_publishable_bldub91UrCis9Mqp8wklWQ_8Q31c7rO';

function cleanEnv(raw) {
  return String(raw || '').trim().replace(/^['"]|['"]$/g, '');
}

function resolveSupabaseUrl() {
  const envUrl = cleanEnv(import.meta.env.VITE_SUPABASE_URL);
  if (
    envUrl &&
    envUrl.startsWith('https://') &&
    !envUrl.includes('your-project-ref')
  ) {
    return envUrl;
  }
  return DEFAULT_SUPABASE_URL;
}

function resolvePublishableKey() {
  const envKey = cleanEnv(import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY);
  const looksPlaceholder =
    !envKey ||
    envKey.includes('your_key') ||
    envKey.includes('your-key') ||
    envKey.length < 25;
  return looksPlaceholder ? DEFAULT_PUBLISHABLE_KEY : envKey;
}

const supabaseUrl = resolveSupabaseUrl();
const supabaseKey = resolvePublishableKey();

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseKey);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    })
  : null;
