/* ============================================================
   CampusCart - Supabase Client Configuration (supabase-client.js)
   Initializes connection to Supabase for Auth, Database & Storage
   ============================================================ */

window.CC = window.CC || {};

CC.SUPABASE_CONFIG = {
  url: 'https://xjikbuvpuyccwdfihkhc.supabase.co',
  publishableKey: 'sb_publishable_RI-EJaVSHsDWo9Uhy9Iwzw_tEYo9Lma'
};

// Initialize Supabase Client
try {
  if (typeof window.supabase !== 'undefined' && typeof window.supabase.createClient === 'function') {
    CC.supabase = window.supabase.createClient(
      CC.SUPABASE_CONFIG.url,
      CC.SUPABASE_CONFIG.publishableKey,
      {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
          storage: window.localStorage
        }
      }
    );
  } else {
    console.warn('Supabase JS library not loaded yet. Make sure the @supabase/supabase-js script tag is included.');
  }
} catch (err) {
  console.error('Failed to initialize Supabase client:', err);
}
