import { createClient } from '@supabase/supabase-js';

// Public Supabase URL & publishable key (safe for client-side bundles; all private reads/writes
// are guarded by Postgres RLS and server-side bcrypt RPC verification).
// Can still be overridden via Render / Vercel / .env.local VITE_SUPABASE_* variables.
const DEFAULT_SUPABASE_URL = 'https://prmxowfwknffvuchlldl.supabase.co';
const DEFAULT_PUBLISHABLE_KEY = 'sb_publishable_bldub91UrCis9Mqp8wklWQ_8Q31c7rO';

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL || DEFAULT_SUPABASE_URL).trim();
const supabaseKey = (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || DEFAULT_PUBLISHABLE_KEY).trim();

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseKey);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    })
  : null;
