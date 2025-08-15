// server/supabaseClient.ts
import { createClient } from '@supabase/supabase-js'
import 'dotenv/config'

const supabaseUrl = process.env.VITE_SUPABASE_URL
const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY // Ambil service key

if (!supabaseUrl || !supabaseAnonKey || !supabaseServiceRoleKey) {
  throw new Error('Supabase URL, Anon Key, and Service Role Key are required.')
}

// Client ini untuk operasi biasa (jika dibutuhkan)
export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Client ADMIN ini khusus untuk operasi di backend yang butuh hak akses penuh
// Client ini akan melewati semua RLS
export const supabaseAdmin = createClient(supabaseUrl, supabaseServiceRoleKey)