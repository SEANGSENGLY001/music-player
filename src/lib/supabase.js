import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  // Only warn during local development — never logs in production build
  if (import.meta.env.DEV) {
    console.warn('[dev] Missing .env.local: VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are required.')
  }
}

export const supabase = createClient(supabaseUrl ?? '', supabaseAnonKey ?? '')
