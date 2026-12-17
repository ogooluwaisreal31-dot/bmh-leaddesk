/*
 * BMH LeadDesk configuration.
 * Replace both placeholders with your Supabase Project URL and publishable key.
 * Never put a service_role/secret key in browser code.
 */
const SUPABASE_URL = "YOUR_SUPABASE_PROJECT_URL";
const SUPABASE_PUBLISHABLE_KEY = "YOUR_SUPABASE_PUBLISHABLE_KEY";

if (!window.supabase) {
  throw new Error("Supabase library did not load. Check your internet connection.");
}
const isConfigured = SUPABASE_URL.startsWith("https://") &&
  !SUPABASE_URL.includes("YOUR_") &&
  !SUPABASE_PUBLISHABLE_KEY.includes("YOUR_");

const supabaseClient = isConfigured
  ? window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY)
  : null;

function requireSupabaseConfig() {
  if (!supabaseClient) {
    throw new Error("Supabase is not configured yet. Add your Project URL and publishable key in js/supabase.js.");
  }
  return supabaseClient;
}
