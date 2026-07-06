import { createClient } from '@supabase/supabase-js';

// Supabase project credentials are injected at build time via Netlify
// environment variables (see .env.example / README for setup).
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  // Fail loudly in development so misconfiguration is obvious,
  // rather than silently breaking uploads later.
  // eslint-disable-next-line no-console
  console.error(
    'Missing Supabase environment variables. Copy .env.example to .env and fill in ' +
    'VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.'
  );
}

// Single shared Supabase client for the whole app.
// The anon key is safe to expose in the browser bundle — access to data
// is enforced server-side by Row Level Security policies (see supabase/schema.sql).
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: false,
  },
});
