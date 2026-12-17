import { createClient } from "@supabase/supabase-js";
import { supabaseEnv } from "./env";

/**
 * Server-Zugang mit vollen Rechten (umgeht Row Level Security).
 * NUR in Server-Code für Webhooks und Kündigungen verwenden, nie im Browser.
 */
export function createAdminClient() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) throw new Error("SUPABASE_SERVICE_ROLE_KEY fehlt. Siehe .env.example.");
  return createClient(supabaseEnv().url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}
