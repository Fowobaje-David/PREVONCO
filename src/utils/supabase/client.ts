import { createClient as createSupabaseClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";
import { projectId, publicAnonKey } from "./info";

let supabaseInstance: ReturnType<typeof createSupabaseClient> | null = null;

export function createClient() {
  if (supabaseInstance) {
    return supabaseInstance;
  }

  const supabaseUrl = `https://${projectId}.supabase.co`;
  supabaseInstance = createSupabaseClient(supabaseUrl, publicAnonKey);
  
  return supabaseInstance;
}

export function getSupabase() {
  if (!supabaseInstance) {
    return createClient();
  }
  return supabaseInstance;
}
