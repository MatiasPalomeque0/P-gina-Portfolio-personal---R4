import { createClient } from '@supabase/supabase-js'
import type { Database } from '../tipos/database'

function getEnv(name: 'VITE_SUPABASE_URL' | 'VITE_SUPABASE_PUBLISHABLE_KEY') {
  const value = import.meta.env[name]?.trim()
  return value || null
}

const supabaseUrl = getEnv('VITE_SUPABASE_URL')
const supabasePublishableKey = getEnv('VITE_SUPABASE_PUBLISHABLE_KEY')

export const supabaseConfigured = Boolean(supabaseUrl && supabasePublishableKey)

let clienteSupabase: ReturnType<typeof createClient<Database>> | null = null

if (supabaseConfigured && supabaseUrl && supabasePublishableKey) {
  try {
    new URL(supabaseUrl)
    clienteSupabase = createClient<Database>(supabaseUrl, supabasePublishableKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    })
  } catch {
    clienteSupabase = null
  }
}

export const supabase = clienteSupabase














