import "server-only";
import { createClient } from "@supabase/supabase-js";

/**
 * Klien dengan hak penuh (secret key). HANYA untuk kode server yang sudah
 * memeriksa peran pemanggil. Jangan pernah diimpor dari komponen client.
 */
export function createAdminClient() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
