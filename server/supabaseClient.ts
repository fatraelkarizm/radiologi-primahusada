// server/supabaseClient.ts
import { createClient } from '@supabase/supabase-js'
import 'dotenv/config'

// Gunakan variabel environment khusus backend
const supabaseUrl = process.env.VITE_SUPABASE_URL
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !supabaseServiceRoleKey) {
  throw new Error('Supabase URL and Service Role Key are required for the admin client.')
}

// Client ADMIN ini khusus untuk operasi di backend yang butuh hak akses penuh
// dan bisa melewati semua aturan RLS (Row Level Security).
export const supabaseAdmin = createClient(supabaseUrl, supabaseServiceRoleKey)