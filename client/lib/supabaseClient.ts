// client/lib/supabaseClient.ts
import { createClient } from '@supabase/supabase-js'

// Mengambil variabel environment dari Vite (khusus frontend)
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Pastikan VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY sudah diatur di file .env Anda')
}

// Client ini aman digunakan di sisi frontend (browser)
export const supabase = createClient(supabaseUrl, supabaseAnonKey)