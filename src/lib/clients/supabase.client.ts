import { createClient, SupabaseClient } from '@supabase/supabase-js';

import { getRequiredEnv } from '../../config/env';

let supabaseClient: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient {
  if (!supabaseClient) {
    supabaseClient = createClient(getRequiredEnv('SUPABASE_URL'), getRequiredEnv('SUPABASE_KEY'), {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });
  }

  return supabaseClient;
}
